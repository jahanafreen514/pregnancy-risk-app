import io
import json
import logging
import os
import re
import tempfile
import zlib
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

from app.services.llm_client import generate_llm_text
from app.services.ocr_service import perform_deep_ocr

logger = logging.getLogger(__name__)

ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}
EXT_TO_MIME = {
    ".pdf": "application/pdf",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
}

DISCLAIMER = (
    "This AI-generated explanation is for educational and informational purposes only. "
    "It is not a medical diagnosis, prescription, or substitute for professional medical advice. "
    "Always discuss your medical reports and any symptoms with your obstetrician, gynecologist, "
    "or qualified healthcare provider."
)

UNREADABLE_MESSAGE = (
    "We could not read enough clear text from this document to explain it safely. "
    "Please upload a clearer, well-lit, uncropped version (PDF, JPG, JPEG, or PNG) "
    "with sharp, straight text and minimal glare or shadows. To keep you safe, "
    "we never guess or invent missing values."
)

# Curated maternal & general lab glossary (plain English, no invented diagnoses)
MEDICAL_GLOSSARY: list[tuple[str, str, str]] = [
    ("hemoglobin", "Hemoglobin (Hb)", "A protein inside red blood cells that carries oxygen to you and your baby."),
    ("haemoglobin", "Hemoglobin (Hb)", "A protein inside red blood cells that carries oxygen to you and your baby."),
    ("hematocrit", "Hematocrit (Hct)", "The percentage of your blood made up of red blood cells."),
    ("hba1c", "HbA1c", "A blood test showing your average blood sugar level over the past 2 to 3 months."),
    ("ferritin", "Ferritin", "A protein that reflects how much iron your body has stored."),
    ("ogtt", "OGTT (Oral Glucose Tolerance Test)", "A test that measures how your body handles sugar after drinking a sweet solution, commonly used to screen for gestational diabetes."),
    ("gct", "GCT (Glucose Challenge Test)", "A screening blood test done during pregnancy to check how your body processes sugar."),
    ("glucose", "Blood Glucose", "The amount of sugar in your blood, which gives energy to you and your baby."),
    ("fbs", "Fasting Blood Sugar (FBS)", "Your blood sugar level after not eating for at least 8 hours."),
    ("ppbs", "Post-Prandial Blood Sugar (PPBS)", "Your blood sugar level measured after a meal (usually 2 hours later)."),
    ("rbs", "Random Blood Sugar (RBS)", "A blood sugar measurement taken at any time of day regardless of when you last ate."),
    ("tsh", "TSH (Thyroid-Stimulating Hormone)", "A hormone that tells your thyroid gland how active to be. Balanced thyroid levels support your baby's growth and brain development."),
    ("ft4", "Free T4", "The active form of thyroid hormone circulating in your blood."),
    ("cbc", "CBC (Complete Blood Count)", "A common blood panel that checks red blood cells, white blood cells, and platelets."),
    ("wbc", "WBC (White Blood Cells)", "Cells that help your immune system fight infections."),
    ("rbc", "RBC (Red Blood Cells)", "Cells that transport oxygen throughout your body."),
    ("platelet", "Platelets", "Tiny blood cells that help your blood clot properly to stop bleeding."),
    ("proteinuria", "Proteinuria", "The presence of protein in urine, which doctors monitor closely during pregnancy alongside blood pressure."),
    ("albumin", "Albumin", "A protein found in blood; small amounts found in urine may prompt closer monitoring during prenatal visits."),
    ("creatinine", "Creatinine", "A waste product filtered by the kidneys; it helps doctors check kidney function."),
    ("uric acid", "Uric Acid", "A natural waste product measured sometimes when checking blood pressure and kidney health in pregnancy."),
    ("bilirubin", "Bilirubin", "A yellow substance checked as part of liver health tests."),
    ("sgot", "SGOT / AST", "A liver enzyme checked to monitor liver health."),
    ("sgpt", "SGPT / ALT", "A liver enzyme checked to monitor liver health."),
    ("alt", "ALT", "A liver enzyme checked to monitor liver health."),
    ("ast", "AST", "A liver enzyme checked to monitor liver health."),
    ("bp", "Blood Pressure (BP)", "The force of blood pushing against your artery walls, recorded as systolic (top) over diastolic (bottom) in mmHg."),
    ("systolic", "Systolic BP", "The top number in a blood pressure reading — pressure when the heart beats."),
    ("diastolic", "Diastolic BP", "The bottom number in a blood pressure reading — pressure when the heart rests between beats."),
    ("preeclampsia", "Preeclampsia", "A pregnancy blood pressure condition that doctors screen for using blood pressure and urine/lab checks."),
    ("anemia", "Anemia", "Having fewer healthy red blood cells or lower hemoglobin than typical, which can cause tiredness."),
    ("rh ", "Rh Factor", "A protein that may be on the surface of red blood cells (positive or negative), important during prenatal care."),
    ("rubella", "Rubella", "A viral infection whose immunity status is routinely checked early in pregnancy."),
    ("hiv", "HIV Screen", "A standard prenatal screening test offered to protect both parent and baby."),
    ("hbsag", "HBsAg (Hepatitis B)", "A routine prenatal blood test checking for Hepatitis B virus."),
    ("vdrl", "VDRL", "A routine prenatal screening test included in standard blood panels."),
    ("afi", "AFI (Amniotic Fluid Index)", "An ultrasound measurement estimating the amount of protective amniotic fluid around the baby."),
    ("bpd", "BPD (Biparietal Diameter)", "An ultrasound measurement across the baby's head used to estimate growth and gestational age."),
    ("fl", "FL (Femur Length)", "An ultrasound measurement of the baby's thigh bone used to track growth."),
    ("ac", "AC (Abdominal Circumference)", "An ultrasound measurement around the baby's abdomen to assess growth."),
    ("hc", "HC (Head Circumference)", "An ultrasound measurement around the baby's head to track growth."),
    ("efw", "EFW (Estimated Fetal Weight)", "An ultrasound-based estimate of how much the baby currently weighs."),
    ("fhr", "FHR (Fetal Heart Rate)", "How fast the baby's heart is beating, measured in beats per minute (bpm)."),
    ("cephalic", "Cephalic Presentation", "An ultrasound term meaning the baby's head is positioned downward toward the birth canal."),
    ("breech", "Breech Presentation", "An ultrasound term meaning the baby's bottom or feet are positioned downward instead of the head."),
    ("placenta", "Placenta", "The organ that develops in the uterus to supply oxygen and nutrients to the baby."),
    ("anterior", "Anterior Placenta", "The placenta is attached to the front wall of the uterus (facing your belly)."),
    ("posterior", "Posterior Placenta", "The placenta is attached to the back wall of the uterus (facing your spine)."),
    ("previa", "Placenta Previa", "A position where the placenta sits low near or over the opening of the cervix — always discussed closely with your doctor."),
    ("gestational age", "Gestational Age", "How far along the pregnancy is, typically measured in weeks and days."),
    ("edd", "EDD (Estimated Due Date)", "The projected date your baby may arrive, usually around 40 weeks from the last menstrual period."),
    ("lmp", "LMP (Last Menstrual Period)", "The first day of your last period, often used to estimate pregnancy dating."),
    ("nt ", "NT (Nuchal Translucency)", "A first-trimester ultrasound measurement of the fluid space at the back of the baby's neck."),
    ("folic acid", "Folic Acid", "A B-vitamin commonly recommended before and during pregnancy to support the baby's neural tube development."),
    ("ferrous", "Iron Supplement (Ferrous)", "A mineral supplement often prescribed to support red blood cells and prevent iron deficiency."),
    ("iron", "Iron", "A mineral essential for making red blood cells and carrying oxygen to your baby."),
    ("calcium", "Calcium", "A mineral that supports strong bones and teeth for both you and your baby."),
    ("vitamin d", "Vitamin D", "A vitamin that helps your body absorb calcium and supports bone and immune health."),
    ("progesterone", "Progesterone", "A hormone that helps support and maintain pregnancy."),
    ("levothyroxine", "Levothyroxine", "A thyroid hormone medication sometimes prescribed when thyroid levels need support during pregnancy."),
    ("labetalol", "Labetalol", "A blood pressure medication sometimes used under medical supervision during pregnancy."),
    ("metformin", "Metformin", "A medication sometimes prescribed by doctors to help manage blood sugar levels."),
    ("urine culture", "Urine Culture", "A lab test checking whether bacteria are present in the urine."),
]

