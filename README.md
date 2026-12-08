# AeroWaste — UAV Waste Instance Segmentation

Sistem deteksi dan *instance segmentation* sampah dari citra UAV (*drone*) pada dataset **DroneWaste**, dilengkapi **FastAPI** sebagai backend inferensi model (`models/best.pt`) dan **React + Vite** sebagai antarmuka inspeksi visual.

Proyek ini dikembangkan untuk Tugas 2 Deep Learning — Teknologi Informasi, Universitas Udayana.

---

## Ringkasan Fitur

- **Instance Segmentation**: Mengidentifikasi bentuk poligon (*mask*), *bounding box*, kategori sampah, dan *confidence score* menggunakan bobot terlatih `models/best.pt` (model final **YOLOv26 Baseline** dari hasil eksperimen 17-Fold).
- **4 Mode Visualisasi Kanvas**:
  - `Interactive` — Overlay poligon vektor interaktif (klik objek, atur *Mask Opacity*, zoom & pan).
  - `YOLO Render` — Visualisasi hasil render langsung dari backend (`result.plot()`).
  - `Mask Map` — Peta *mask* kategorikal berlatar hitam dari backend.
  - `Original` — Citra UAV asli tanpa overlay.
- **Penyaringan Real-Time & Ekspor**: Pengaturan *Confidence Threshold* (default `0.25`), filter per kategori sampah, riwayat inspeksi dalam satu sesi, serta ekspor hasil ke **PNG** dan **JSON**.

---

## Kategori Sampah (10 Kelas)

Model `models/best.pt` dilatih untuk mengenali 10 kategori sampah berikut:

1. `Metal barrels`
2. `Plastic packaging`
3. `Pallets`
4. `Vehicles`
5. `Tyres`
6. `Asbestos`
7. `Textile`
8. `Construction and demolition materials`
9. `Scrap`
10. `Mixed items`

---

## Struktur Direktori

```text
wastesegmentation/
├── api/                     # Backend FastAPI & pipeline inferensi
│   ├── main.py              # Entry point API, CORS, static files, & routing endpoint
│   ├── inference.py         # Pemuatan models/best.pt & logika prediksi + mask map
│   └── index.html           # Halaman uji cepat bawaan backend
├── frontend/                # Web Studio (React 18 + Vite + Tailwind CSS v4)
│   ├── src/
│   │   ├── components/      # Header, ImageCanvas, InspectionPanel
│   │   ├── services/        # Klien REST API (segmentationApi.js)
│   │   └── utils/           # Pemetaan warna per kelas (classColors.js)
│   ├── .env.example         # Contoh konfigurasi URL backend
│   └── package.json
├── models/
│   └── best.pt              # Bobot model final terlatih
├── notebooks/               # Notebook training & evaluasi (YOLOv8, YOLOv11, YOLOv26)
│   └── readme.md            # Detail eksperimen 17-Fold & Pooled Evaluation
├── docs/
│   └── api_contract.md      # Catatan kontrak komunikasi frontend <-> backend
├── requirements.txt         # Dependensi Python untuk model & API
├── .gitignore
└── README.md
```

---

## Eksperimen Model (`notebooks/`)

Seluruh proses pelatihan dan evaluasi dilakukan pada dataset **DroneWaste** menggunakan skema **17-Fold Cross-Validation** dengan metode **Pooled Evaluation (`COCOeval`)**:

| Notebook | Model | Keterangan |
| :--- | :--- | :--- |
| `training-yolov8-baseline.ipynb` | YOLOv8n-seg | Pelatihan konfigurasi standar (`640px`, SGD). |
| `Training-YOLOv11-Baseline.ipynb` | YOLOv11n-seg | Pelatihan konfigurasi standar. |
| `training-yolov26-baseline.ipynb` | YOLOv26 (Baseline) | Konfigurasi standar — menjadi **Model Final** di `models/best.pt`. |
| `Training-YOLOv26-Augmented.ipynb` | YOLOv26 (Augmented) | Eksperimen dengan CLAHE, Hard Negative Mining (HNM), dan Dynamic Oversampling. |
| `evaluation-yolov8-yolov11-baseline.ipynb` | YOLOv8 & YOLOv11 | Evaluasi *Pooled Test* untuk kedua model baseline. |
| `evaluation-yolov26-baseline.ipynb` | YOLOv26 Baseline | Evaluasi *Pooled Test* tanpa CLAHE. |
| `evaluation-yolov26-augmented.ipynb` | YOLOv26 Augmented | Evaluasi *Pooled Test* dengan CLAHE pada data uji. |

