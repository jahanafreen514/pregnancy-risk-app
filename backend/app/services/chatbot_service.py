import logging
import re
from typing import Any, Optional

from app.services.llm_client import generate_llm_text

logger = logging.getLogger(__name__)

CHATBOT_NAME = "GlowCare AI Assistant"

_CHAT_SYSTEM_PROMPT = """You are GlowCare AI Assistant, a warm, supportive, evidence-informed maternal healthcare assistant inside the GlowCare pregnancy risk monitoring app.

SCOPE:
Help pregnant women and families with clear, practical, easy-to-read general guidance about:
- Pregnancy symptoms (nausea, fatigue, back pain, swelling, heartburn, cramping, headaches, etc.)
- Pregnancy care across all three trimesters (sleep, hydration, mental wellbeing, fetal movement tracking)
- Nutrition and diet (folic acid, iron, calcium, protein, DHA, foods to avoid, hydration)
- Safe exercise and physical activity (walking, prenatal yoga, swimming, Kegels, warning signs to pause)
- Prenatal checkups (visit schedule, blood tests, glucose screening, ultrasounds, vaccines)

SAFETY RULES:
1. Never diagnose conditions, prescribe medicines, or tell a user to stop/change doctor-prescribed medication.
2. Always encourage consulting their OB-GYN, midwife, or qualified healthcare provider for personal medical advice.
3. For urgent warning signs (heavy bleeding, severe pain, chest pain, trouble breathing, severe headache with blurred vision, sudden face/hand swelling, fluid leaking early, markedly reduced baby movement, high fever, fainting, seizures), clearly advise seeking immediate medical/emergency care.
4. Keep responses warm, structured, concise (short paragraphs or neat bullet points), and written in simple English.
5. Include a gentle reminder that information is educational and not a medical diagnosis."""

# Emergency red-flag patterns checked BEFORE any reply
_URGENT_PATTERNS: list[tuple[re.Pattern, str]] = [
    (re.compile(r"\b(heavy bleeding|bleeding heavily|soaking pad|passing clots|bright red bleeding)\b", re.I), "heavy vaginal bleeding"),
    (re.compile(r"\b(severe (abdominal|stomach|belly|pelvic) pain|intense cramping|sharp pain one side)\b", re.I), "severe abdominal or pelvic pain"),
    (re.compile(r"\b(chest pain|difficulty breathing|shortness of breath.*severe|can'?t breathe|hard to breathe)\b", re.I), "chest pain or trouble breathing"),
    (re.compile(r"\b(blurred vision|blurry vision|seeing spots|flashing lights|vision loss)\b", re.I), "vision changes"),
    (re.compile(r"\b(no (baby )?movement|baby (stopped|not) moving|decreased fetal movement|reduced baby movement|no kicks)\b", re.I), "reduced or absent baby movement"),
    (re.compile(r"\b(water broke|fluid leaking|leaking amniotic|gush of fluid)\b", re.I), "possible leaking fluid or water breaking"),
    (re.compile(r"\b(seizure|convulsion|faint(ed|ing)?|passed out)\b", re.I), "fainting or seizures"),
    (re.compile(r"\b(sudden (severe )?swelling.*(face|hand|eye)|face swelling|puffy face)\b", re.I), "sudden swelling of the face or hands"),
    (re.compile(r"\b(suicide|self[- ]harm|hurt myself|end my life)\b", re.I), "emotional distress / safety concern"),
    (re.compile(r"\b(high fever|fever (above|over) (38|39|101|102|103))\b", re.I), "high fever"),
]

