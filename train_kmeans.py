import pandas as pd
import numpy as np
from sklearn.cluster import KMeans

# 1. Baca dataset asli dari GEE
df = pd.read_csv('bandung_uhi_pixels_2023_2025.csv')
X = df[['LST_z', 'NDVI_z', 'NDBI_z', 'MNDWI_z']].values

# 2. Latih K-Means (k=4, k-means++, n_init=10) sesuai Bab 6.2 & 6.3
kmeans = KMeans(n_clusters=4, init='k-means++', n_init=10, random_state=42)
raw_labels = kmeans.fit_predict(X)

# 3. Urutkan label klaster berdasarkan rata-rata LST terendah -> tertinggi
df['raw_cluster'] = raw_labels
order = df.groupby('raw_cluster')['LST'].mean().sort_values().index.tolist()
label_map = {old_id: new_id for new_id, old_id in enumerate(order)}
zona_names = {0: 'Rendah', 1: 'Sedang', 2: 'Tinggi', 3: 'Sangat Tinggi'}

df['cluster'] = df['raw_cluster'].map(label_map)
df['zona_uhi'] = df['cluster'].map(zona_names)
df.drop(columns=['raw_cluster'], inplace=True)

# 4. Simpan hasil untuk aplikasi MVP
df.to_csv('bandung_uhi_clustered.csv', index=False)
print("Selesai! File bandung_uhi_clustered.csv berhasil dibuat.")
print(df.groupby(['cluster', 'zona_uhi'])[['LST', 'NDVI', 'NDBI', 'MNDWI']].mean().round(4))