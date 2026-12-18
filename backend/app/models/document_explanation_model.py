from datetime import datetime
from typing import Any, Optional
from beanie import Document
from pydantic import Field


class DocumentExplanation(Document):
    """Per-user medical document explanation record.

    Raw uploaded files are processed in memory/private temporary storage and
    deleted immediately after analysis so sensitive medical files are never
    exposed to other users or served from a public directory.
    """

    user_id: str = Field(..., index=True)
    filename: str
    file_type: str  # "pdf" | "jpg" | "jpeg" | "png"
    file_size_bytes: int = 0
    readable: bool = True
    unreadable_message: Optional[str] = None
    ocr_confidence: Optional[float] = None
    source: str = "local_parser"

    document_summary: str = ""
    important_medical_terms: list[dict[str, str]] = Field(default_factory=list)
    test_results_explanation: list[dict[str, Any]] = Field(default_factory=list)
    values_outside_reference_ranges: list[dict[str, Any]] = Field(default_factory=list)
    observations: list[str] = Field(default_factory=list)
    questions_to_ask_doctor: list[str] = Field(default_factory=list)
    disclaimer: str = (
        "This AI-generated explanation is for educational and informational purposes only. "
        "It is not a medical diagnosis, prescription, or substitute for professional medical advice. "
        "Always consult your obstetrician, gynecologist, or qualified healthcare provider about your reports."
    )

    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "document_explanations"