# Keywords indicating a line is likely a clinical document line rather than random noise
MEDICAL_CONTEXT_KEYWORDS = (
    "patient", "report", "lab", "laboratory", "test", "result", "reference", "ref",
    "range", "unit", "prescription", "rx", "tablet", "capsule", "mg", "ml", "g/dl",
    "mmol", "ultrasound", "scan", "obstetric", "prenatal", "maternal", "fetal",
    "placenta", "gestational", "weeks", "blood", "urine", "doctor", "dr.", "clinic",
    "hospital", "hemoglobin", "glucose", "tsh", "platelet", "bp", "fhr", "afi",
    "bpd", "efw", "dosage", "daily", "twice", "once", "morning", "night", "diagnosis",
    "impression", "findings", "normal", "high", "low", "vitamin", "folic", "iron",
    "calcium", "thyroid", "serum", "plasma", "specimen", "sample", "date", "age",
)

# Regex for structured lab lines containing an explicit reference range on the same line
# Example: "Hemoglobin   10.2   g/dL   11.0 - 15.0" or "TSH: 2.8 mIU/L (Ref: 0.4-4.0)"
_LAB_WITH_RANGE_RE = re.compile(
    r"^(?P<name>[A-Za-z][A-Za-z0-9\s/().,%-]{1,42}?)"
    r"[:\-\s]{1,}"
    r"(?P<value>\d+(?:\.\d+)?)"
    r"\s*"
    r"(?P<unit>g/dL|g/dl|mg/dL|mg/dl|mmol/L|mmol/l|mIU/L|uIU/mL|µIU/mL|ng/mL|pg/mL|IU/L|U/L|"
    r"%|bpm|mmHg|cm|mm|g|kg|x10\^3/uL|K/uL|cells/cumm|10\^6/uL|million/cumm|fl|fL|pg|sec|s)?"
    r"\s*[\(\[]?\s*(?:Ref\.?\s*Range:?|Ref\.?:?|Reference\s*Range:?|Reference:?|Normal\s*Range:?|Normal:?|Range:?)?\s*"
    r"(?P<low>\d+(?:\.\d+)?)\s*(?:-|–|—|to)\s*(?P<high>\d+(?:\.\d+)?)",
    re.IGNORECASE,
)

