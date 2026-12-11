# 🌡️ Pemetaan Zona Kerentanan Urban Heat Island (UHI) Kota Bandung

Proyek **Artificial Intelligence (Assessment of Learning)** yang memetakan zona kerentanan *Urban Heat Island* di Kota Bandung menggunakan **K-Means Clustering** pada citra **Landsat 8/9 (2023–2025)**. Hasilnya ditampilkan dalam dashboard interaktif berbasis **Streamlit** (MVP).

> **Mata kuliah:** Artificial Intelligence (COMP6468031) — Bina Nusantara University, Kampus Bandung

---

## 📌 Latar Belakang

Urban Heat Island (UHI) adalah fenomena ketika kawasan perkotaan memiliki suhu lebih tinggi dibanding area sekitarnya akibat berkurangnya vegetasi dan meningkatnya permukaan terbangun. Proyek ini mengelompokkan piksel citra satelit Kota Bandung ke dalam empat zona kerentanan UHI untuk mendukung **prioritas intervensi Ruang Terbuka Hijau (RTH)**.

## 🧠 Metodologi

1. **Pengumpulan data** — Citra Landsat 8/9 Collection 2 Level-2 musim kemarau (Juni–September) 2023–2025 diolah di Google Earth Engine (GEE) menjadi data tingkat piksel (resolusi 30 m). Detail ada di bagian *Pengambilan Data dari GEE* di bawah.
2. **Fitur** — Empat fitur yang distandarisasi (z-score):

   | Fitur | Keterangan |
   |-------|------------|
   | `LST` | *Land Surface Temperature* (suhu permukaan, °C) |
   | `NDVI` | Indeks vegetasi |
   | `NDBI` | Indeks area terbangun |
   | `MNDWI` | Indeks air (*Modified NDWI*) |

3. **Clustering** — K-Means dengan `k = 4`, `init='k-means++'`, `n_init=10`, `random_state=42`.
4. **Pelabelan zona** — Klaster diurutkan berdasarkan rata-rata LST dari terendah ke tertinggi, lalu diberi nama: **Rendah → Sedang → Tinggi → Sangat Tinggi**.
5. **Visualisasi** — Dashboard Streamlit dengan filter zona, ringkasan metrik, profil tiap zona, peta sebaran, dan unduhan hasil.

## 📊 Hasil Klaster

| Klaster | Zona UHI | Jumlah Piksel | Luas (%) | Rata² LST (°C) | Rata² NDVI | Rata² NDBI | Rata² MNDWI |
|:-------:|----------|--------------:|---------:|---------------:|-----------:|-----------:|------------:|
| 0 | Rendah | 21.674 | 11,46 | 32,04 | 0,678 | -0,257 | -0,462 |
| 1 | Sedang | 43.183 | 22,83 | 36,62 | 0,467 | -0,103 | -0,397 |
| 2 | Tinggi | 41.104 | 21,73 | 38,09 | 0,249 | -0,003 | -0,292 |
| 3 | Sangat Tinggi | 83.221 | 43,99 | 38,90 | 0,212 | 0,119 | -0,398 |

Total **189.182 piksel**. Pola yang terlihat: semakin tinggi zona UHI, semakin rendah NDVI (vegetasi) dan semakin tinggi NDBI (area terbangun).

## 📁 Struktur Repositori

```
.
├── gee_export_uhi_bandung.js       # Skrip Google Earth Engine (pengambilan & ekspor data)
├── app.py                          # Dashboard Streamlit (MVP)
├── train_kmeans.py                 # Pelatihan K-Means & pelabelan zona
├── bandung_uhi_pixels_2023_2025.csv  # Data mentah piksel hasil ekspor GEE (input training)
├── bandung_uhi_clustered.csv       # Dataset hasil klaster (input dashboard)
├── requirements.txt                # Dependensi Python
└── README.md
```

Dataset mentah berisi **189.182 piksel** dengan kolom `longitude`, `latitude`, `LST`, `NDVI`, `NDBI`, `MNDWI`, dan versi standarisasinya (`LST_z`, `NDVI_z`, `NDBI_z`, `MNDWI_z`). Dataset hasil klaster menambahkan kolom `cluster` dan `zona_uhi`.

## 🛰️ Pengambilan Data dari GEE

