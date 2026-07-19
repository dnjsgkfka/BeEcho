from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models.models import User, Group, GroupMember

router = APIRouter(prefix="/rankings", tags=["rankings"])


@router.get("/personal", summary="개인 랭킹")
def get_personal_rankings(limit: int = Query(10), db: Session = Depends(get_db)):
    """LP 기준 개인 랭킹을 반환합니다."""
    users = db.query(User).order_by(User.lp.desc()).limit(limit).all()

    rankings = []
    rank = 1
    prev_lp = None
    current_rank = 1

    for user in users:
        if prev_lp is not None and user.lp < prev_lp:
            current_rank = rank
        rankings.append({
            "id": user.id,
            "rank": current_rank,
            "name": user.name or user.username,
            "photo_url": user.photo_url,
            "lp": user.lp or 0,
            "streak_days": user.streak_days or 0,
        })
        rank += 1
        prev_lp = user.lp

    return rankings


@router.get("/groups", summary="그룹 랭킹")
def get_group_rankings(limit: int = Query(10), db: Session = Depends(get_db)):
    """멤버 LP 합산 기준 그룹 랭킹을 반환합니다."""
    results = (
        db.query(Group, func.sum(User.lp).label("total_lp"), func.count(GroupMember.id).label("member_count"))
        .join(GroupMember, GroupMember.group_id == Group.id)
        .join(User, User.id == GroupMember.user_id)
        .group_by(Group.id)
        .order_by(func.sum(User.lp).desc())
        .limit(limit)
        .all()
    )

    rankings = []
    rank = 1
    prev_lp = None
    current_rank = 1

    for group, total_lp, member_count in results:
        total_lp = total_lp or 0
        if prev_lp is not None and total_lp < prev_lp:
            current_rank = rank
        rankings.append({
            "id": group.id,
            "rank": current_rank,
            "name": group.name,
            "code": group.code,
            "total_lp": total_lp,
            "member_count": member_count,
        })
        rank += 1
        prev_lp = total_lp

    return rankings


@router.get("/personal/count", summary="전체 유저 수")
def get_total_user_count(db: Session = Depends(get_db)):
    """전체 유저 수를 반환합니다."""
    return {"count": db.query(User).count()}


@router.get("/groups/count", summary="전체 그룹 수")
def get_total_group_count(db: Session = Depends(get_db)):
    """전체 그룹 수를 반환합니다."""
    return {"count": db.query(Group).count()}