import os
import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException
from PIL import Image, ImageOps
import io

router = APIRouter(prefix="/upload", tags=["upload"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("")
async def upload_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="이미지 파일만 업로드 가능합니다.")

    contents = await file.read()

    try:
        image = Image.open(io.BytesIO(contents))
        image = ImageOps.exif_transpose(image)
    except Exception:
        raise HTTPException(status_code=400, detail="이미지 파일 형식이 잘못됐습니다.")

    ext = file.filename.split(".")[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    image.save(filepath)

    return {"filename": filename, "url": f"/uploads/{filename}"}