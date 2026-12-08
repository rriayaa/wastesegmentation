import os
import io
import time
import uuid
import base64
import numpy as np
from PIL import Image
import cv2
from ultralytics import YOLO

# Set config ultralytics agar aman di Windows
os.environ.setdefault("YOLO_CONFIG_DIR", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".ultralytics")))

MODEL_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "models", "best.pt"))
OUTPUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "static", "outputs"))
os.makedirs(OUTPUT_DIR, exist_ok=True)

print(f"Loading YOLOv11 Segmentation model from: {MODEL_PATH}")
model = YOLO(MODEL_PATH, task="segment")
print(f"Model loaded successfully with classes: {model.names}")


def predict_segmentation(image_bytes: bytes, conf_threshold: float = 0.25, base_url: str = ""):
    """
    Menjalankan inferensi YOLOv11-seg:
    - Menghasilkan daftar objek sampah terdeteksi (kelas, confidence, bbox, mask polygon)
    - Menyimpan gambar ke folder static dan mengembalikan URL pendek (misal: /static/outputs/segmented_xxx.jpg)
    """
    # 1. Buka citra original
    image_pil = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img_np = np.array(image_pil)
    img_bgr = cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR)
    img_h, img_w = img_np.shape[:2]

    # Buat nama unik untuk file output
    unique_id = f"{int(time.time())}_{uuid.uuid4().hex[:6]}"
    orig_filename = f"original_{unique_id}.jpg"
    seg_filename = f"segmented_{unique_id}.jpg"
    mask_filename = f"mask_{unique_id}.png"

    orig_path = os.path.join(OUTPUT_DIR, orig_filename)
    seg_path = os.path.join(OUTPUT_DIR, seg_filename)
    mask_path = os.path.join(OUTPUT_DIR, mask_filename)

    # Simpan original
    cv2.imwrite(orig_path, img_bgr)

    # 2. Inference menggunakan YOLOv11-seg (imgsz=640)
    results = model.predict(source=img_np, conf=conf_threshold, imgsz=640, verbose=False)
    result = results[0]

    detected_items = []
    class_summary = {}

    # Dapatkan gambar dengan overlay poligon & bounding box
    plot_bgr = result.plot()
    cv2.imwrite(seg_path, plot_bgr)

    # Inisialisasi visualisasi binary / categorical mask map
    mask_map_bgr = np.zeros((img_h, img_w, 3), dtype=np.uint8)

    has_masks = result.masks is not None and len(result.masks) > 0
    boxes = result.boxes

    if boxes is not None and len(boxes) > 0:
        for i, box in enumerate(boxes):
            cls_id = int(box.cls[0].item())
            class_name = model.names.get(cls_id, f"class_{cls_id}")
            confidence = float(box.conf[0].item())
            xyxy = [round(float(coord), 2) for coord in box.xyxy[0].tolist()]

            # Poligon koordinat segmentasi
            polygon_points = []
            if has_masks and i < len(result.masks.xy):
                poly_np = result.masks.xy[i]
                polygon_points = [[round(float(pt[0]), 1), round(float(pt[1]), 1)] for pt in poly_np]
                
                # Gambar polygon di mask_map
                if len(poly_np) > 0:
                    pts_int = poly_np.astype(np.int32)
                    color = (int((cls_id * 37) % 255), int((cls_id * 79) % 255), int((cls_id * 151) % 255))
                    cv2.fillPoly(mask_map_bgr, [pts_int], color)

            item_data = {
                "id": i + 1,
                "class_id": cls_id,
                "class_name": class_name,
                "confidence": round(confidence, 4),
                "box": {
                    "xmin": xyxy[0],
                    "ymin": xyxy[1],
                    "xmax": xyxy[2],
                    "ymax": xyxy[3]
                },
                "polygon_mask": polygon_points
            }
            detected_items.append(item_data)

            # Hitung ringkasan sampah
            class_summary[class_name] = class_summary.get(class_name, 0) + 1

    # Simpan mask map
    cv2.imwrite(mask_path, mask_map_bgr)

    # Format URL rapi dan bisa langsung diklik
    orig_url = f"{base_url}/static/outputs/{orig_filename}" if base_url else f"/static/outputs/{orig_filename}"
    seg_url = f"{base_url}/static/outputs/{seg_filename}" if base_url else f"/static/outputs/{seg_filename}"
    mask_url = f"{base_url}/static/outputs/{mask_filename}" if base_url else f"/static/outputs/{mask_filename}"

    return {
        "status": "success",
        "image_size": {"width": img_w, "height": img_h},
        "total_detected": len(detected_items),
        "class_summary": class_summary,
        "detected_items": detected_items,
        "images": {
            "original_image_url": orig_url,
            "segmented_image_url": seg_url,
            "mask_map_url": mask_url
        }
    }
