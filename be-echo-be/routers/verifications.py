from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models.models import Post, User
from schemas.verifications import SaveVerificationRequest
from routers.auth import get_current_user
from datetime import datetime, date, timedelta, timezone

router = APIRouter(prefix="/verifications", tags=["verifications"])


@router.post("", summary="인증 기록 저장")
def save_verification(req: SaveVerificationRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """인증 결과를 저장하고 성공 시 유저 통계를 업데이트합니다."""
    post = Post(
        user_id=current_user.id,
        group_id=req.group_id,
        image_url=req.image_url,
        is_verified=req.is_verified,
        confidence=req.confidence,
        date=req.date,
    )
    db.add(post)

    if req.is_verified:
        today = req.date
        last_date = current_user.last_success_date.strftime("%Y-%m-%d") if current_user.last_success_date else None
        yesterday = (date.today() - timedelta(days=1)).strftime("%Y-%m-%d")

        if last_date == yesterday:
            new_streak = (current_user.streak_days or 0) + 1
        elif last_date == today:
            new_streak = current_user.streak_days or 1
        else:
            new_streak = 1

        current_user.streak_days = new_streak
        current_user.best_streak = max(new_streak, current_user.best_streak or 0)
        current_user.total_success_count = (current_user.total_success_count or 0) + 1
        current_user.lp = (current_user.lp or 0) + 10
        current_user.last_success_date = datetime.now(timezone.utc)

    db.commit()
    db.refresh(post)
    return post


@router.get("/today", summary="오늘 인증 여부")
def check_today_verification(date: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """오늘 인증 여부를 반환합니다."""
    post = db.query(Post).filter(
        Post.user_id == current_user.id,
        Post.date == date,
        Post.is_verified == True
    ).first()
    return {"verified": post is not None}


@router.get("/recent", summary="최근 인증 기록")
def get_recent_verifications(limit: int = 6, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """최근 인증 성공 기록을 반환합니다."""
    posts = db.query(Post).filter(
        Post.user_id == current_user.id,
        Post.is_verified == True
    ).order_by(Post.created_at.desc()).limit(limit).all()
    return posts


@router.get("/group/{group_id}/today", summary="그룹의 오늘 인증 목록")
def get_group_today_verifications(group_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """특정 그룹의 오늘 인증 성공 목록을 반환합니다. 작성자 이름과 이미지 URL 포함."""
    today = date.today().strftime("%Y-%m-%d")
    posts = db.query(Post).filter(
        Post.group_id == group_id,
        Post.is_verified == True,
        Post.date == today
    ).all()
    return [
        {
            "id": post.id,
            "user_id": post.user_id,
            "user_name": post.author.username if post.author else "사용자",
            "image_url": post.image_url,
            "created_at": post.created_at,
            "date": post.date,
        }
        for post in posts
    ]


@router.get("/dates", summary="인증 날짜 목록")
def get_verified_dates(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """인증 성공한 날짜 목록을 반환합니다."""
    posts = db.query(Post).filter(
        Post.user_id == current_user.id,
        Post.is_verified == True
    ).all()
    return {"dates": [post.date for post in posts if post.date]}