# Regex for single-sided explicit bounds, e.g. "Glucose 112 mg/dL (< 140)" or "Protein 20 mg/dL (Ref: < 15)"
_LAB_UPPER_BOUND_RE = re.compile(
    r"^(?P<name>[A-Za-z][A-Za-z0-9\s/().,%-]{1,42}?)"
    r"[:\-\s]{1,}"
    r"(?P<value>\d+(?:\.\d+)?)"
    r"\s*"
    r"(?P<unit>g/dL|g/dl|mg/dL|mg/dl|mmol/L|mmol/l|mIU/L|uIU/mL|ng/mL|IU/L|U/L|%|bpm|mmHg|cm|mm|g)?"
    r"\s*[\(\[]?\s*(?:Ref\.?\s*Range:?|Ref\.?:?|Reference\s*Range:?|Reference:?|Normal\s*Range:?|Normal:?)?\s*"
    r"(?P<op><=|>=|<|>)\s*(?P<bound>\d+(?:\.\d+)?)\s*[\)\]]?",
    re.IGNORECASE,
)

# Regex for lab lines with value + explicit medical unit (no range printed)
_LAB_VALUE_UNIT_RE = re.compile(
    r"^(?P<name>[A-Za-z][A-Za-z0-9\s/().,%-]{1,40}?)"
    r"[:\-\s]{1,}"
    r"(?P<value>\d+(?:\.\d+)?)"
    r"\s*"
    r"(?P<unit>g/dL|g/dl|mg/dL|mg/dl|mmol/L|mmol/l|mIU/L|uIU/mL|µIU/mL|ng/mL|pg/mL|IU/L|U/L|"
    r"%|bpm|mmHg|cm|mm)\b",
    re.IGNORECASE,
)


def validate_upload_magic(content: bytes, ext: str) -> bool:
    """Verify file magic bytes match the declared extension."""
    if not content:
        return False
    if ext == ".pdf":
        return content.startswith(b"%PDF")
    if ext in (".jpg", ".jpeg"):
        return content.startswith(b"\xff\xd8\xff")
    if ext == ".png":
        return content.startswith(b"\x89PNG\r\n\x1a\n")
    return False


