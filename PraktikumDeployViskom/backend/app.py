from fastapi import FastAPI, File, UploadFile
from fastapi.responses import JSONResponse
from ultralytics import YOLO
import cv2
import numpy as np
from PIL import Image
import io

app = FastAPI()

model = YOLO("yolov8n.pt")

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "Service is healthy"}

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes))
    
    results = model(image)
    
    detections = []
    for result in results:
        boxes = result.boxes
        for box in boxes:
            x1, y1, x2, y2 = box.xyxy[0].tolist() # Koordinat bounding box
            confidence = box.conf[0].item()       # Tingkat keyakinan
            class_id = int(box.cls[0].item())     # ID Kelas
            class_name = result.names[class_id]   # Nama Objek (misal: 'person')
            
            detections.append({
                "box": [x1, y1, x2, y2],
                "confidence": confidence,
                "class": class_name
            })
    
    return JSONResponse(content={"detections": detections})