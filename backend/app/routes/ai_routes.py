import logging
from datetime import date
from pathlib import Path
from typing import Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from pydantic import BaseModel, Field

from app.config.settings import get_settings
from app.middleware.auth_middleware import get_current_user
from app.models.chat_message_model import ChatMessage
from app.models.document_explanation_model import DocumentExplanation
from app.models.user_model import User
from app.services.chatbot_service import generate_chat_reply
from app.services.medical_document_service import (
    ALLOWED_EXTENSIONS,
    DISCLAIMER,
    analyze_medical_document,
    validate_upload_magic,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/ai", tags=["AI Assistant & Document Explainer"])


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    session_id: str = Field(default="default", max_length=64)
    pregnancy_week: Optional[int] = Field(default=None, ge=1, le=42)


def _serialize_doc(doc: DocumentExplanation) -> dict:
    data = doc.model_dump(mode="json")
    data["id"] = str(doc.id)
    # Never expose internal user_id unnecessarily
    data.pop("user_id", None)
    return data


def _serialize_chat(msg: ChatMessage) -> dict:
    return {
        "id": str(msg.id),
        "role": msg.role,
        "content": msg.content,
        "suggested_prompts": msg.suggested_prompts or [],
        "is_urgent": bool(msg.is_urgent),
        "source": msg.source,
        "created_at": msg.created_at.isoformat() if msg.created_at else None,
    }


def _safe_filename(raw: Optional[str]) -> str:
    name = Path(raw or "document").name
    cleaned = "".join(ch for ch in name if ch.isalnum() or ch in "._- ").strip()
    return cleaned[:120] or "medical_document"


def _compute_pregnancy_week(user: User, override: Optional[int]) -> Optional[int]:
    if override and 1 <= override <= 42:
        return override
    if user.lmp_date:
        try:
            delta_days = (date.today() - user.lmp_date).days
            week = delta_days // 7
            if 1 <= week <= 42:
                return week
        except Exception:
            return None
    return None


# ==========================================
# AI MEDICAL DOCUMENT EXPLAINER
# ==========================================


@router.post("/explain-document")
async def explain_medical_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """Upload and explain a medical document (PDF, JPG, JPEG, PNG).

    Security:
    - Authenticated users only.
    - Validates extension, magic bytes, and size limit.
    - Never stores raw files in public paths; deletes temp OCR files immediately.
    - Explanation record is private to the uploading user.
    """
    settings = get_settings()
    max_bytes = max(1, settings.ai_max_upload_mb) * 1024 * 1024

    filename = _safe_filename(file.filename)
    ext = Path(filename).suffix.lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Please upload a PDF, JPG, JPEG, or PNG medical document.",
        )

    # Read up to max_bytes + 1 to reject oversized files cleanly
    content = await file.read(max_bytes + 1)
    if not content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty. Please select a valid medical document.",
        )
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"File is too large. Maximum allowed size is {settings.ai_max_upload_mb} MB.",
        )
    if not validate_upload_magic(content, ext):
        raise HTTPException(
            status_code=400,
            detail="File contents do not match a valid PDF, JPG, JPEG, or PNG document. Please upload an uncorrupted file.",
        )

    result = await analyze_medical_document(content, filename)

    # Save private analysis summary for the authenticated owner ONLY (no raw file stored)
    record = DocumentExplanation(
        user_id=str(current_user.id),
        filename=filename,
        file_type=ext.lstrip("."),
        file_size_bytes=len(content),
        readable=bool(result.get("readable", False)),
        unreadable_message=result.get("unreadable_message"),
        ocr_confidence=result.get("ocr_confidence"),
        source=result.get("source") or "local_parser",
        document_summary=result.get("document_summary") or "",
        important_medical_terms=result.get("important_medical_terms") or [],
        test_results_explanation=result.get("test_results_explanation") or [],
        values_outside_reference_ranges=result.get("values_outside_reference_ranges") or [],
        observations=result.get("observations") or [],
        questions_to_ask_doctor=result.get("questions_to_ask_doctor") or [],
        disclaimer=result.get("disclaimer") or DISCLAIMER,
    )
    await record.insert()

    return _serialize_doc(record)


