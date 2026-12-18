from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    mongodb_url: str
    secret_key: str
    access_token_expire_minutes: int = 1440
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000,https://pregnancy-risk-app-olive.vercel.app"
    smtp_host: str | None = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_username: str | None = "glowcare20262gmail.com@gmail.com"
    smtp_password: str | None = "dodt wvcm bjdn sfol"
    smtp_from: str | None = "glowcare20262gmail.com@gmail.com"
    # HTTP email providers work on Render's free tier, where SMTP ports are
    # unavailable.  Google Apps Script, Resend or Brevo is used when configured.
    gmail_webhook_url: str | None = "https://script.google.com/macros/s/AKfycbw9mmteif_-mHdPmxh3h0_xcwvixUQ3rwNS4Snlt4q6yamFiZJGuUpRxfbiJVVNgxZu/exec"
    resend_api_key: str | None = None
    email_from: str | None = "GlowCare <onboarding@resend.dev>"
    brevo_api_key: str | None = None
    frontend_url: str | None = None
    backend_url: str | None = None
    stun_urls: str = "stun:stun.l.google.com:19302"
    turn_url: str | None = None
    turn_username: str | None = None
    turn_credential: str | None = None
    # Optional AI provider keys for AI Document Explainer & GlowCare AI Assistant
    gemini_api_key: str | None = None
    gemini_model: str = "gemini-2.0-flash"
    openai_api_key: str | None = None
    openai_model: str = "gpt-4o-mini"
    groq_api_key: str | None = None
    groq_model: str = "llama-3.3-70b-versatile"
    ai_max_upload_mb: int = 10

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )

    @property
    def cors_origin_list(self):
        return [
            origin.strip()
            for origin in self.cors_origins.split(",")
        ]

    @property
    def email_enabled(self) -> bool:
        return bool(
            self.gmail_webhook_url
            or self.resend_api_key
            or self.brevo_api_key
            or (self.smtp_host and self.smtp_from)
        )

    @property
    def ice_servers(self) -> list[dict]:
        servers = [{"urls": [url.strip() for url in self.stun_urls.split(",") if url.strip()]}]
        if self.turn_url and self.turn_username and self.turn_credential:
            servers.append({"urls": self.turn_url, "username": self.turn_username, "credential": self.turn_credential})
        return servers


@lru_cache
def get_settings():
    return Settings()
