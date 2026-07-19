import os
import io
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from PIL import Image
from ml_model import model

router = APIRouter(prefix="/verify", tags=["verify"])

UPLOAD_DIR = "uploads"


class VerifyRequest(BaseModel):
    filename: str  # /upload에서 반환받은 파일명


@router.post("", summary="텀블러 인증")
async def verify_image(req: VerifyRequest):
    """
    저장된 이미지를 YOLO 모델로 분석해 텀블러 인증 결과를 반환합니다.
    /upload로 저장된 파일명을 받아 처리합니다.
    """
    filepath = os.path.join(UPLOAD_DIR, req.filename)

    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="이미지 파일을 찾을 수 없습니다.")

    if not model:
        raise HTTPException(status_code=503, detail="모델이 로드되지 않았습니다.")

    image = Image.open(filepath)
    results = model(image)

    detected_objects = []
    for result in results:
        for box in result.boxes:
            class_id = int(box.cls)
            detected_objects.append(model.names[class_id])

    is_tumbler = "tumbler" in detected_objects
    is_disposable = "disposable_cup" in detected_objects

    if is_tumbler and not is_disposable:
        return {"success": True, "message": "텀블러 인증 성공! 내일도 beEcho 인증으로 지구를 지켜보세요.", "detected": detected_objects}
    elif is_disposable:
        return {"success": False, "message": "일회용 컵으로 인식됩니다. 내일은 텀블러 사용으로 환경 보호를 실천해보세요!", "detected": detected_objects}
    else:
        return {"success": False, "message": "텀블러가 아닌 다른 객체이거나, 아무것도 인식되지 않고 있습니다.", "detected": detected_objects}