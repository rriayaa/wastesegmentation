# UAV Waste Instance Segmentation (YOLOv11-seg)

Project Tugas 2 Deep Learning (Teknologi Informasi, Universitas Udayana): **Pengembangan Model Deep Learning dan Implementasi API & Web Studio** untuk *instance segmentation* sampah dari foto UAV (*drone*) menggunakan `models/best.pt`.

## Pembagian Tugas & Struktur Folder
```text
wastesegmentation/
├── api/                 # Backend FastAPI + YOLOv11-seg (anggita)
├── frontend/            # Web Studio React + Vite + Tailwind (ria)
├── models/              # Model weights (best.pt)
├── docs/                # Dokumentasi & kontrak API
├── requirements.txt     # Dependensi Python backend
├── .gitignore
└── README.md
```

## Daftar Kelas Sampah (10 Kategori)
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

## Cara Menjalankan Project

### 1. Backend (`api/`)
Pastikan Python 3.10+ sudah terpasang:
```bash
pip install -r requirements.txt
uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload
```
- Swagger UI: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev
```
Buka `http://localhost:5173` di browser.