def _pure_python_pdf_text_fallback(pdf_bytes: bytes) -> str:
    """Best-effort PDF text extractor when pypdf/PyMuPDF are not installed.

    Decompresses FlateDecode streams and reads literal string operators
    (``Tj`` / ``TJ``). Safe and dependency-free for standard text PDFs.
    """
    chunks: list[str] = []

    def _extract_strings(raw: bytes) -> list[str]:
        found: list[str] = []
        # Extract literal strings inside parentheses respecting escaped parens
        for m in re.finditer(rb"\(([^()\\]*(?:\\.[^()\\]*)*)\)", raw):
            s = m.group(1)
            s = (
                s.replace(rb"\(", b"(")
                .replace(rb"\)", b")")
                .replace(rb"\\", b"\\")
                .replace(rb"\n", b"\n")
                .replace(rb"\r", b"\r")
                .replace(rb"\t", b" ")
            )
            try:
                decoded = s.decode("latin-1", errors="ignore").strip()
            except Exception:
                continue
            if decoded and any(ch.isalpha() or ch.isdigit() for ch in decoded):
                # Skip PDF binary/font metadata artifacts
                printable_ratio = sum(32 <= ord(c) <= 126 or c in "\n\t" for c in decoded) / len(decoded)
                if printable_ratio > 0.85:
                    found.append(decoded)
        return found

    for stream_match in re.finditer(rb"stream\r?\n(.*?)\r?\nendstream", pdf_bytes, re.DOTALL):
        stream_data = stream_match.group(1)
        decompressed = None
        try:
            decompressed = zlib.decompress(stream_data)
        except Exception:
            decompressed = stream_data
        # Only inspect streams that contain text operators
        if b"BT" in decompressed or b"Tj" in decompressed or b"TJ" in decompressed:
            parts = _extract_strings(decompressed)
            if parts:
                chunks.append(" ".join(parts))

    return "\n".join(chunks).strip()


def extract_text_from_pdf(pdf_bytes: bytes) -> tuple[str, float]:
    """Extract text from PDF bytes using pypdf, PyMuPDF, OCR, or pure-Python fallback."""
    # 1. Try pypdf
    try:
        from pypdf import PdfReader  # type: ignore

        reader = PdfReader(io.BytesIO(pdf_bytes))
        pages_text = []
        for page in reader.pages[:15]:  # cap pages for safety/latency
            txt = (page.extract_text() or "").strip()
            if txt:
                pages_text.append(txt)
        joined = "\n\n".join(pages_text).strip()
        if len(joined) >= 20:
            return joined, 95.0
    except ImportError:
        pass
    except Exception as exc:
        logger.warning("pypdf extraction failed: %s", exc)

    # 2. Try PyMuPDF (fitz) — also supports OCR on scanned PDF pages
    try:
        import fitz  # type: ignore

        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        pages_text = []
        for page in list(doc)[:12]:
            txt = (page.get_text() or "").strip()
            if txt:
                pages_text.append(txt)
        joined = "\n\n".join(pages_text).strip()
        if len(joined) >= 20:
            return joined, 95.0

        # Scanned PDF fallback: render up to 4 pages to temp PNGs and run OCR
        ocr_chunks = []
        ocr_confs = []
        with tempfile.TemporaryDirectory(prefix="glowcare_pdf_") as tmpdir:
            for idx, page in enumerate(list(doc)[:4]):
                pix = page.get_pixmap(dpi=200)
                img_path = os.path.join(tmpdir, f"page_{idx}.png")
                pix.save(img_path)
                ocr_res = perform_deep_ocr(img_path)
                if ocr_res.text:
                    ocr_chunks.append(ocr_res.text)
                    ocr_confs.append(ocr_res.confidence)
        if ocr_chunks:
            avg_conf = sum(ocr_confs) / len(ocr_confs) if ocr_confs else 50.0
            return "\n\n".join(ocr_chunks).strip(), round(avg_conf, 2)
    except ImportError:
        pass
    except Exception as exc:
        logger.warning("PyMuPDF extraction failed: %s", exc)

    # 3. Dependency-free pure-Python fallback for uncompressed/FlateDecode PDFs
    fallback_text = _pure_python_pdf_text_fallback(pdf_bytes)
    if len(fallback_text) >= 20:
        return fallback_text, 75.0

    return "", 0.0


def _is_text_readable(text: str, ocr_confidence: float) -> bool:
    clean = (text or "").strip()
    if len(clean) < 20:
        return False
    alpha_chars = sum(c.isalpha() for c in clean)
    if alpha_chars < 12:
        return False
    # Check ratio of readable alphanumeric + common punctuation characters
    valid_chars = sum(c.isalnum() or c.isspace() or c in ".,:/-()%<>+=;\"'&[]" for c in clean)
    if valid_chars / max(1, len(clean)) < 0.65:
        return False
    if ocr_confidence > 0 and ocr_confidence < 28.0:
        return False
    return True


def _detect_document_type(text_lower: str) -> str:
    if any(k in text_lower for k in ("ultrasound", "sonography", "usg", "bpd", "femur length", "afi", "amniotic fluid", "placenta", "fetal heart")):
        return "ultrasound or obstetric scan report"
    if any(k in text_lower for k in ("rx", "prescription", "tablet", "capsule", "syrup", "dosage", "take once", "twice daily", "od", "bd", "tid")):
        return "medical prescription"
    if any(k in text_lower for k in ("ogtt", "glucose", "hba1c", "blood sugar", "fasting")):
        return "blood sugar / gestational diabetes test report"
    if any(k in text_lower for k in ("cbc", "hemoglobin", "haemoglobin", "platelet", "wbc", "rbc", "ferritin", "blood test", "hematology")):
        return "blood test / laboratory report"
    if any(k in text_lower for k in ("urine", "urinalysis", "proteinuria", "urine culture")):
        return "urine test report"
    if any(k in text_lower for k in ("tsh", "thyroid", "ft4", "t3", "t4")):
        return "thyroid test report"
    return "medical document"