Detail lengkap mekanisme *auto-resume* (`state.json`) dan preprocessing dapat dilihat di [notebooks/readme.md](notebooks/readme.md).

---

## Cara Menjalankan Model & API (Backend)

### Prasyarat
- **Python 3.10+**
- File bobot model tersedia di `models/best.pt`

### 1. Buat Virtual Environment (Direkomendasikan)
Menggunakan `.venv` mencegah bentrokan dependensi (seperti `numpy` atau `torch`) dengan instalasi Python/Anaconda global. Jalankan di folder utama `wastesegmentation`:

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```
*(Jika PowerShell menolak aktivasi script karena Execution Policy, Anda tetap bisa menjalankan perintah berikutnya menggunakan `.\.venv\Scripts\python -m ...` tanpa aktivasi).*

**macOS / Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 2. Install Dependensi Python
```powershell
pip install -r requirements.txt
```

### 3. Jalankan Server FastAPI & Muat Model
Pastikan Anda berada di folder utama `wastesegmentation` (bukan di dalam `api/`), lalu jalankan:

```powershell
uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload
```
*(Jika perintah `uvicorn` tidak dikenali, gunakan `python -m uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload`).*

Jika berhasil, terminal akan menampilkan:
- `Loading YOLOv11 Segmentation model from: .../models/best.pt`
- `Model loaded successfully with classes: ...`
- `Uvicorn running on http://0.0.0.0:8000`

### 4. Verifikasi API
- **Swagger UI (Dokumentasi Interaktif):** `http://localhost:8000/docs`
- **Health Check:** `http://localhost:8000/health`
- **Daftar Kelas:** `http://localhost:8000/classes`

---

## Cara Menjalankan Frontend (Web Studio)

Buka **terminal baru** (biarkan server API tetap berjalan di terminal pertama), lalu masuk ke folder `frontend/`:

```powershell
cd frontend
npm install
npm run dev
```

Buka **`http://localhost:5173`** di browser. Jika backend sudah aktif di port `8000`, indikator di pojok kanan atas akan otomatis berubah menjadi **`best.pt Ready`**.

### Mengatur Alamat Backend (Opsional)
Secara default, frontend menghubungi `http://localhost:8000`. Jika server API berjalan di komputer lain (misal via IP lokal atau `ngrok`), salin `frontend/.env.example` menjadi `frontend/.env` lalu ubah nilainya:

```env
VITE_API_BASE_URL=http://localhost:8000
```

---

## Referensi Endpoint API

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/health` | Memeriksa status server dan kesiapan `best.pt`. |
| `GET` | `/classes` | Mengembalikan seluruh nama kelas yang dikenali model. |
| `POST` | `/predict?conf=0.25` | Menerima file gambar (`multipart/form-data`, field `file`) dan menjalankan inferensi (`imgsz=640`). |

### Contoh Respons `POST /predict`
```json
{
  "status": "success",
  "image_size": { "width": 1920, "height": 1080 },
  "total_detected": 2,
  "class_summary": {
    "Plastic packaging": 1,
    "Metal barrels": 1
  },
  "detected_items": [
    {
      "id": 1,
      "class_id": 1,
      "class_name": "Plastic packaging",
      "confidence": 0.9124,
      "box": { "xmin": 120.5, "ymin": 340.2, "xmax": 260.0, "ymax": 480.8 },
      "polygon_mask": [[125.0, 345.0], [250.0, 345.0], [255.0, 475.0]]
    }
  ],
  "images": {
    "original_image_url": "http://localhost:8000/static/outputs/original_xxx.jpg",
    "segmented_image_url": "http://localhost:8000/static/outputs/segmented_xxx.jpg",
    "mask_map_url": "http://localhost:8000/static/outputs/mask_xxx.png"
  }
}
```
