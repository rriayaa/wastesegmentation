# Frontend (`frontend/`)

Antarmuka web untuk upload foto UAV dan visualisasi hasil *instance segmentation* sampah.

## Menjalankan di Lokal
```powershell
cd frontend
npm install
npm run dev
```
Aplikasi akan berjalan di `http://localhost:5173`.

## Konfigurasi Backend
Secara default, frontend terhubung ke `http://localhost:8000` (sesuai [docs/api_contract.md](../docs/api_contract.md)).
Jika alamat backend berbeda, salin `.env.example` menjadi `.env` lalu ubah `VITE_API_BASE_URL`.

> **Mode Demo Otomatis**: Jika server backend belum dijalankan, tampilan tetap bisa diuji menggunakan mode simulasi bawaan setelah meng-upload foto UAV.
