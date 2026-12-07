# Experimental Notebooks - UAV Waste Segmentation

Folder ini berisi kumpulan Jupyter Notebook (`.ipynb`) yang digunakan untuk seluruh eksperimen *Instance Segmentation* pada dataset DroneWaste. Notebook-novel ini mencakup proses pelatihan (training) dan evaluasi (evaluation) dari empat konfigurasi model yang berbeda.

## Daftar File dan Eksperimen

Berikut adalah pemetaan file notebook berdasarkan eksperimennya:

| Nama File | Model | Deskripsi Eksperimen |
| :--- | :--- | :--- |
| `01a_Training_YOLOv8_Baseline.ipynb` | YOLOv8n-seg | Pelatihan model dengan konfigurasi standar (640px, SGD). |
| `01b_Training_YOLOv11_Baseline.ipynb` | YOLOv11n-seg | Pelatihan model dengan konfigurasi standar. |
| `01c_Training_YOLOv26_Baseline.ipynb` | YOLOv26 (Baseline) | Pelatihan model konfigurasi standar. Model ini menjadi **Model Final** yang di-deploy ke API. |
| `01d_Training_YOLOv26_Augmented.ipynb` | YOLOv26 (Augmented) | Pelatihan eksploratif menggunakan CLAHE, Hard Negative Mining (HNM), dan Dynamic Oversampling. |
| `02a_Evaluation_YOLOv8_YOLOv11.ipynb` | YOLOv8 & YOLOv11 | Evaluasi *Pooled Test* (17-Fold) untuk kedua model baseline. |
| `02b_Evaluation_YOLOv26_Baseline.ipynb` | YOLOv26 Baseline | Evaluasi *Pooled Test* untuk model baseline (tanpa CLAHE). |
| `02c_Evaluation_YOLOv26_Augmented.ipynb` | YOLOv26 Augmented | Evaluasi *Pooled Test* dengan menerapkan CLAHE pada data uji (konsisten dengan saat training). |

## Catatan Penting Mengenai Eksekusi

1. **Auto-Resume Training (Kaggle Session Limit)**
   Proses pelatihan 17-Fold memakan waktu lebih dari 30 jam. Karena platform Kaggle membatasi sesi maksimal 12 jam, pelatihan dihentikan paksa dan dilanjutkan di sesi baru. Sistem di dalam notebook training dilengkapi dengan mekanisme `state.json`. Jika sesi terputus, cukup jalankan ulang notebook, dan sistem akan otomatis melewati fold yang sudah selesai dan melanjutkan fold berikutnya tanpa mengubah kode.

2. **Konsistensi Preprocessing (CLAHE)**
   Pada eksperimen `Augmented`, preprocessing *Contrast Limited Adaptive Histogram Equalization* (CLAHE) diterapkan pada data training. Oleh karena itu, pada notebook evaluasinya (`02c`), fungsi CLAHE juga **wajib** diterapkan pada data uji sebelum masuk ke model untuk mencegah *Domain Mismatch*.

3. **Evaluasi Terpusat (Pooled Evaluation)**
   Hasil evaluasi tidak dihitung per-fold, melainkan menggunakan metode *Pooled Evaluation* (menggabungkan seluruh hasil prediksi dari 17 fold, lalu dievaluasi sekali menggunakan `COCOeval`).