# Kontrak API (Frontend <-> Backend)

Dokumen ini menjadi patokan bersama antara Frontend dan Backend agar format request dan response selalu cocok.

## 1. Health Check
- **Endpoint**: `GET /health`
- **Response**:
  ```json
  {
    "status": "ok",
    "model_loaded": true
  }
  ```

## 2. Prediksi Segmentasi Sampah UAV
- **Endpoint**: `POST /predict`
- **Content-Type**: `multipart/form-data`
- **Body**:
  - `file`: File gambar UAV (`.jpg`, `.jpeg`, `.png`)

- **Contoh Response (`200 OK`)**:
  ```json
  {
    "image_width": 1920,
    "image_height": 1080,
    "total_objects": 2,
    "summary": {
      "plastic": 1,
      "metal": 1
    },
    "detections": [
      {
        "class_name": "plastic",
        "confidence": 0.92,
        "bbox": [120, 340, 260, 480],
        "polygon": [[125, 345], [250, 345], [255, 475], [122, 470]]
      }
    ],
    "annotated_image_base64": "..."
  }
  ```

> **Tips**: Silakan sesuaikan nama `class_name` dan field response sesuai output model `best.pt` kalian.

