from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models.models import Post, User
from schemas.verifications import SaveVerificationRequest
from datetime import datetime, timezone
from typing import Optional

router = APIRouter(prefix="/verifications", tags=["verifications"])


@router.post("", summary="인증 기록 저장")
def save_verification(req: SaveVerificationRequest, db: Session = Depends(get_db)):
    """인증 결과를 저장하고 성공 시 유저 통계를 업데이트합니다."""
    post = Post(
        user_id=req.user_id,
        group_id=req.group_id,
        image_url=req.image_url,
        is_verified=req.is_verified,
        confidence=req.confidence,
        date=req.date,
    )
    db.add(post)

    if req.is_verified:
        user = db.query(User).filter(User.id == req.user_id).first()
        if user:
            today = req.date
            last_date = user.last_success_date.strftime("%Y-%m-%d") if user.last_success_date else None

            from datetime import date, timedelta
            yesterday = (date.today() - timedelta(days=1)).strftime("%Y-%m-%d")

            if last_date == yesterday:
                new_streak = (user.streak_days or 0) + 1
            elif last_date == today:
                new_streak = user.streak_days or 1
            else:
                new_streak = 1

            user.streak_days = new_streak
            user.best_streak = max(new_streak, user.best_streak or 0)
            user.total_success_count = (user.total_success_count or 0) + 1
            user.lp = (user.lp or 0) + 10
            user.last_success_date = datetime.now(timezone.utc)

    db.commit()
    db.refresh(post)
    return post


@router.get("/today", summary="오늘 인증 여부")
def check_today_verification(user_id: int, date: str, db: Session = Depends(get_db)):
    """오늘 인증 여부를 반환합니다."""
    post = db.query(Post).filter(
        Post.user_id == user_id,
        Post.date == date,
        Post.is_verified == True
    ).first()
    return {"verified": post is not None}


@router.get("/recent", summary="최근 인증 기록")
def get_recent_verifications(user_id: int, limit: int = 6, db: Session = Depends(get_db)):
    """최근 인증 성공 기록을 반환합니다."""
    posts = db.query(Post).filter(
        Post.user_id == user_id,
        Post.is_verified == True
    ).order_by(Post.created_at.desc()).limit(limit).all()
    return posts


@router.get("/dates", summary="인증 날짜 목록")
def get_verified_dates(user_id: int, db: Session = Depends(get_db)):
    """인증 성공한 날짜 목록을 반환합니다."""
    posts = db.query(Post).filter(
        Post.user_id == user_id,
        Post.is_verified == True
    ).all()
    return {"dates": [post.date for post in posts if post.date]}