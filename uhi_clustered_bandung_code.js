// 1. Batas administrasi Kota Bandung dari dataset bawaan GEE (Bab 5.1)
var gaul = ee.FeatureCollection('FAO/GAUL_SIMPLIFIED_500m/2015/level2');
var bandung = gaul.filter(ee.Filter.eq('ADM2_NAME', 'Kota Bandung'));
Map.centerObject(bandung, 12);

// 2. Fungsi masking awan QA_PIXEL, penskalaan, dan perhitungan 4 fitur (Tabel 3 & Bab 5.3)
function prepLandsat(img) {
  var qa = img.select('QA_PIXEL');
  var mask = qa.bitwiseAnd(1 << 1).eq(0)   // Dilated Cloud
    .and(qa.bitwiseAnd(1 << 2).eq(0))       // Cirrus
    .and(qa.bitwiseAnd(1 << 3).eq(0))       // Cloud
    .and(qa.bitwiseAnd(1 << 4).eq(0))       // Cloud Shadow
    .and(qa.bitwiseAnd(1 << 5).eq(0));      // Snow

  // Penskalaan reflektansi permukaan (faktor 0.0000275, offset -0.2)
  var optical = img.select(['SR_B3', 'SR_B4', 'SR_B5', 'SR_B6'])
    .multiply(0.0000275).add(-0.2);

  // Penskalaan suhu permukaan ST_B10 ke derajat Celsius
  var lst = img.select('ST_B10')
    .multiply(0.00341802).add(149.0).subtract(273.15)
    .rename('LST');

  // Hitung indeks spektral NDVI, NDBI, dan MNDWI
  var ndvi = optical.normalizedDifference(['SR_B5', 'SR_B4']).rename('NDVI');
  var ndbi = optical.normalizedDifference(['SR_B6', 'SR_B5']).rename('NDBI');
  var mndwi = optical.normalizedDifference(['SR_B3', 'SR_B6']).rename('MNDWI');

  return img.addBands([lst, ndvi, ndbi, mndwi], null, true)
    .select(['LST', 'NDVI', 'NDBI', 'MNDWI'])
    .updateMask(mask);
}

// 3. Gabungkan Landsat 8 & 9 musim kemarau Juni-September 2023-2025 (Bab 5.1)
var l8 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2');
var l9 = ee.ImageCollection('LANDSAT/LC09/C02/T1_L2');

var collection = l8.merge(l9)
  .filterBounds(bandung)
  .filterDate('2023-06-01', '2025-09-30')
  .filter(ee.Filter.calendarRange(6, 9, 'month'))
  .filter(ee.Filter.lt('CLOUD_COVER', 30))
  .map(prepLandsat);

print('Jumlah citra lolos filter:', collection.size());

// 4. Komposit median & pemotongan batas Kota Bandung (Bab 5.3)
var composite = collection.median().clip(bandung);
var bands = ['LST', 'NDVI', 'NDBI', 'MNDWI'];

// 5. Pemangkasan pencilan persentil 1-99 (Bab 5.3)
var pct = composite.reduceRegion({
  reducer: ee.Reducer.percentile([1, 99]),
  geometry: bandung.geometry(),
  scale: 30,
  maxPixels: 1e9
});

var clippedBands = bands.map(function(b) {
  var p1 = ee.Number(pct.get(b + '_p1'));
  var p99 = ee.Number(pct.get(b + '_p99'));
  return composite.select(b).clamp(p1, p99).rename(b);
});
var imgClipped = ee.Image.cat(clippedBands);

// 6. Standardisasi z-score untuk K-Means (Bab 5.3)
var stats = imgClipped.reduceRegion({
  reducer: ee.Reducer.mean().combine({
    reducer2: ee.Reducer.stdDev(),
    sharedInputs: true
  }),
  geometry: bandung.geometry(),
  scale: 30,
  maxPixels: 1e9
});

var zBands = bands.map(function(b) {
  var mean = ee.Number(stats.get(b + '_mean'));
  var std = ee.Number(stats.get(b + '_stdDev'));
  return imgClipped.select(b).subtract(mean).divide(std).rename(b + '_z');
});

var finalImg = imgClipped
  .addBands(ee.Image.cat(zBands))
  .addBands(ee.Image.pixelLonLat());

// 7. Pratinjau peta suhu permukaan di panel bawah
Map.addLayer(finalImg.select('LST'), {
  min: 24, max: 38,
  palette: ['blue', 'cyan', 'green', 'yellow', 'red']
}, 'LST Kota Bandung (C)');

// 8. Ekstraksi tabel piksel 30 m & ekspor ke Google Drive
var samples = finalImg.sample({
  region: bandung.geometry(),
  scale: 30,
  geometries: false
});

print('Total piksel valid diekspor:', samples.size());

// Nama file & kolom disamakan dengan masukan train_kmeans.py
Export.table.toDrive({
  collection: samples,
  description: 'Ekspor_Dataset_UHI_Bandung',
  folder: 'UHI_Bandung',
  fileNamePrefix: 'bandung_uhi_pixels_2023_2025',
  fileFormat: 'CSV',
  selectors: ['longitude', 'latitude', 'LST', 'NDVI', 'NDBI', 'MNDWI',
              'LST_z', 'NDVI_z', 'NDBI_z', 'MNDWI_z']
});
