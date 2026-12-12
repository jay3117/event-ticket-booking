
import os
from dotenv import load_dotenv

from sqlalchemy import create_engine, URL
from sqlalchemy.orm import sessionmaker, declarative_base

load_dotenv()

DB_PASSWORD = os.getenv("DB_PASSWORD")

if not DB_PASSWORD:
    raise RuntimeError("DB_PASSWORD is missing from .env")

DATABASE_URL = URL.create(
    drivername="mysql+pymysql",
    username="root",
    password=DB_PASSWORD,
    host="localhost",
    port=3306,
    database="event_ticket_booking"
)

engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()

print("MySQL connection engine created successfully!")
