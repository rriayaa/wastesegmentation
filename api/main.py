import os
import uvicorn
from fastapi import FastAPI, File, UploadFile, Query, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse, HTMLResponse
from api.inference import predict_segmentation, model

app = FastAPI(
    title="Waste Segmentation API (YOLOv11-seg)",
    description="API untuk segmentasi citra sampah berbasis Deep Learning YOLOv11-seg.",
    version="1.0.0"
)

# Aktifkan CORS agar mudah diakses dari frontend web (React/Vue/Flutter)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount folder static agar file gambar hasil segmentasi bisa langsung diakses lewat link browser
STATIC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "static"))
os.makedirs(STATIC_DIR, exist_ok=True)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/", response_class=HTMLResponse, tags=["General"])
def root():
    """Halaman Web Visual untuk Upload dan Melihat Gambar Hasil Segmentasi Secara Langsung."""
    html_path = os.path.join(os.path.dirname(__file__), "index.html")
    if os.path.exists(html_path):
        with open(html_path, "r", encoding="utf-8") as f:
            return HTMLResponse(content=f.read())
    return HTMLResponse("<h3>Waste Segmentation API is Running. Open /docs for Swagger UI.</h3>")


@app.get("/health", tags=["General"])
def health():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "total_classes": len(model.names)
    }


@app.get("/classes", tags=["Model Info"])
def get_classes():
    """Mengembalikan daftar semua kelas sampah yang dapat dikenali oleh model."""
    return {
        "total_classes": len(model.names),
        "classes": model.names
    }


@app.post("/predict", tags=["Inference"])
async def predict_waste(
    request: Request,
    file: UploadFile = File(..., description="Upload file citra (JPG, PNG, JPEG)"),
    conf: float = Query(0.25, ge=0.01, le=1.0, description="Confidence threshold (default: 0.25)")
):
    """
    Endpoint utama inferensi:
    - Menerima upload file gambar.
    - Melakukan inferensi segmentasi YOLOv11 (imgsz=640).
    - Mengembalikan link URL gambar asli, gambar hasil segmentasi, dan mask map yang bisa langsung diklik.
    """
    if file.content_type not in ["image/jpeg", "image/png", "image/jpg", "application/octet-stream"]:
        raise HTTPException(status_code=400, detail="Format file tidak didukung. Harap upload citra berformat JPG/PNG.")

    try:
        base_url = str(request.base_url).rstrip("/")
        image_bytes = await file.read()
        result = predict_segmentation(image_bytes=image_bytes, conf_threshold=conf, base_url=base_url)
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan saat memproses gambar: {str(e)}")


if __name__ == "__main__":
    uvicorn.run("api.main:app", host="0.0.0.0", port=8000, reload=True)