Data piksel diambil menggunakan skrip [`gee_export_uhi_bandung.js`](gee_export_uhi_bandung.js) di [Google Earth Engine Code Editor](https://code.earthengine.google.com/).

**Alur pemrosesan skrip:**

1. **Area studi** — Batas Kota Bandung dari dataset `FAO/GAUL_SIMPLIFIED_500m/2015/level2` (`ADM2_NAME = 'Kota Bandung'`).
2. **Koleksi citra** — Gabungan `LANDSAT/LC08/C02/T1_L2` (Landsat 8) dan `LANDSAT/LC09/C02/T1_L2` (Landsat 9), bulan Juni–September periode 2023–2025, dengan `CLOUD_COVER < 30`.
3. **Masking awan** — Band `QA_PIXEL` (dilated cloud, cirrus, cloud, cloud shadow, snow).
4. **Penskalaan** — Reflektansi permukaan (`× 0.0000275 − 0.2`) dan suhu permukaan `ST_B10` (`× 0.00341802 + 149.0`, dikonversi ke °C).
5. **Indeks spektral:**

   | Indeks | Rumus (band Landsat 8/9 SR) |
   |--------|-----------------------------|
   | NDVI | `(B5 − B4) / (B5 + B4)` |
   | NDBI | `(B6 − B5) / (B6 + B5)` |
   | MNDWI | `(B3 − B6) / (B3 + B6)` |

6. **Komposit median** dan pemotongan ke batas Kota Bandung.
7. **Pemangkasan pencilan** pada persentil 1–99 untuk tiap fitur.
8. **Standardisasi z-score** (`*_z`) untuk masukan K-Means.
9. **Ekstraksi piksel 30 m** beserta koordinat (`longitude`, `latitude`) dan ekspor CSV ke Google Drive (folder `UHI_Bandung`) dengan 10 kolom di atas.

**Cara menjalankan:**

1. Buka Google Earth Engine Code Editor, tempel isi `gee_export_uhi_bandung.js`, lalu klik **Run**.
2. Buka tab **Tasks**, jalankan task `Ekspor_Dataset_UHI_Bandung`, dan tunggu hingga selesai.
3. Unduh CSV dari Google Drive (`UHI_Bandung/bandung_uhi_pixels_2023_2025.csv`) dan letakkan di folder yang sama dengan `train_kmeans.py`. Nama file dan kolom (`longitude`, `latitude`, `LST`, `NDVI`, `NDBI`, `MNDWI`, `LST_z`, `NDVI_z`, `NDBI_z`, `MNDWI_z`) sudah sesuai dengan masukan `train_kmeans.py`, sehingga tidak perlu penyesuaian manual.

## 🚀 Cara Menjalankan

### 1. Clone repositori

```bash
git clone https://github.com/<username>/<nama-repo>.git
cd <nama-repo>
```

### 2. Buat virtual environment (opsional, disarankan)

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
```

### 3. Instal dependensi

```bash
pip install -r requirements.txt
```

### 4. Jalankan dashboard

```bash
streamlit run app.py
```

Dashboard akan terbuka di `http://localhost:8501`.

### (Opsional) Melatih ulang model

```bash
python train_kmeans.py
```

Skrip membaca `bandung_uhi_pixels_2023_2025.csv` dan menghasilkan ulang `bandung_uhi_clustered.csv`. Karena `random_state=42`, hasilnya dapat direproduksi.

## 🖥️ Fitur Dashboard

- **Filter zona** — pilih satu atau lebih zona UHI melalui sidebar.
- **Ringkasan metrik** — total piksel, rata-rata LST, NDVI, dan NDBI untuk zona terpilih.
- **Profil karakteristik zona** — tabel rata-rata LST, NDVI, NDBI, MNDWI, dan persentase luas tiap zona.
- **Peta interaktif** — sebaran spasial zona (sampel hingga 25.000 titik) dengan kode warna:
  🔵 Rendah · 🟢 Sedang · 🟠 Tinggi · 🔴 Sangat Tinggi
- **Unduh hasil** — ekspor data hasil filter ke CSV.

## ⚠️ Keterbatasan & Etika

- Data mengukur **suhu permukaan siang hari (LST)**, bukan suhu udara.
- Resolusi 30 m bersifat **indikatif** untuk mendukung prioritas intervensi RTH, **bukan** untuk penilaian harga lahan/properti.
- Hasil wajib disertai **verifikasi lapangan** (*human-in-the-loop*).

## 🛠️ Teknologi

- Python 3.9+
- pandas, NumPy
- scikit-learn (K-Means)
- Streamlit
- Google Earth Engine (JavaScript API) & Landsat 8/9 Collection 2 Level-2 (pengolahan data)

## 👥 Tim

| Nama | NIM |
|------|-----|
| Muhammad Rizki Firdaus Ansory | 2902681954 |
| Ofeleon Moreno | 2902568382 |
| Muhammad Rafi Pratama | 2902722405 |

**Kelas:** LB75 · **Dosen:** Dr. Ir. Selvi Lukman, S.T., M.T., IPM, ASEAN Eng

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik.
