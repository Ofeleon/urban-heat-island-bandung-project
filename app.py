import streamlit as st
import pandas as pd

st.set_page_config(page_title="Peta Zona UHI Kota Bandung", layout="wide")
st.title("Pemetaan Zona Kerentanan Urban Heat Island (UHI) Kota Bandung")
st.caption("Berbasis Citra Landsat 8/9 (2023–2025) & K-Means Clustering (k = 4)")

@st.cache_data
def load_data():
    return pd.read_csv("bandung_uhi_clustered.csv")

df = load_data()

# Sidebar filter & catatan etika (Bab VII & VIII)
st.sidebar.header("Filter Zona Kerentanan")
pilihan_zona = st.sidebar.multiselect(
    "Pilih Zona UHI:",
    options=["Rendah", "Sedang", "Tinggi", "Sangat Tinggi"],
    default=["Rendah", "Sedang", "Tinggi", "Sangat Tinggi"]
)

st.sidebar.markdown("---")
st.sidebar.warning(
    "**Catatan Keterbatasan & Etika (Bab VII–VIII):**\n"
    "- Data mengukur **suhu permukaan siang hari (LST)**, bukan suhu udara.\n"
    "- Resolusi 30 m bersifat indikatif untuk mendukung prioritas intervensi RTH, **bukan** penilaian harga lahan/properti.\n"
    "- Wajib disertai verifikasi lapangan (*human-in-the-loop*)."
)

df_filtered = df[df["zona_uhi"].isin(pilihan_zona)]

# Ringkasan Metrik
col1, col2, col3, col4 = st.columns(4)
col1.metric("Total Piksel Terpilih", f"{len(df_filtered):,}")
col2.metric("Rata-rata LST", f"{df_filtered['LST'].mean():.2f} °C")
col3.metric("Rata-rata NDVI", f"{df_filtered['NDVI'].mean():.3f}")
col4.metric("Rata-rata NDBI", f"{df_filtered['NDBI'].mean():.3f}")

# Tabel Profil Centroid
st.subheader("Profil Karakteristik Tiap Zona UHI")
profil = df.groupby(["cluster", "zona_uhi"]).agg(
    Jumlah_Piksel=("LST", "count"),
    Rata2_LST_C=("LST", "mean"),
    Rata2_NDVI=("NDVI", "mean"),
    Rata2_NDBI=("NDBI", "mean"),
    Rata2_MNDWI=("MNDWI", "mean")
).reset_index()
profil["Persentase_Luas (%)"] = (profil["Jumlah_Piksel"] / len(df) * 100).round(2)
st.dataframe(profil.round(4), use_container_width=True)

# Peta Spasial Interaktif
st.subheader("Sebaran Spasial Zona Kerentanan UHI (Sampel 25.000 Titik)")
color_map = {
    "Rendah": "#2b83ba",
    "Sedang": "#abdda4",
    "Tinggi": "#fdae61",
    "Sangat Tinggi": "#d7191c"
}
sample_map = df_filtered.sample(min(25000, len(df_filtered)), random_state=42).copy()
sample_map["color"] = sample_map["zona_uhi"].map(color_map)
st.map(sample_map, latitude="latitude", longitude="longitude", color="color", size=15)

# Tombol Unduh Hasil
csv_out = df_filtered.to_csv(index=False).encode("utf-8")
st.download_button(
    "Unduh Dataset Hasil Klaster (CSV)",
    data=csv_out,
    file_name="hasil_zonasi_uhi_bandung.csv",
    mime="text/csv"
)