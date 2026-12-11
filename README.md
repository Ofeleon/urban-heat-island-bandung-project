# 🌡️ Urban Heat Island (UHI) Vulnerability Zone Mapping for Bandung City

An **Artificial Intelligence (Assessment of Learning)** project that maps *Urban Heat Island* vulnerability zones in Bandung City using **K-Means Clustering** on **Landsat 8/9 imagery (2023–2025)**. The results are presented in an interactive **Streamlit** dashboard (MVP).

> **Course:** Artificial Intelligence (COMP6468031) — Bina Nusantara University, Bandung Campus

---

## 📌 Background

An Urban Heat Island (UHI) is a phenomenon in which urban areas are warmer than their surroundings due to reduced vegetation and increased built-up surfaces. This project groups satellite image pixels of Bandung City into four UHI vulnerability zones to support the **prioritization of Green Open Space (RTH) interventions**.

## 🧠 Methodology

1. **Data collection** — Landsat 8/9 Collection 2 Level-2 imagery from the dry season (June–September) of 2023–2025 is processed in Google Earth Engine (GEE) into pixel-level data (30 m resolution). See the *Data Acquisition from GEE* section below.
2. **Features** — Four standardized features (z-score):

   | Feature | Description |
   |---------|-------------|
   | `LST` | Land Surface Temperature (°C) |
   | `NDVI` | Vegetation index |
   | `NDBI` | Built-up index |
   | `MNDWI` | Water index (Modified NDWI) |

3. **Clustering** — K-Means with `k = 4`, `init='k-means++'`, `n_init=10`, `random_state=42`.
4. **Zone labeling** — Clusters are sorted by mean LST from lowest to highest and named: **Rendah (Low) → Sedang (Medium) → Tinggi (High) → Sangat Tinggi (Very High)**.
5. **Visualization** — A Streamlit dashboard with zone filtering, summary metrics, per-zone profiles, a spatial map, and result download.

## 📊 Clustering Results

| Cluster | UHI Zone | Pixels | Area (%) | Mean LST (°C) | Mean NDVI | Mean NDBI | Mean MNDWI |
|:-------:|----------|-------:|---------:|--------------:|----------:|----------:|-----------:|
| 0 | Rendah (Low) | 21,674 | 11.46 | 32.04 | 0.678 | -0.257 | -0.462 |
| 1 | Sedang (Medium) | 43,183 | 22.83 | 36.62 | 0.467 | -0.103 | -0.397 |
| 2 | Tinggi (High) | 41,104 | 21.73 | 38.09 | 0.249 | -0.003 | -0.292 |
| 3 | Sangat Tinggi (Very High) | 83,221 | 43.99 | 38.90 | 0.212 | 0.119 | -0.398 |

Total: **189,182 pixels**. Observed pattern: the higher the UHI zone, the lower the NDVI (vegetation) and the higher the NDBI (built-up area).

## 📁 Repository Structure

```
.
├── gee_export_uhi_bandung.js         # Google Earth Engine script (data acquisition & export)
├── app.py                            # Streamlit dashboard (MVP)
├── train_kmeans.py                   # K-Means training & zone labeling
├── bandung_uhi_pixels_2023_2025.csv  # Raw pixel data exported from GEE (training input)
├── bandung_uhi_clustered.csv         # Clustered dataset (dashboard input)
├── requirements.txt                  # Python dependencies
└── README.md
```

The raw dataset contains **189,182 pixels** with the columns `longitude`, `latitude`, `LST`, `NDVI`, `NDBI`, `MNDWI`, and their standardized versions (`LST_z`, `NDVI_z`, `NDBI_z`, `MNDWI_z`). The clustered dataset adds the columns `cluster` and `zona_uhi`.

## 🛰️ Data Acquisition from GEE