def _parse_local_explanation(extracted_text: str, filename: str, ocr_confidence: float) -> dict[str, Any]:
    """Build a strictly grounded, non-hallucinating structured explanation locally."""
    text_lower = extracted_text.lower()
    doc_type = _detect_document_type(text_lower)

    # 1. Identify medical terms actually present in the text
    seen_terms: set[str] = set()
    terms: list[dict[str, str]] = []
    for needle, display_term, explanation in MEDICAL_GLOSSARY:
        if len(needle) <= 3:
            pattern = rf"(?<![a-zA-Z]){re.escape(needle.strip())}(?![a-zA-Z])"
            matched = bool(re.search(pattern, text_lower))
        else:
            matched = needle in text_lower
        if matched and display_term not in seen_terms:
            seen_terms.add(display_term)
            terms.append({"term": display_term, "simple_explanation": explanation})

    # 2. Extract test results strictly from lines in the uploaded text
    test_results: list[dict[str, Any]] = []
    outside_ranges: list[dict[str, Any]] = []
    seen_tests: set[str] = set()

    for raw_line in extracted_text.splitlines():
        line = re.sub(r"\s+", " ", raw_line).strip()
        if len(line) < 5 or len(line) > 160:
            continue

        # Skip obvious non-test metadata lines
        lower_line = line.lower()
        if any(skip in lower_line for skip in ("patient name", "page ", "printed on", "phone:", "address:", "sample id", "reg no", "mrn", "invoice", "dob:")):
            continue

        m_range = _LAB_WITH_RANGE_RE.match(line)
        if m_range:
            name = m_range.group("name").strip(" :-()[]")
            if len(name) < 2 or name.lower() in seen_tests or not any(c.isalpha() for c in name):
                continue
            try:
                val = float(m_range.group("value"))
                low = float(m_range.group("low"))
                high = float(m_range.group("high"))
            except ValueError:
                continue
            if high <= low:
                continue
            unit = (m_range.group("unit") or "").strip()
            ref_str = f"{m_range.group('low')} – {m_range.group('high')}" + (f" {unit}" if unit else "")

            if val < low:
                status = "below_range"
                direction = "Below reference range"
                note = f"The reported value ({m_range.group('value')}{' ' + unit if unit else ''}) is lower than the reference range stated in this report ({ref_str})."
            elif val > high:
                status = "above_range"
                direction = "Above reference range"
                note = f"The reported value ({m_range.group('value')}{' ' + unit if unit else ''}) is higher than the reference range stated in this report ({ref_str})."
            else:
                status = "within_range"
                direction = "Within reference range"
                note = f"The reported value ({m_range.group('value')}{' ' + unit if unit else ''}) falls within the reference range printed in this report ({ref_str})."

            seen_tests.add(name.lower())
            test_results.append(
                {
                    "test_name": name,
                    "value": m_range.group("value"),
                    "unit": unit or "Not specified",
                    "reference_range": ref_str,
                    "status": status,
                    "explanation": note,
                }
            )
            if status in ("below_range", "above_range"):
                outside_ranges.append(
                    {
                        "test_name": name,
                        "value": m_range.group("value"),
                        "unit": unit or "Not specified",
                        "reference_range": ref_str,
                        "direction": direction,
                        "note": "Please review this value with your doctor, as pregnancy reference ranges can differ from general adult ranges.",
                    }
                )
            continue

        m_upper = _LAB_UPPER_BOUND_RE.match(line)
        if m_upper:
            name = m_upper.group("name").strip(" :-()[]")
            if len(name) < 2 or name.lower() in seen_tests or not any(c.isalpha() for c in name):
                continue
            try:
                val = float(m_upper.group("value"))
                bound = float(m_upper.group("bound"))
            except ValueError:
                continue
            op = m_upper.group("op")
            unit = (m_upper.group("unit") or "").strip()
            ref_str = f"{op} {m_upper.group('bound')}" + (f" {unit}" if unit else "")
            is_within = (
                (op == "<" and val < bound)
                or (op == "<=" and val <= bound)
                or (op == ">" and val > bound)
                or (op == ">=" and val >= bound)
            )
            status = "within_range" if is_within else ("above_range" if op in ("<", "<=") else "below_range")
            seen_tests.add(name.lower())
            explanation = (
                f"The reported value ({m_upper.group('value')}{' ' + unit if unit else ''}) is within the limit stated on the report ({ref_str})."
                if is_within
                else f"The reported value ({m_upper.group('value')}{' ' + unit if unit else ''}) is outside the limit stated on the report ({ref_str})."
            )
            test_results.append(
                {
                    "test_name": name,
                    "value": m_upper.group("value"),
                    "unit": unit or "Not specified",
                    "reference_range": ref_str,
                    "status": status,
                    "explanation": explanation,
                }
            )
            if not is_within:
                outside_ranges.append(
                    {
                        "test_name": name,
                        "value": m_upper.group("value"),
                        "unit": unit or "Not specified",
                        "reference_range": ref_str,
                        "direction": "Above stated limit" if status == "above_range" else "Below stated limit",
                        "note": "Share this result with your doctor to interpret it safely for your stage of pregnancy.",
                    }
                )
            continue

        m_unit = _LAB_VALUE_UNIT_RE.match(line)
        if m_unit:
            name = m_unit.group("name").strip(" :-()[]")
            if len(name) < 2 or name.lower() in seen_tests or not any(c.isalpha() for c in name):
                continue
            unit = m_unit.group("unit").strip()
            seen_tests.add(name.lower())
            test_results.append(
                {
                    "test_name": name,
                    "value": m_unit.group("value"),
                    "unit": unit,
                    "reference_range": "Not stated in report",
                    "status": "not_specified",
                    "explanation": (
                        f"This report lists {name} as {m_unit.group('value')} {unit}, "
                        "without a printed reference range on that line. We do not invent missing ranges — please confirm normal targets with your doctor."
                    ),
                }
            )

    # Check if the text actually contains healthcare content (word-boundary match avoids false hits like "oranges" -> "range")
    has_medical_signal = (
        bool(terms)
        or bool(test_results)
        or any(
            re.search(rf"(?<![a-zA-Z]){re.escape(kw)}(?![a-zA-Z])", text_lower)
            for kw in MEDICAL_CONTEXT_KEYWORDS
        )
    )
    if not has_medical_signal:
        return {
            "readable": False,
            "unreadable_message": (
                "We read text from this file, but it does not clearly look like a medical report, "
                "prescription, or ultrasound summary. Please upload a clearer medical document "
                "(PDF, JPG, JPEG, or PNG) so we can explain it accurately."
            ),
            "ocr_confidence": ocr_confidence,
            "source": "local_parser",
            "document_summary": "",
            "important_medical_terms": [],
            "test_results_explanation": [],
            "values_outside_reference_ranges": [],
            "observations": [],
            "questions_to_ask_doctor": [],
            "disclaimer": DISCLAIMER,
        }

    # Build summary
    summary_parts = [f"This uploaded file ({filename}) appears to be a {doc_type}."]
    if test_results:
        summary_parts.append(
            f"We identified {len(test_results)} numerical measurement(s) printed in the document"
            + (
                f", including {len(outside_ranges)} value(s) outside the reference range stated on the report."
                if outside_ranges
                else "."
            )
        )
    if terms:
        top_names = ", ".join(t["term"] for t in terms[:5])
        summary_parts.append(f"Key medical terms spotted include: {top_names}.")
    summary_parts.append(
        "All observations below are based strictly on text extracted from your document. "
        "No missing values, reference ranges, or diagnoses have been added."
    )

    # Observations
    observations: list[str] = []
    if outside_ranges:
        observations.append(
            f"{len(outside_ranges)} listed value(s) appear outside the reference range printed on your report. "
            "In pregnancy, lab ranges can shift by trimester — always confirm meaning with your provider."
        )
    elif test_results and any(t["status"] == "within_range" for t in test_results):
        observations.append(
            "All values that included a printed reference range on this document appear within those stated ranges."
        )
    if any(t["status"] == "not_specified" for t in test_results):
        observations.append(
            "Some measurements did not list a reference range on the same line, so they are marked 'Not stated in report' rather than guessed."
        )
    if doc_type == "medical prescription":
        observations.append(
            "Always follow the exact dose, timing, and duration written by your doctor or pharmacist. Do not start, stop, or adjust medicines on your own."
        )
    if ocr_confidence > 0 and ocr_confidence < 65:
        observations.append(
            f"Note: OCR reading confidence was moderate ({ocr_confidence:.0f}%). Double-check numbers directly against your original paper copy."
        )

    # Questions to ask doctor
    questions: list[str] = []
    if outside_ranges:
        names_preview = ", ".join(item["test_name"] for item in outside_ranges[:3])
        questions.append(
            f"Could you explain what my {names_preview} result(s) mean specifically for my current stage of pregnancy?"
        )
        questions.append(
            "Do I need a repeat test, diet adjustment, or any follow-up monitoring for the out-of-range value(s)?"
        )
    if doc_type == "ultrasound or obstetric scan report":
        questions.append("Is my baby's growth, amniotic fluid, and heartbeat progressing well for my gestational age?")
        questions.append("When should I schedule my next ultrasound or routine checkup?")
    elif doc_type == "medical prescription":
        questions.append("What is the best time of day to take each prescribed medicine, and should I take it with food?")
        questions.append("Are there any common side effects I should watch for, or foods/supplements to avoid mixing with it?")
    else:
        questions.append("Are all of these results reassuring for my current trimester?")
        questions.append("Should I make any changes to my prenatal vitamins, diet, or daily routine based on this report?")

    questions.append("Are there any warning symptoms I should contact your clinic about right away?")

    return {
        "readable": True,
        "unreadable_message": None,
        "ocr_confidence": ocr_confidence if ocr_confidence > 0 else None,
        "source": "local_parser",
        "document_summary": " ".join(summary_parts),
        "important_medical_terms": terms[:12],
        "test_results_explanation": test_results[:20],
        "values_outside_reference_ranges": outside_ranges[:15],
        "observations": observations,
        "questions_to_ask_doctor": questions[:6],
        "disclaimer": DISCLAIMER,
    }


