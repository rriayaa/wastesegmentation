# Waste Segmentation API - YOLOv11-seg

Proyek Tugas 2 Deep Learning (Teknologi Informasi, Universitas Udayana): **Pengembangan Model Deep Learning dan Implementasi API** untuk Segmentasi Sampah (Waste Segmentation).

---

## 📋 Daftar Kelas Sampah
Model mengenali 10 kategori sampah berikut:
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

## 🚀 Cara Menjalankan API

### 1. Instalasi Dependensi
Pastikan Python 3.10+ sudah terpasang. Jalankan perintah:
```bash
pip install -r requirements.txt
```

### 2. Jalankan Server FastAPI
Jalankan uvicorn melalui terminal:
```bash
uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload
```
Atau:
```bash
python api/main.py
```

### 3. Menguji API
* **Interactive Swagger UI (Browser)**: Buka [http://localhost:8000/docs](http://localhost:8000/docs)
  * Klik endpoint `/predict` $\rightarrow$ `Try it out` $\rightarrow$ Pilih foto $\rightarrow$ Klik `Execute`.
* **Health Check**: [http://localhost:8000/health](http://localhost:8000/health)
* **Daftar Kelas**: [http://localhost:8000/classes](http://localhost:8000/classes)
* **Pengujian via Postman**:
  * Method: `POST`
  * URL: `http://localhost:8000/predict`
  * Body: `form-data`
    * Key: `file` (tipe `File`)
    * Value: [Pilih file gambar Anda]

---

## 📦 Struktur Output JSON `/predict`
API mengembalikan JSON terstruktur:
* `total_detected`: Jumlah objek terdeteksi.
* `class_summary`: Rekapitulasi jumlah sampah per kategori (misal: `{"Tyres": 2, "Plastic packaging": 1}`).
* `detected_items`: Daftar detail setiap objek (label kelas, confidence score, bounding box, dan polygon mask coordinates).
* `images`:
  * `original_image`: Gambar sebelum segmentasi (Base64 data URI).
  * `segmented_image`: Gambar sesudah segmentasi dengan overlay mask & label (Base64 data URI).
  * `mask_map`: Visualisasi mask map segmentasi murni (Base64 data URI).
