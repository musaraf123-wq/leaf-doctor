from io import BytesIO
import os

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError

MAX_UPLOAD_SIZE = 5 * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

app = FastAPI(title="Leaf Doctor API", version="1.0.0")

vercel_origin = os.getenv("VERCEL_FRONTEND_ORIGIN", "").strip()
allowed_origins = [origin.strip().rstrip("/") for origin in vercel_origin.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "Leaf Doctor API"}


@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=415, detail="Please upload a JPG, JPEG, PNG or WEBP image.")

    extension = os.path.splitext(file.filename or "")[1].lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=415, detail="The selected file has an unsupported image extension.")

    image_bytes = await file.read(MAX_UPLOAD_SIZE + 1)
    if len(image_bytes) > MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=413, detail="The selected image is larger than 5 MB.")
    if not image_bytes:
        raise HTTPException(status_code=400, detail="The selected image file is empty.")

    try:
        with Image.open(BytesIO(image_bytes)) as source:
            source.verify()

        with Image.open(BytesIO(image_bytes)) as source:
            rgb_image = source.convert("RGB")
            width, height = rgb_image.size
            pixels = np.asarray(rgb_image, dtype=np.uint8)

    except (UnidentifiedImageError, OSError, ValueError):
        raise HTTPException(status_code=400, detail="The selected file is not a valid readable image.")

    if width == 0 or height == 0:
        raise HTTPException(status_code=400, detail="The image dimensions are invalid.")

    flattened = pixels.reshape(-1, 3)
    average = flattened.mean(axis=0)
    median = np.median(flattened, axis=0)

    return {
        "width": width,
        "height": height,
        "pixel_count": int(width * height),
        "average_rgb": {
            "red": float(average[0]),
            "green": float(average[1]),
            "blue": float(average[2]),
        },
        "median_rgb": {
            "red": int(round(median[0])),
            "green": int(round(median[1])),
            "blue": int(round(median[2])),
        },
    }