_DOC_SYSTEM_PROMPT = """You are GlowCare's maternal healthcare medical document explainer.
Your job is to explain uploaded medical reports, prescriptions, lab results, blood tests, and ultrasound reports in warm, simple, clear English that pregnant women can easily understand.

STRICT SAFETY RULES:
1. NEVER invent, guess, or fabricate missing test values, units, diagnoses, medications, or reference ranges.
2. ONLY flag a value as outside the reference range if a reference range is explicitly present in the document. If no reference range is stated, set reference_range to "Not stated in report" and status to "not_specified".
3. NEVER provide a definitive medical diagnosis or tell the user to start/stop/change medication.
4. If the document text or image is blurry, blank, unreadable, corrupted, or not a medical document, set "readable": false and explain kindly in "unreadable_message" asking for a clearer upload.
5. Respond ONLY with a valid JSON object matching this exact schema:
{
  "readable": true,
  "unreadable_message": null,
  "document_summary": "Simple 2-4 sentence summary of the document.",
  "important_medical_terms": [
    {"term": "Term name", "simple_explanation": "Easy plain-English explanation."}
  ],
  "test_results_explanation": [
    {
      "test_name": "Test or measurement name",
      "value": "Exact value from report",
      "unit": "Exact unit or Not specified",
      "reference_range": "Exact range from report or Not stated in report",
      "status": "within_range | below_range | above_range | not_specified",
      "explanation": "Simple explanation comparing value only against the stated range."
    }
  ],
  "values_outside_reference_ranges": [
    {
      "test_name": "Test name",
      "value": "Exact value",
      "unit": "Exact unit or Not specified",
      "reference_range": "Exact range from report",
      "direction": "Above reference range | Below reference range",
      "note": "Calm note recommending discussion with their doctor."
    }
  ],
  "observations": ["Important observation 1", "Important observation 2"],
  "questions_to_ask_doctor": ["Question 1?", "Question 2?", "Question 3?"]
}"""


