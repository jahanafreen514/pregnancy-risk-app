import asyncio
import base64
import json
import logging
import urllib.error
import urllib.request
from typing import Optional

from app.config.settings import get_settings

logger = logging.getLogger(__name__)


def _post_json(url: str, payload: dict, headers: dict, timeout: int = 35) -> dict:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json", **headers},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


async def generate_llm_text(
    system_prompt: str,
    messages: list[dict[str, str]],
    *,
    json_mode: bool = False,
    temperature: float = 0.25,
    max_tokens: int = 1600,
    attachment_bytes: Optional[bytes] = None,
    attachment_mime: Optional[str] = None,
) -> tuple[Optional[str], Optional[str]]:
    """Call the first configured external LLM provider (Gemini, OpenAI, Groq).

    Returns ``(text, provider_name)`` on success, or ``(None, None)`` if no
    provider is configured or all requests fail so callers can safely fall back.
    """
    settings = get_settings()

    # 1. Google Gemini (supports multimodal PDF/image directly via inlineData)
    gemini_key = (settings.gemini_api_key or "").strip()
    if gemini_key:
        model = (settings.gemini_model or "gemini-2.0-flash").strip()
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={gemini_key}"

        contents = []
        for idx, msg in enumerate(messages):
            role = "model" if msg.get("role") == "assistant" else "user"
            parts: list[dict] = [{"text": str(msg.get("content", ""))}]
            # Attach file bytes to the last user message when supplied
            if (
                attachment_bytes
                and attachment_mime
                and role == "user"
                and idx == len(messages) - 1
            ):
                parts.append(
                    {
                        "inlineData": {
                            "mimeType": attachment_mime,
                            "data": base64.b64encode(attachment_bytes).decode("ascii"),
                        }
                    }
                )
            contents.append({"role": role, "parts": parts})

        gen_config: dict = {
            "temperature": temperature,
            "maxOutputTokens": max_tokens,
        }
        if json_mode:
            gen_config["responseMimeType"] = "application/json"

        payload = {
            "systemInstruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": gen_config,
        }

        try:
            res = await asyncio.to_thread(_post_json, url, payload, {})
            candidates = res.get("candidates") or []
            if candidates:
                parts = candidates[0].get("content", {}).get("parts") or []
                text = "".join(p.get("text", "") for p in parts).strip()
                if text:
                    return text, "gemini"
        except urllib.error.HTTPError as exc:
            logger.warning("Gemini API HTTP error %s: %s", exc.code, exc.reason)
        except Exception as exc:
            logger.warning("Gemini API call failed: %s", exc)

    # 2. OpenAI (text / JSON mode; image vision for jpg/jpeg/png)
    openai_key = (settings.openai_api_key or "").strip()
    if openai_key:
        model = (settings.openai_model or "gpt-4o-mini").strip()
        openai_messages = [{"role": "system", "content": system_prompt}]
        for idx, msg in enumerate(messages):
            role = msg.get("role") if msg.get("role") in ("user", "assistant") else "user"
            content = str(msg.get("content", ""))
            if (
                attachment_bytes
                and attachment_mime
                and attachment_mime.startswith("image/")
                and role == "user"
                and idx == len(messages) - 1
            ):
                b64 = base64.b64encode(attachment_bytes).decode("ascii")
                openai_messages.append(
                    {
                        "role": role,
                        "content": [
                            {"type": "text", "text": content},
                            {"type": "image_url", "image_url": {"url": f"data:{attachment_mime};base64,{b64}"}},
                        ],
                    }
                )
            else:
                openai_messages.append({"role": role, "content": content})

        payload = {
            "model": model,
            "messages": openai_messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }
        if json_mode:
            payload["response_format"] = {"type": "json_object"}

        try:
            res = await asyncio.to_thread(
                _post_json,
                "https://api.openai.com/v1/chat/completions",
                payload,
                {"Authorization": f"Bearer {openai_key}"},
            )
            choices = res.get("choices") or []
            if choices:
                text = (choices[0].get("message", {}).get("content") or "").strip()
                if text:
                    return text, "openai"
        except urllib.error.HTTPError as exc:
            logger.warning("OpenAI API HTTP error %s: %s", exc.code, exc.reason)
        except Exception as exc:
            logger.warning("OpenAI API call failed: %s", exc)

    # 3. Groq (text / JSON mode)
    groq_key = (settings.groq_api_key or "").strip()
    if groq_key:
        model = (settings.groq_model or "llama-3.3-70b-versatile").strip()
        groq_messages = [{"role": "system", "content": system_prompt}]
        for msg in messages:
            role = msg.get("role") if msg.get("role") in ("user", "assistant") else "user"
            groq_messages.append({"role": role, "content": str(msg.get("content", ""))})

        payload = {
            "model": model,
            "messages": groq_messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }
        if json_mode:
            payload["response_format"] = {"type": "json_object"}

        try:
            res = await asyncio.to_thread(
                _post_json,
                "https://api.groq.com/openai/v1/chat/completions",
                payload,
                {"Authorization": f"Bearer {groq_key}"},
            )
            choices = res.get("choices") or []
            if choices:
                text = (choices[0].get("message", {}).get("content") or "").strip()
                if text:
                    return text, "groq"
        except urllib.error.HTTPError as exc:
            logger.warning("Groq API HTTP error %s: %s", exc.code, exc.reason)
        except Exception as exc:
            logger.warning("Groq API call failed: %s", exc)

    return None, None