@router.get("/documents")
async def list_my_explained_documents(
    current_user: User = Depends(get_current_user),
):
    """List only the authenticated user's own explained medical documents."""
    docs = (
        await DocumentExplanation.find(DocumentExplanation.user_id == str(current_user.id))
        .sort(-DocumentExplanation.created_at)
        .limit(50)
        .to_list()
    )
    return [_serialize_doc(d) for d in docs]


@router.get("/documents/{doc_id}")
async def get_my_explained_document(
    doc_id: str,
    current_user: User = Depends(get_current_user),
):
    """Fetch one explained medical document if and only if owned by the caller."""
    if not ObjectId.is_valid(doc_id):
        raise HTTPException(status_code=404, detail="Document explanation not found.")
    doc = await DocumentExplanation.get(doc_id)
    if not doc or doc.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Document explanation not found.")
    return _serialize_doc(doc)


@router.delete("/documents/{doc_id}")
async def delete_my_explained_document(
    doc_id: str,
    current_user: User = Depends(get_current_user),
):
    """Allow users to permanently delete their own document explanation record."""
    if not ObjectId.is_valid(doc_id):
        raise HTTPException(status_code=404, detail="Document explanation not found.")
    doc = await DocumentExplanation.get(doc_id)
    if not doc or doc.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Document explanation not found.")
    await doc.delete()
    return {"deleted": True, "id": doc_id}


# ==========================================
# GLOWCARE AI ASSISTANT CHATBOT
# ==========================================


@router.post("/chat")
async def chat_with_assistant(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
):
    """Send a natural-language pregnancy question to GlowCare AI Assistant."""
    clean_msg = payload.message.strip()
    if not clean_msg:
        raise HTTPException(status_code=400, detail="Please enter a message before sending.")

    session_id = (payload.session_id or "default").strip()[:64] or "default"

    # Load caller's own recent conversation turns for context
    recent_docs = (
        await ChatMessage.find(
            ChatMessage.user_id == str(current_user.id),
            ChatMessage.session_id == session_id,
        )
        .sort(-ChatMessage.created_at)
        .limit(10)
        .to_list()
    )
    recent_docs.reverse()
    history = [{"role": m.role, "content": m.content} for m in recent_docs]

    week = _compute_pregnancy_week(current_user, payload.pregnancy_week)

    ai_result = await generate_chat_reply(
        clean_msg,
        history,
        user_name=current_user.name,
        pregnancy_week=week,
    )

    user_entry = ChatMessage(
        user_id=str(current_user.id),
        session_id=session_id,
        role="user",
        content=clean_msg,
        source="user",
    )
    await user_entry.insert()

    assistant_entry = ChatMessage(
        user_id=str(current_user.id),
        session_id=session_id,
        role="assistant",
        content=ai_result["reply"],
        suggested_prompts=ai_result.get("suggested_prompts") or [],
        is_urgent=bool(ai_result.get("is_urgent", False)),
        source=ai_result.get("source") or "local_assistant",
    )
    await assistant_entry.insert()

    return {
        "user_message": _serialize_chat(user_entry),
        "assistant_message": _serialize_chat(assistant_entry),
        "reply": assistant_entry.content,
        "suggested_prompts": assistant_entry.suggested_prompts,
        "is_urgent": assistant_entry.is_urgent,
        "source": assistant_entry.source,
    }


@router.get("/chat/history")
async def get_chat_history(
    session_id: str = Query(default="default", max_length=64),
    limit: int = Query(default=60, ge=1, le=200),
    current_user: User = Depends(get_current_user),
):
    """Retrieve the authenticated user's own GlowCare AI Assistant history."""
    docs = (
        await ChatMessage.find(
            ChatMessage.user_id == str(current_user.id),
            ChatMessage.session_id == session_id,
        )
        .sort(-ChatMessage.created_at)
        .limit(limit)
        .to_list()
    )
    docs.reverse()
    return [_serialize_chat(m) for m in docs]


@router.delete("/chat/history")
async def clear_chat_history(
    session_id: str = Query(default="default", max_length=64),
    current_user: User = Depends(get_current_user),
):
    """Clear only the authenticated user's own chat history for this session."""
    docs = await ChatMessage.find(
        ChatMessage.user_id == str(current_user.id),
        ChatMessage.session_id == session_id,
    ).to_list()
    for d in docs:
        await d.delete()
    return {"cleared": True, "count": len(docs)}
