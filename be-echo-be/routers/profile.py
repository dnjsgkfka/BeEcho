from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.models import User, GroupMember
from schemas.profile import UpdateProfileRequest
from routers.auth import get_current_user

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("/me", summary="내 프로필 조회")
def get_my_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """로그인한 유저 본인의 프로필을 반환합니다. 그룹 정보(groupId, isGroupLeader)도 포함합니다."""
    membership = db.query(GroupMember).filter(GroupMember.user_id == current_user.id).first()
    group_id = membership.group_id if membership else None
    is_group_leader = membership.role == "admin" if membership else False

    return {
        "id": current_user.id,
        "email": current_user.email,
        "username": current_user.username,
        "name": current_user.name,
        "photo_url": current_user.photo_url,
        "lp": current_user.lp,
        "streak_days": current_user.streak_days,
        "best_streak": current_user.best_streak,
        "total_success_count": current_user.total_success_count,
        "last_success_date": current_user.last_success_date,
        "created_at": current_user.created_at,
        "groupId": group_id,
        "isGroupLeader": is_group_leader,
    }


@router.get("/{user_id}", summary="프로필 조회")
def get_profile(user_id: int, db: Session = Depends(get_db)):
    """유저 프로필을 반환합니다. 인증 없이 조회 가능합니다."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="유저를 찾을 수 없습니다.")
    return user


@router.put("/me", summary="내 프로필 수정")
def update_profile(req: UpdateProfileRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """로그인한 유저 본인의 프로필을 수정합니다."""
    if req.name is not None:
        current_user.name = req.name
    if req.username is not None:
        current_user.username = req.username
    if req.photo_url is not None:
        current_user.photo_url = req.photo_url

    db.commit()
    db.refresh(current_user)
    return current_user
