from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.models import User
from schemas.profile import UpdateProfileRequest

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("/{user_id}", summary="프로필 조회")
def get_profile(user_id: int, db: Session = Depends(get_db)):
    """유저 프로필을 반환합니다."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="유저를 찾을 수 없습니다.")
    return user


@router.put("/{user_id}", summary="프로필 수정")
def update_profile(user_id: int, req: UpdateProfileRequest, db: Session = Depends(get_db)):
    """유저 프로필을 수정합니다."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="유저를 찾을 수 없습니다.")

    if req.name is not None:
        user.name = req.name
    if req.username is not None:
        user.username = req.username
    if req.photo_url is not None:
        user.photo_url = req.photo_url

    db.commit()
    db.refresh(user)
    return user