# Curated knowledge base for safe, warm local conversational responses
_TOPICS: list[dict[str, Any]] = [
    {
        "id": "greeting",
        "keywords": ["hi", "hello", "hey", "good morning", "good evening", "good afternoon", "namaste", "who are you", "help me"],
        "reply": (
            "Hello! I'm **GlowCare AI Assistant**, your supportive pregnancy information companion. "
            "I'm here to share simple, reliable guidance on:\n"
            "• **Pregnancy symptoms** (nausea, fatigue, back pain, swelling, heartburn & more)\n"
            "• **Daily pregnancy care** (sleep, hydration, trimester tips, kick counts)\n"
            "• **Nutrition & diet** (essential nutrients & foods to avoid)\n"
            "• **Safe exercise & activity** (walking, prenatal yoga, Kegels)\n"
            "• **Prenatal checkups** (routine tests, scans & questions for your doctor)\n\n"
            "What would you like to ask about today?"
        ),
        "prompts": [
            "What foods should I eat during pregnancy?",
            "How can I manage morning sickness?",
            "What exercises are safe in pregnancy?",
            "What happens at prenatal checkups?",
        ],
    },
    {
        "id": "nausea",
        "keywords": ["nausea", "morning sickness", "vomit", "vomiting", "throw up", "queasy"],
        "reply": (
            "Nausea and morning sickness are very common, especially during the **first trimester**, because of rising pregnancy hormones.\n\n"
            "**Gentle ways that often help:**\n"
            "• Eat small, frequent meals every 2–3 hours instead of three large meals.\n"
            "• Keep plain crackers, dry toast, or roasted nuts near your bed to nibble before getting up.\n"
            "• Sip cool water, lemon water, or ginger tea slowly throughout the day.\n"
            "• Avoid strong cooking smells, greasy, or very spicy foods when possible.\n"
            "• Rest well — tiredness often makes nausea feel worse.\n\n"
            "**When to contact your doctor:** If you cannot keep fluids down for 24 hours, feel very dizzy, lose weight, or notice dark urine, let your doctor know right away so they can help you stay hydrated and comfortable."
        ),
        "prompts": [
            "What foods are gentle on a sensitive stomach?",
            "How much water should I drink daily?",
            "When does morning sickness usually improve?",
        ],
    },
    {
        "id": "fatigue_sleep",
        "keywords": ["tired", "fatigue", "exhausted", "sleep", "insomnia", "sleepy", "sleeping position", "rest"],
        "reply": (
            "Feeling extra tired is completely normal — your body is working hard to grow your baby and support increased blood flow.\n\n"
            "**Helpful sleep & energy tips:**\n"
            "• **Best sleep position** (especially from the 2nd trimester onward): Sleep on your **side** (left side is often preferred for circulation) with a pillow between your knees and under your belly.\n"
            "• Take short 20–30 minute daytime naps when you can.\n"
            "• Stay hydrated during the day and slow down liquids right before bed if bathroom trips wake you up.\n"
            "• Eat iron-rich foods (like spinach, lentils, dates, beans, or lean meat) — persistent exhaustion can sometimes relate to low iron, which your doctor can check with a simple blood test.\n\n"
            "If fatigue feels unusually severe or comes with dizziness or breathlessness, ask your doctor to check your hemoglobin and thyroid levels."
        ),
        "prompts": [
            "What iron-rich foods are great in pregnancy?",
            "What blood tests are done during pregnancy?",
            "Safe gentle stretches before bed",
        ],
    },
    {
        "id": "back_pain",
        "keywords": ["back pain", "backache", "lower back", "pelvic pain", "sciatica", "round ligament", "hip pain", "leg cramp", "cramp"],
        "reply": (
            "Aches in your lower back, hips, or legs are very common as your baby grows, your center of gravity shifts, and pregnancy hormones loosen joints.\n\n"
            "**Comfort tips to try:**\n"
            "• Wear supportive, low-heeled footwear and avoid standing in one position for long stretches.\n"
            "• Use a warm (not hot) compress on sore lower back muscles.\n"
            "• Practice gentle prenatal stretches, cat-cow yoga poses, or short walks.\n"
            "• When bending or lifting, bend your knees and keep your back straight.\n"
            "• For leg cramps at night, gently flex your toes upward, stretch your calf, and stay hydrated.\n\n"
            "**Check with your doctor** if pain is severe, comes in regular tightening waves, only affects one side sharply, or comes with fever or bleeding."
        ),
        "prompts": [
            "What prenatal exercises help back pain?",
            "How should I sleep comfortably in the 3rd trimester?",
            "What warning symptoms need urgent care?",
        ],
    },
    {
        "id": "swelling_headache",
        "keywords": ["swelling", "swollen", "edema", "feet", "ankle", "headache", "migraine", "dizziness", "dizzy", "heartburn", "acidity", "indigestion", "constipation"],
        "reply": (
            "Several everyday discomforts show up as pregnancy progresses:\n\n"
            "• **Mild swelling in feet/ankles:** Put your feet up when resting, avoid tight socks/shoes, stay well hydrated, and take brief gentle walks to keep circulation moving.\n"
            "• **Heartburn / acidity:** Eat smaller meals, stay upright for 2–3 hours after eating, sleep slightly propped up, and limit spicy, oily, or acidic triggers.\n"
            "• **Mild headaches / dizziness:** Rest in a quiet dim room, drink water, eat a small balanced snack, and stand up slowly from sitting or lying down.\n"
            "• **Constipation:** Focus on fiber-rich foods (fruits, vegetables, oats, whole grains), drink plenty of water, and stay gently active.\n\n"
            "**Important:** Never take painkillers or antacids without checking with your doctor first. Sudden swelling of the face or hands, or a severe headache that won't go away (especially with blurred vision), needs prompt medical evaluation."
        ),
        "prompts": [
            "What warning signs should I watch for?",
            "How much water should I drink every day?",
            "What snacks are healthy in pregnancy?",
        ],
    },
    {
        "id": "nutrition",
        "keywords": ["food", "foods", "diet", "nutrition", "eat", "eating", "vitamin", "folic acid", "iron", "calcium", "protein", "snack", "fruit", "vegetable", "avoid eating", "caffeine", "coffee", "tea", "water", "hydration", "drink"],
        "reply": (
            "Eating a balanced, colorful diet helps fuel both your energy and your baby's healthy growth!\n\n"
            "**Key nutrients to focus on:**\n"
            "• **Folic Acid / Folate:** Leafy greens, lentils, chickpeas, oranges, and fortified cereals (supports brain & spine development).\n"
            "• **Iron:** Spinach, beans, lentils, dates, tofu, eggs, and well-cooked lean meats — pair with Vitamin C (like citrus or tomatoes) to absorb more iron.\n"
            "• **Calcium & Vitamin D:** Pasteurized milk, yogurt/curd, paneer, almonds, ragi, sesame, and safe sunlight exposure.\n"
            "• **Protein & Healthy Fats (DHA):** Eggs, dals, nuts, seeds (flax/chia/walnuts), and low-mercury well-cooked fish.\n"
            "• **Hydration:** Aim for roughly **8–10 glasses (2.3–2.8 L)** of safe water daily unless your doctor gives a specific limit.\n\n"
            "**Foods to generally avoid or limit:**\n"
            "• Raw or undercooked meat, eggs, and seafood (including raw sushi)\n"
            "• Unpasteurized milk, soft cheeses, and unwashed raw produce\n"
            "• High-mercury fish (e.g., shark, swordfish, king mackerel)\n"
            "• Alcohol (completely avoid) and excess caffeine (most guidelines suggest keeping caffeine under ~200 mg/day — confirm with your doctor)."
        ),
        "prompts": [
            "What snacks are good for gestational diabetes?",
            "Can I drink coffee or herbal tea?",
            "What exercises are safe during pregnancy?",
        ],
    },
    {
        "id": "exercise",
        "keywords": ["exercise", "workout", "yoga", "walk", "walking", "swim", "swimming", "activity", "physical", "stretch", "kegel", "pelvic floor", "gym", "jog", "running", "weight"],
        "reply": (
            "Staying gently active is wonderful for most uncomplicated pregnancies — it supports mood, sleep, stamina, back comfort, and healthy blood sugar.\n\n"
            "**Generally safe options (with your doctor's okay):**\n"
            "• **Brisk or gentle walking** (20–30 minutes most days)\n"
            "• **Prenatal yoga & light stretching** (great for flexibility and calm breathing)\n"
            "• **Swimming / water aerobics** (easy on joints and relieves back pressure)\n"
            "• **Pelvic floor (Kegel) exercises** (strengthens muscles supporting the bladder and uterus)\n\n"
            "**Intensity tip — the Talk Test:** You should be able to hold a light conversation comfortably while moving.\n\n"
            "**Generally avoid:** Contact sports, exercises with fall risks, heavy straining, very hot environments (hot yoga/saunas), and lying flat on your back for long periods after the first trimester.\n\n"
            "Pause and call your doctor if you feel dizzy, short of breath before starting, chest pain, fluid leaking, contractions, or vaginal bleeding."
        ),
        "prompts": [
            "How can I manage lower back pain safely?",
            "Best sleep positions in pregnancy",
            "When should I check my blood pressure?",
        ],
    },
    {
        "id": "checkups",
        "keywords": ["checkup", "checkups", "prenatal", "visit", "appointment", "doctor visit", "scan", "ultrasound", "blood test", "ogtt", "glucose test", "vaccine", "vaccination", "tdap", "trimester", "schedule", "nt scan", "anomaly"],
        "reply": (
            "Regular prenatal checkups help your doctor track both your health and your baby's growth every step of the way!\n\n"
            "**Typical prenatal checkup rhythm** (your doctor may tailor this for you):\n"
            "• **Weeks 4–28:** Usually every 4 weeks\n"
            "• **Weeks 28–36:** Usually every 2 weeks\n"
            "• **Weeks 36–delivery:** Usually weekly\n\n"
            "**Common tests & scans you may see:**\n"
            "• **First Trimester:** Dating/viability ultrasound, blood group & Rh factor, CBC (hemoglobin), thyroid (TSH), blood sugar, urine test, routine infection screenings, and optional NT scan.\n"
            "• **Second Trimester:** Detailed anatomy (anomaly) scan (around weeks 18–22) and gestational diabetes screening (OGTT, usually weeks 24–28).\n"
            "• **Third Trimester:** Growth/wellbeing ultrasound if needed, blood pressure & urine checks at every visit, and recommended vaccines (such as flu and Tdap — ask your provider about timing).\n\n"
            "💡 **Tip:** If you have a lab report or ultrasound printout you'd like explained in simple English, upload it in GlowCare's **AI Document Explainer**!"
        ),
        "prompts": [
            "What questions should I ask at my next visit?",
            "What should I pack for the hospital bag?",
            "How do I track baby kicks?",
        ],
    },
    {
        "id": "pregnancy_care",
        "keywords": ["care", "trimester", "first trimester", "second trimester", "third trimester", "kick", "kicks", "movement", "hospital bag", "mental health", "stress", "anxiety", "mood", "travel", "skin", "stretch marks", "self care"],
        "reply": (
            "Caring for both your **body and mind** matters throughout pregnancy:\n\n"
            "• **1st Trimester (Weeks 1–12):** Take doctor-recommended prenatal vitamins (especially folic acid), rest plenty, stay hydrated, and book your initial prenatal visit.\n"
            "• **2nd Trimester (Weeks 13–27):** Often the most comfortable phase! Stay gently active, focus on iron/calcium-rich foods, and note your anatomy scan & glucose test dates.\n"
            "• **3rd Trimester (Weeks 28–40):** Start tracking your baby's regular movement pattern (many doctors discuss kick counts after week 28), sleep on your side, prepare your hospital bag around weeks 34–36, and review labor warning signs with your doctor.\n"
            "• **Emotional wellbeing:** Mood swings, worry, or feeling overwhelmed are very common. Talking with loved ones, gentle breathing, rest, and sharing honestly with your doctor makes a big difference."
        ),
        "prompts": [
            "What happens at prenatal checkups?",
            "What foods should I eat during pregnancy?",
            "What symptoms need urgent medical care?",
        ],
    },
    {
        "id": "symptoms_general",
        "keywords": ["symptom", "symptoms", "warning sign", "red flag", "normal", "pain", "discharge", "spotting", "braxton hicks", "contraction"],
        "reply": (
            "Pregnancy brings many changes — some are normal everyday adjustments, while a few deserve quick attention from your doctor.\n\n"
            "**Often normal mild symptoms:** Mild fatigue, occasional nausea, light ankle swelling by evening, mild lower back ache, heartburn, and gentle, irregular tightening (Braxton Hicks) later in pregnancy that eases with rest and water.\n\n"
            "**Warning signs — contact your doctor or urgent care promptly:**\n"
            "• Vaginal bleeding or sudden fluid leaking\n"
            "• Severe or persistent headache, blurred vision, or flashing spots\n"
            "• Sudden swelling of your face, eyes, or hands\n"
            "• Strong or regular abdominal pain/cramping or chest pain\n"
            "• High fever, painful urination, or markedly reduced baby movement\n\n"
            "You can also log today's readings on GlowCare's **Symptoms** page to run a personalized risk check."
        ),
        "prompts": [
            "How can I manage morning sickness?",
            "How can I ease back pain safely?",
            "When should I go to the hospital?",
        ],
    },
    {
        "id": "medication",
        "keywords": ["medicine", "medication", "tablet", "pill", "paracetamol", "ibuprofen", "aspirin", "antibiotic", "painkiller", "supplement", "prescription", "dose"],
        "reply": (
            "It's always wise to double-check **any** medicine, painkiller, herbal remedy, or supplement with your doctor or pharmacist during pregnancy — even over-the-counter items.\n\n"
            "**Safe habits:**\n"
            "• Keep taking doctor-prescribed prenatal vitamins and medications on schedule unless your provider tells you to change them.\n"
            "• Avoid starting new OTC medicines or herbal teas without confirming they are pregnancy-safe for your trimester.\n"
            "• Need help understanding a prescription printout? You can upload it to GlowCare's **AI Document Explainer** for a simple term-by-term breakdown."
        ),
        "prompts": [
            "How do I read my prescription safely?",
            "What vitamins matter most in pregnancy?",
            "What questions should I ask my doctor?",
        ],
    },
    {
        "id": "app_help",
        "keywords": ["glowcare", "document explainer", "upload", "report", "predict", "prediction", "appointment", "reminder", "how to use"],
        "reply": (
            "Here is how you can get the most out of **GlowCare**:\n"
            "• **Symptoms:** Log your vitals and symptoms (press Enter to jump smoothly to the next empty symptom field) to run an ML risk assessment.\n"
            "• **AI Document Explainer:** Upload a PDF, JPG, JPEG, or PNG of your prescription, lab report, blood test, or ultrasound scan for an easy-to-read breakdown.\n"
            "• **Appointments & Reminders:** Track upcoming prenatal visits, hydration goals, and medication schedules.\n"
            "• **Reports:** Review past risk summaries and share them with your doctor.\n\n"
            "What would you like help with next?"
        ),
        "prompts": [
            "What foods should I eat during pregnancy?",
            "How can I manage morning sickness?",
            "What happens at prenatal checkups?",
        ],
    },
    {
        "id": "thanks",
        "keywords": ["thank", "thanks", "thank you", "great", "awesome", "helpful", "bye", "goodbye"],
        "reply": (
            "You're very welcome! Wishing you a safe, healthy, and joyful pregnancy journey. "
            "I'm right here anytime you have another question about symptoms, nutrition, exercise, checkups, or daily care."
        ),
        "prompts": [
            "What foods should I eat during pregnancy?",
            "What exercises are safe in pregnancy?",
            "What happens at prenatal checkups?",
        ],
    },
]


