import os
import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException
from PIL import Image, ImageOps
import io

router = APIRouter(prefix="/upload", tags=["upload"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)  # uploads/ 폴더 없으면 자동 생성


@router.post("", summary="이미지 업로드")
async def upload_image(file: UploadFile = File(...)):
    """
    이미지를 서버에 저장하고 파일명과 URL을 반환합니다.
    모바일 촬영 사진의 EXIF 회전 정보를 보정해 저장합니다.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="이미지 파일만 업로드 가능합니다.")

    contents = await file.read()

    try:
        image = Image.open(io.BytesIO(contents))
        image = ImageOps.exif_transpose(image)  # 모바일 촬영 시 회전 보정
    except Exception:
        raise HTTPException(status_code=400, detail="이미지 파일 형식이 잘못됐습니다.")

    ext = file.filename.split(".")[-1]
    filename = f"{uuid.uuid4()}.{ext}"  # UUID로 고유 파일명 생성 (충돌 방지)
    filepath = os.path.join(UPLOAD_DIR, filename)
    image.save(filepath)

    return {"filename": filename, "url": f"/uploads/{filename}"}