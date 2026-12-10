# 🌡️ Pemetaan Zona Kerentanan Urban Heat Island (UHI) Kota Bandung

Proyek **Artificial Intelligence (Assessment of Learning)** yang memetakan zona kerentanan *Urban Heat Island* di Kota Bandung menggunakan **K-Means Clustering** pada citra **Landsat 8/9 (2023–2025)**. Hasilnya ditampilkan dalam dashboard interaktif berbasis **Streamlit** (MVP).

> **Mata kuliah:** Artificial Intelligence (COMP6468031) — Bina Nusantara University, Kampus Bandung

---

## 📌 Latar Belakang

Urban Heat Island (UHI) adalah fenomena ketika kawasan perkotaan memiliki suhu lebih tinggi dibanding area sekitarnya akibat berkurangnya vegetasi dan meningkatnya permukaan terbangun. Proyek ini mengelompokkan piksel citra satelit Kota Bandung ke dalam empat zona kerentanan UHI untuk mendukung **prioritas intervensi Ruang Terbuka Hijau (RTH)**.

## 🧠 Metodologi

1. **Pengumpulan data** — Citra Landsat 8/9 periode 2023–2025 diolah di Google Earth Engine (GEE) menjadi data tingkat piksel (resolusi 30 m).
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
├── app.py                      # Dashboard Streamlit (MVP)
├── train_kmeans.py             # Pelatihan K-Means & pelabelan zona
├── bandung_uhi_clustered.csv   # Dataset hasil klaster (input dashboard)
├── requirements.txt            # Dependensi Python
└── README.md
```

> `train_kmeans.py` membaca `bandung_uhi_pixels_2023_2025.csv` (data mentah hasil ekspor GEE). File ini tidak disertakan di repositori; jika ingin melatih ulang, sediakan file tersebut di folder yang sama.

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

Skrip ini menghasilkan ulang `bandung_uhi_clustered.csv`.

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

- Python 3
- pandas, NumPy
- scikit-learn (K-Means)
- Streamlit
- Google Earth Engine & Landsat 8/9 (pengolahan data)

## 👥 Tim

| Nama | NIM |
|------|-----|
| _Muhammad Rizki Firdaus Ansory_ | _2902681954_ |
| _Ofeleon Moreno_ | _2902568382_ |
| _Muhammad Rafi Pratama_ | _2902722405_ |

**Kelas:** LB75 · **Dosen:** _Dr. Ir. SELVI LUKMAN, S.T., M.T., IPM, ASEAN Eng_

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik.
