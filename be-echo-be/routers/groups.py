import random
import string
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.models import Group, GroupMember, User
from routers.auth import get_current_user
from schemas.groups import CreateGroupRequest, JoinGroupRequest, UpdateGroupNameRequest, UpdateAnnouncementRequest

router = APIRouter(prefix="/groups", tags=["groups"])


def generate_group_code():
    """영문 대문자 + 숫자 조합의 6자리 그룹 코드 생성"""
    chars = string.ascii_uppercase + string.digits
    return "".join(random.choices(chars, k=6))


def get_unique_group_code(db: Session):
    """중복되지 않는 고유 그룹 코드 생성 (최대 10회 시도)"""
    for _ in range(10):
        code = generate_group_code()
        if not db.query(Group).filter(Group.code == code).first():
            return code
    raise HTTPException(status_code=500, detail="그룹 코드 생성 실패")


@router.post("", summary="그룹 생성")
def create_group(req: CreateGroupRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """새로운 그룹을 생성하고 생성자를 admin으로 등록합니다."""
    code = get_unique_group_code(db)
    group = Group(name=req.name.strip(), created_by=current_user.id, code=code)
    db.add(group)
    db.flush()  # commit 전에 group.id 확보

    member = GroupMember(user_id=current_user.id, group_id=group.id, role="admin")
    db.add(member)
    db.commit()
    db.refresh(group)

    return {"group_id": group.id, "code": group.code}


@router.get("/{group_id}", summary="그룹 조회")
def get_group(group_id: int, db: Session = Depends(get_db)):
    """그룹 ID로 그룹 정보를 조회합니다."""
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="그룹을 찾을 수 없습니다.")
    return group


@router.post("/join", summary="그룹 참여")
def join_group(req: JoinGroupRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """그룹 코드로 그룹에 참여합니다."""
    group = db.query(Group).filter(Group.code == req.code.upper()).first()
    if not group:
        raise HTTPException(status_code=404, detail="존재하지 않는 그룹 코드입니다.")

    already = db.query(GroupMember).filter(
        GroupMember.user_id == current_user.id,
        GroupMember.group_id == group.id
    ).first()
    if already:
        raise HTTPException(status_code=400, detail="이미 이 그룹의 멤버입니다.")

    member = GroupMember(user_id=current_user.id, group_id=group.id, role="member")
    db.add(member)
    db.commit()

    return {"group_id": group.id, "group_name": group.name}


@router.get("/{group_id}/members", summary="멤버 목록 조회")
def get_members(group_id: int, db: Session = Depends(get_db)):
    """그룹의 전체 멤버 목록을 조회합니다."""
    members = db.query(GroupMember).filter(GroupMember.group_id == group_id).all()
    return members


@router.delete("/{group_id}", summary="그룹 삭제")
def delete_group(group_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """그룹장만 그룹을 삭제할 수 있습니다. 멤버도 함께 삭제됩니다."""
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="그룹을 찾을 수 없습니다.")
    if group.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="그룹장만 삭제할 수 있습니다.")

    db.query(GroupMember).filter(GroupMember.group_id == group_id).delete()
    db.delete(group)
    db.commit()

    return {"success": True}


@router.delete("/{group_id}/members/{member_id}", summary="멤버 방출")
def remove_member(group_id: int, member_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """그룹장만 멤버를 방출할 수 있습니다."""
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group or group.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="그룹장만 멤버를 방출할 수 있습니다.")

    member = db.query(GroupMember).filter(
        GroupMember.group_id == group_id,
        GroupMember.user_id == member_id
    ).first()
    if not member:
        raise HTTPException(status_code=404, detail="멤버를 찾을 수 없습니다.")

    db.delete(member)
    db.commit()

    return {"success": True}


@router.post("/{group_id}/leave", summary="그룹 나가기")
def leave_group(group_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """그룹에서 나갑니다. 그룹장은 나갈 수 없습니다."""
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="그룹을 찾을 수 없습니다.")
    if group.created_by == current_user.id:
        raise HTTPException(status_code=400, detail="그룹장은 나갈 수 없습니다. 그룹을 삭제해주세요.")

    member = db.query(GroupMember).filter(
        GroupMember.group_id == group_id,
        GroupMember.user_id == current_user.id
    ).first()
    if not member:
        raise HTTPException(status_code=404, detail="멤버 정보를 찾을 수 없습니다.")

    db.delete(member)
    db.commit()

    return {"success": True}


@router.put("/{group_id}/name", summary="그룹 이름 변경")
def update_group_name(group_id: int, req: UpdateGroupNameRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """그룹장만 그룹 이름을 변경할 수 있습니다."""
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group or group.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="그룹장만 이름을 변경할 수 있습니다.")

    group.name = req.name.strip()
    db.commit()

    return {"success": True}


@router.put("/{group_id}/announcement", summary="그룹 공지사항 수정")
def update_announcement(group_id: int, req: UpdateAnnouncementRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """그룹장만 공지사항을 수정할 수 있습니다."""
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group or group.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="그룹장만 공지사항을 수정할 수 있습니다.")

    group.announcement = req.announcement
    db.commit()

    return {"success": True}