Pixel data is obtained with the script [`gee_export_uhi_bandung.js`](gee_export_uhi_bandung.js) in the [Google Earth Engine Code Editor](https://code.earthengine.google.com/).

**Script processing pipeline:**

1. **Study area** — Bandung City boundary from the `FAO/GAUL_SIMPLIFIED_500m/2015/level2` dataset (`ADM2_NAME = 'Kota Bandung'`).
2. **Image collection** — Merged `LANDSAT/LC08/C02/T1_L2` (Landsat 8) and `LANDSAT/LC09/C02/T1_L2` (Landsat 9), June–September of 2023–2025, with `CLOUD_COVER < 30`.
3. **Cloud masking** — `QA_PIXEL` band (dilated cloud, cirrus, cloud, cloud shadow, snow).
4. **Scaling** — Surface reflectance (`× 0.0000275 − 0.2`) and surface temperature `ST_B10` (`× 0.00341802 + 149.0`, converted to °C).
5. **Spectral indices:**

   | Index | Formula (Landsat 8/9 SR bands) |
   |-------|--------------------------------|
   | NDVI | `(B5 − B4) / (B5 + B4)` |
   | NDBI | `(B6 − B5) / (B6 + B5)` |
   | MNDWI | `(B3 − B6) / (B3 + B6)` |

6. **Median composite** clipped to the Bandung City boundary.
7. **Outlier clipping** at the 1st–99th percentiles for each feature.
8. **Z-score standardization** (`*_z`) as K-Means input.
9. **30 m pixel extraction** with coordinates (`longitude`, `latitude`) and CSV export to Google Drive (folder `UHI_Bandung`) with the 10 columns listed above.

**How to run:**

1. Open the Google Earth Engine Code Editor, paste the contents of `gee_export_uhi_bandung.js`, and click **Run**.
2. Open the **Tasks** tab, run the `Ekspor_Dataset_UHI_Bandung` task, and wait for it to finish.
3. Download the CSV from Google Drive (`UHI_Bandung/bandung_uhi_pixels_2023_2025.csv`) and place it in the same folder as `train_kmeans.py`. The file name and columns (`longitude`, `latitude`, `LST`, `NDVI`, `NDBI`, `MNDWI`, `LST_z`, `NDVI_z`, `NDBI_z`, `MNDWI_z`) already match what `train_kmeans.py` expects, so no manual adjustment is needed.

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/<username>/<repo-name>.git
cd <repo-name>
```

### 2. Create a virtual environment (optional, recommended)

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the dashboard

```bash
streamlit run app.py
```

The dashboard will open at `http://localhost:8501`.

### (Optional) Retrain the model

```bash
python train_kmeans.py
```

The script reads `bandung_uhi_pixels_2023_2025.csv` and regenerates `bandung_uhi_clustered.csv`. Because `random_state=42` is set, the results are reproducible.

## 🖥️ Dashboard Features

- **Zone filter** — select one or more UHI zones from the sidebar.
- **Summary metrics** — total pixels and mean LST, NDVI, and NDBI for the selected zones.
- **Zone profile** — table of mean LST, NDVI, NDBI, MNDWI, and area percentage for each zone.
- **Interactive map** — spatial distribution of zones (sample of up to 25,000 points) with color coding:
  🔵 Rendah (Low) · 🟢 Sedang (Medium) · 🟠 Tinggi (High) · 🔴 Sangat Tinggi (Very High)
- **Download results** — export the filtered data as CSV.

> The dashboard interface is in Indonesian.

## ⚠️ Limitations & Ethics

- The data measures **daytime land surface temperature (LST)**, not air temperature.
- The 30 m resolution is **indicative**, intended to support the prioritization of RTH interventions, and is **not** meant for land or property valuation.
- Results must be accompanied by **field verification** (*human-in-the-loop*).

## 🛠️ Tech Stack

- Python 3.9+
- pandas, NumPy
- scikit-learn (K-Means)
- Streamlit
- Google Earth Engine (JavaScript API) & Landsat 8/9 Collection 2 Level-2 (data processing)

## 👥 Team

| Name | Student ID (NIM) |
|------|------------------|
| Muhammad Rizki Firdaus Ansory | 2902681954 |
| Ofeleon Moreno | 2902568382 |
| Muhammad Rafi Pratama | 2902722405 |

**Class:** LB75 · **Lecturer:** Dr. Ir. Selvi Lukman, S.T., M.T., IPM, ASEAN Eng

## 📄 License

This project was created for academic purposes.
