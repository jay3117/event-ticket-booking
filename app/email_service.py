
import smtplib
from email.message import EmailMessage

from app.config import SMTP_EMAIL, SMTP_APP_PASSWORD


def send_reset_email(receiver_email: str, reset_link: str):

    if not SMTP_EMAIL or not SMTP_APP_PASSWORD:
        raise RuntimeError("Email credentials are not configured")

    message = EmailMessage()
    message["Subject"] = "Reset Your Event Ticket Booking Password"
    message["From"] = SMTP_EMAIL
    message["To"] = receiver_email

    message.set_content(
        f"""
Hello,

We received a request to reset your password.

Click the link below to create a new password:

{reset_link}

This link expires in 15 minutes.

If you did not request this, please ignore this email.

Event Ticket Booking Team
"""
    )

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(SMTP_EMAIL, SMTP_APP_PASSWORD)
        server.send_message(message)
