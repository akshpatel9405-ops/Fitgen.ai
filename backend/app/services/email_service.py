import smtplib
from email.message import EmailMessage

from app.config import (
    PASSWORD_RESET_EXPIRE_MINUTES,
    SMTP_FROM,
    SMTP_HOST,
    SMTP_PASSWORD,
    SMTP_PORT,
    SMTP_USER,
)


def send_password_reset_email(to_email: str, full_name: str, link: str) -> None:
    # No SMTP configured -> print the link so you can test locally
    if not SMTP_HOST:
        print("\n" + "=" * 70)
        print(f"PASSWORD RESET LINK for {to_email}")
        print(link)
        print(f"(valid for {PASSWORD_RESET_EXPIRE_MINUTES} minutes)")
        print("=" * 70 + "\n", flush=True)
        return

    message = EmailMessage()
    message["Subject"] = "Reset your FitGenAI password"
    message["From"] = SMTP_FROM
    message["To"] = to_email
    message.set_content(
        f"Hi {full_name.split()[0]},\n\n"
        f"Use this link to choose a new password "
        f"(valid for {PASSWORD_RESET_EXPIRE_MINUTES} minutes):\n\n{link}\n\n"
        "If you didn't ask for this, you can ignore this email."
    )

    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as server:
            server.starttls()
            if SMTP_USER:
                server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(message)
    except Exception as exc:  # never reveal email failures to the client
        print(f"Could not send reset email: {exc}", flush=True)
