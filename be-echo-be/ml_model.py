from ultralytics import YOLO

try:
    model = YOLO("best.pt")
    print("AI 모델 로드 성공.")
except Exception as e:
    print(f"AI 모델 로드 실패: {e}")
    model = None