def _normalize_llm_json(raw_text: str) -> Optional[dict[str, Any]]:
    """Extract and sanitize JSON object returned by an LLM."""
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        data = json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if not match:
            return None
        try:
            data = json.loads(match.group(0))
        except json.JSONDecodeError:
            return None

    if not isinstance(data, dict):
        return None

    readable = bool(data.get("readable", True))
    if not readable:
        return {
            "readable": False,
            "unreadable_message": str(data.get("unreadable_message") or UNREADABLE_MESSAGE),
            "document_summary": "",
            "important_medical_terms": [],
            "test_results_explanation": [],
            "values_outside_reference_ranges": [],
            "observations": [],
            "questions_to_ask_doctor": [],
            "disclaimer": DISCLAIMER,
        }

    def _safe_list_of_dicts(key: str) -> list[dict[str, Any]]:
        items = data.get(key)
        if not isinstance(items, list):
            return []
        return [item for item in items if isinstance(item, dict)]

    def _safe_list_of_strings(key: str) -> list[str]:
        items = data.get(key)
        if not isinstance(items, list):
            return []
        return [str(item).strip() for item in items if str(item).strip()]

    return {
        "readable": True,
        "unreadable_message": None,
        "document_summary": str(data.get("document_summary") or "").strip(),
        "important_medical_terms": [
            {
                "term": str(t.get("term") or "").strip(),
                "simple_explanation": str(t.get("simple_explanation") or "").strip(),
            }
            for t in _safe_list_of_dicts("important_medical_terms")
            if t.get("term")
        ],
        "test_results_explanation": [
            {
                "test_name": str(t.get("test_name") or "").strip(),
                "value": str(t.get("value") or "Not specified").strip(),
                "unit": str(t.get("unit") or "Not specified").strip(),
                "reference_range": str(t.get("reference_range") or "Not stated in report").strip(),
                "status": str(t.get("status") or "not_specified").strip()
                if str(t.get("status") or "") in ("within_range", "below_range", "above_range", "not_specified")
                else "not_specified",
                "explanation": str(t.get("explanation") or "").strip(),
            }
            for t in _safe_list_of_dicts("test_results_explanation")
            if t.get("test_name")
        ],
        "values_outside_reference_ranges": [
            {
                "test_name": str(t.get("test_name") or "").strip(),
                "value": str(t.get("value") or "Not specified").strip(),
                "unit": str(t.get("unit") or "Not specified").strip(),
                "reference_range": str(t.get("reference_range") or "").strip(),
                "direction": str(t.get("direction") or "Outside reference range").strip(),
                "note": str(t.get("note") or "Please discuss this result with your doctor.").strip(),
            }
            for t in _safe_list_of_dicts("values_outside_reference_ranges")
            if t.get("test_name")
        ],
        "observations": _safe_list_of_strings("observations"),
        "questions_to_ask_doctor": _safe_list_of_strings("questions_to_ask_doctor"),
        "disclaimer": DISCLAIMER,
    }


