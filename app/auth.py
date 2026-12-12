from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
import hashlib
from app.email_service import send_reset_email

from app.models import PasswordResetToken, User
from app.schemas import UserCreate, UserLogin, PasswordReset
from app.security import (
    generate_reset_token,
    hash_password,
    verify_password,
    create_access_token
)
from app.dependencies import get_db

router = APIRouter(prefix="/auth", tags=["Authentication"])


# USER REGISTRATION
@router.post("/register")
def register_user(user: UserCreate, db: Session = Depends(get_db)):

    # Check whether the email already exists
    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    # Hash the password
    hashed_password = hash_password(user.password)

    # Create a new user
    new_user = User(
        full_name=user.full_name,
        email=user.email,
        password_hash=hashed_password
    )

    # Save user in MySQL
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "Registration successful!",
        "user_id": new_user.user_id,
        "full_name": new_user.full_name,
        "email": new_user.email
    }


# USER LOGIN
@router.post("/login")
def login_user(user: UserLogin, db: Session = Depends(get_db)):

    # Find user by email
    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    # Check whether user exists
    if not existing_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Verify password
    if not verify_password(
        user.password,
        existing_user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Generate JWT access token
    access_token = create_access_token(
        data={"sub": str(existing_user.user_id)}
    )

    return {
        "message": "Login successful!",
        "user_id": existing_user.user_id,
        "full_name": existing_user.full_name,
        "email": existing_user.email,
        "role": existing_user.role,
        "access_token": access_token,
        "token_type": "bearer"
    }

# FORGOT PASSWORD
@router.post("/forgot-password")
def forgot_password(
    email: str,
    db: Session = Depends(get_db)
):
    # Find user
    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Generate reset token
    token, token_hash = generate_reset_token()

    # Invalidate previous unused reset tokens
    db.query(PasswordResetToken).filter(
        PasswordResetToken.user_id == user.user_id,
        PasswordResetToken.used == False
    ).update({"used": True})

    # Token expires after 15 minutes
    expiry = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=15)

    # Save token hash in database
    reset_record = PasswordResetToken(
        user_id=user.user_id,
        token_hash=token_hash,
        expires_at=expiry
    )

    db.add(reset_record)
    db.commit()

    # Create temporary reset link
    reset_link = f"http://localhost:3000/reset-password?token={token}"

    # Send reset email
    try:
        send_reset_email(user.email, reset_link)
    except Exception as error:
        reset_record.used = True
        db.commit()

        raise HTTPException(
            status_code=500,
            detail="Unable to send password reset email"
        )

    return {
        "message": "Password reset instructions have been sent to your email.",
        "expires_in": "15 minutes"
    }

# RESET PASSWORD
@router.post("/reset-password")
def reset_password(
    data: PasswordReset,
    db: Session = Depends(get_db)
):
    # Hash the received reset token
    token_hash = hashlib.sha256(data.token.encode()).hexdigest()

    # Find the reset token in database
    reset_record = db.query(PasswordResetToken).filter(
        PasswordResetToken.token_hash == token_hash,
        PasswordResetToken.used == False
    ).first()

    if not reset_record:
        raise HTTPException(
            status_code=400,
            detail="Invalid or already used reset token"
        )

    # Check token expiry
    if reset_record.expires_at <= datetime.now(timezone.utc).replace(tzinfo=None):
        raise HTTPException(
            status_code=400,
            detail="Reset token has expired"
        )

    # Find the user
    user = db.query(User).filter(
        User.user_id == reset_record.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Update password
    user.password_hash = hash_password(data.new_password)

    # Mark reset token as used
    reset_record.used = True

    db.commit()

    return {
        "message": "Password reset successful! You can now log in with your new password."
    }
