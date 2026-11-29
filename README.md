# UAV Waste Instance Segmentation

Project untuk mendeteksi dan melakukan *instance segmentation* sampah dari foto UAV (*drone*) menggunakan model yang sudah di-*training* (`best.pt`).

## Pembagian Tugas
- **Frontend (`frontend/`)**: Upload foto UAV, menampilkan hasil segmentasi (mask/bounding box), ringkasan jumlah & jenis sampah, dan antarmuka pengguna.
- **Backend (`backend/`)**: API server (misal FastAPI / Flask) yang memuat model `models/best.pt` untuk inferensi gambar UAV.

## Struktur Folder
```text
wastesegmentation/
├── backend/             # Backend server (teman)
├── frontend/            # Aplikasi frontend (kamu)
├── models/              # Tempat menyimpan model best.pt
├── docs/                # Dokumentasi & kontrak API (frontend <-> backend)
├── .gitignore           # Daftar file/folder yang tidak di-upload ke GitHub
└── README.md            # Panduan utama project
```

## Cara Mulai Kolaborasi
1. **Frontend**: Masuk ke folder `frontend/` dan inisialisasi framework pilihanmu (misal Vite/React, Next.js, atau HTML/JS).
2. **Backend**: Masuk ke folder `backend/` dan buat endpoint sesuai kesepakatan di [docs/api_contract.md](docs/api_contract.md).
3. **Model (`best.pt`)**: Letakkan file `best.pt` di dalam folder `models/`.
   > **Catatan ukuran file**: GitHub membatasi ukuran file maksimal **100 MB** per file (dan menyarankan < 50 MB). Jika `best.pt` berukuran lebih dari 100 MB, aktifkan baris `*.pt` di `.gitignore` dan bagikan `best.pt` lewat Google Drive / Git LFS.