def _check_urgent_signs(message: str) -> list[str]:
    found: list[str] = []
    for pattern, label in _URGENT_PATTERNS:
        if pattern.search(message) and label not in found:
            found.append(label)
    return found


def _build_urgent_notice(flags: list[str]) -> str:
    joined = ", ".join(flags)
    return (
        f"**Important Safety Notice:** You mentioned **{joined}**. "
        "During pregnancy, this can sometimes need urgent medical evaluation. "
        "Please **contact your obstetrician, gynecologist, hospital maternity unit, or local emergency services right away** "
        "rather than waiting for an online reply. If you are experiencing severe distress or feel unsafe, please reach out to a trusted person or emergency helpline immediately.\n\n"
    )


def _match_local_topic(user_message: str, history: list[dict[str, str]]) -> dict[str, Any]:
    text = user_message.lower().strip()

    # Check direct keyword matches with weighted scoring (longer phrase matches score higher)
    best_topic = None
    best_score = 0

    for topic in _TOPICS:
        score = 0
        for kw in topic["keywords"]:
            if len(kw) <= 3:
                if re.search(rf"(?<![a-zA-Z]){re.escape(kw)}(?![a-zA-Z])", text):
                    score += 2
            elif kw in text:
                score += 2 + len(kw.split())
        if score > best_score:
            best_score = score
            best_topic = topic

    if best_topic and best_score >= 2:
        return best_topic

    # Context-aware fallback for follow-ups like "what else?" / "tell me more"
    if any(p in text for p in ("what else", "tell me more", "more tips", "anything else", "continue")):
        prev_user = " ".join(m.get("content", "") for m in history[-4:] if m.get("role") == "user").lower()
        if prev_user:
            for topic in _TOPICS:
                if topic["id"] in ("greeting", "thanks"):
                    continue
                if any(kw in prev_user for kw in topic["keywords"]):
                    return {
                        "reply": (
                            f"A few more helpful thoughts on that topic:\n\n"
                            "• **Track patterns:** Jot down when symptoms happen, what helps, and bring those notes to your next prenatal visit.\n"
                            "• **Personalize to your trimester:** Needs can shift between the 1st, 2nd, and 3rd trimesters — always ask your doctor what fits you best.\n"
                            "• **Stay connected:** Use GlowCare's **Symptoms** tracker, **Reminders**, or **AI Document Explainer** to keep everything organized in one place."
                        ),
                        "prompts": topic["prompts"],
                    }

    # Friendly default response guiding back to pregnancy topics
    return {
        "reply": (
            "I want to give you safe, helpful pregnancy guidance! I can help explain general information about:\n"
            "• **Pregnancy symptoms** (nausea, fatigue, back pain, swelling, heartburn)\n"
            "• **Pregnancy care** (sleep positions, hydration, kick counts, trimester guide)\n"
            "• **Nutrition & diet** (essential nutrients, snacks & foods to avoid)\n"
            "• **Exercise & activity** (walking, prenatal yoga, safe intensity)\n"
            "• **Prenatal checkups** (routine tests, blood work, ultrasound scans)\n\n"
            "Could you tell me a bit more about what you're curious about — or tap one of the quick questions below?"
        ),
        "prompts": [
            "What foods should I eat during pregnancy?",
            "How can I manage morning sickness?",
            "What exercises are safe in pregnancy?",
            "What happens at prenatal checkups?",
        ],
    }