async def analyze_medical_document(
    file_bytes: bytes,
    filename: str,
) -> dict[str, Any]:
    """Extract text from a PDF/image and return a safe structured explanation.

    Raw file bytes are only ever placed inside a short-lived private temporary
    directory during OCR and immediately deleted on exit.
    """
    ext = Path(filename).suffix.lower()
    mime = EXT_TO_MIME.get(ext, "application/octet-stream")

    extracted_text = ""
    ocr_confidence = 0.0

    if ext == ".pdf":
        extracted_text, ocr_confidence = extract_text_from_pdf(file_bytes)
    else:
        with tempfile.TemporaryDirectory(prefix="glowcare_doc_") as tmpdir:
            temp_path = os.path.join(tmpdir, f"upload{ext}")
            with open(temp_path, "wb") as f:
                f.write(file_bytes)
            ocr_res = perform_deep_ocr(temp_path)
            extracted_text = ocr_res.text
            ocr_confidence = ocr_res.confidence

    text_is_readable = _is_text_readable(extracted_text, ocr_confidence)

    # First attempt external LLM (can also read image/PDF directly via multimodal vision
    # if local Tesseract/pypdf yielded insufficient text!).
    user_prompt = (
        f"Uploaded filename: {filename}\n"
        + (
            f"Extracted text from OCR/PDF parser:\n---\n{extracted_text[:14000]}\n---"
            if text_is_readable
            else "Local OCR/PDF extraction returned limited or unreadable text. Inspect the attached file directly if legible; otherwise return readable=false."
        )
    )

    llm_raw, provider = await generate_llm_text(
        _DOC_SYSTEM_PROMPT,
        [{"role": "user", "content": user_prompt}],
        json_mode=True,
        temperature=0.15,
        max_tokens=1800,
        attachment_bytes=file_bytes if not text_is_readable else None,
        attachment_mime=mime if not text_is_readable else None,
    )

    if llm_raw and provider:
        parsed = _normalize_llm_json(llm_raw)
        if parsed:
            parsed["source"] = provider
            parsed["ocr_confidence"] = ocr_confidence if ocr_confidence > 0 else None
            return parsed

    # Fallback: safe local parser (strictly non-hallucinating)
    if not text_is_readable:
        return {
            "readable": False,
            "unreadable_message": UNREADABLE_MESSAGE,
            "ocr_confidence": ocr_confidence if ocr_confidence > 0 else None,
            "source": "local_parser",
            "document_summary": "",
            "important_medical_terms": [],
            "test_results_explanation": [],
            "values_outside_reference_ranges": [],
            "observations": [],
            "questions_to_ask_doctor": [],
            "disclaimer": DISCLAIMER,
        }

    return _parse_local_explanation(extracted_text, filename, ocr_confidence)
