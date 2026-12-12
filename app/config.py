import os
from dotenv import load_dotenv

load_dotenv()
SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "change-this-secret-key-before-production"
)

ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = 30

SMTP_EMAIL = os.getenv("SMTP_EMAIL")
SMTP_APP_PASSWORD = os.getenv("SMTP_APP_PASSWORD")