def _default_prompts_for(text: str) -> list[str]:
    lower = (text or "").lower()
    if any(w in lower for w in ("food", "diet", "eat", "nutrition", "iron", "folic")):
        return [
            "What foods should I avoid in pregnancy?",
            "How much water should I drink daily?",
            "What exercises are safe in pregnancy?",
        ]
    if any(w in lower for w in ("exercise", "yoga", "walk", "stretch")):
        return [
            "How can I ease lower back pain?",
            "What symptoms mean I should pause exercise?",
            "Best sleep positions in pregnancy",
        ]
    if any(w in lower for w in ("checkup", "scan", "test", "ultrasound", "doctor")):
        return [
            "What questions should I ask my doctor?",
            "How do I use the AI Document Explainer?",
            "What warning signs need urgent care?",
        ]
    return [
        "What foods should I eat during pregnancy?",
        "How can I manage pregnancy fatigue?",
        "What happens at prenatal checkups?",
    ]


async def generate_chat_reply(
    message: str,
    history: list[dict[str, str]],
    *,
    user_name: Optional[str] = None,
    pregnancy_week: Optional[int] = None,
) -> dict[str, Any]:
    """Generate a safe, conversational response from GlowCare AI Assistant."""
    clean_message = (message or "").strip()
    urgent_flags = _check_urgent_signs(clean_message)
    is_urgent = bool(urgent_flags)
    urgent_prefix = _build_urgent_notice(urgent_flags) if is_urgent else ""

    # Prepare concise history for LLM (last 10 messages max)
    recent_history = [
        {"role": m["role"], "content": str(m["content"])[:1500]}
        for m in history[-10:]
        if m.get("role") in ("user", "assistant") and m.get("content")
    ]
    recent_history.append({"role": "user", "content": clean_message[:2000]})

    context_line = ""
    if pregnancy_week and 1 <= pregnancy_week <= 42:
        context_line += f" The user is approximately in week {pregnancy_week} of pregnancy."
    if user_name:
        first_name = user_name.strip().split()[0]
        if first_name:
            context_line += f" You may warmly address them as {first_name} occasionally."

    llm_reply, provider = await generate_llm_text(
        _CHAT_SYSTEM_PROMPT + context_line,
        recent_history,
        json_mode=False,
        temperature=0.45,
        max_tokens=900,
    )

    if llm_reply and provider:
        final_reply = f"{urgent_prefix}{llm_reply}" if is_urgent and "emergency" not in llm_reply.lower() else llm_reply
        return {
            "reply": final_reply,
            "suggested_prompts": _default_prompts_for(clean_message),
            "is_urgent": is_urgent,
            "source": provider,
        }

    # Local grounded maternal assistant fallback
    topic = _match_local_topic(clean_message, recent_history[:-1])
    base_reply = topic["reply"]
    if is_urgent:
        final_reply = (
            urgent_prefix
            + "While you arrange to speak with a healthcare professional, here is general context for reference:\n\n"
            + base_reply
        )
    else:
        final_reply = base_reply

    disclaimer_note = "\n\n*Informational guidance only — always consult your doctor for personal medical advice.*"
    if "not a substitute" not in final_reply.lower() and "consult your doctor" not in final_reply.lower():
        final_reply += disclaimer_note
    else:
        final_reply += disclaimer_note

    return {
        "reply": final_reply,
        "suggested_prompts": topic.get("prompts") or _default_prompts_for(clean_message),
        "is_urgent": is_urgent,
        "source": "local_assistant",
    }
