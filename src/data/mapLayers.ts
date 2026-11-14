export interface MapLayerLegendItem {
  label: string;
  color: string;
  value?: string;
}

export interface MapLayerLegend {
  title: string;
  unit?: string;
  items: MapLayerLegendItem[];
}

export interface MapLayer {
  id: string;
  name: string;
  shortName: string;
  category: 'imagery' | 'topography' | 'derived' | 'evidence';
  description: string;
  mission: string;
  instrument: string;
  productId: string;
  resolution: string;
  coverage: string;
  archiveUrl: string;
  defaultEnabled: boolean;
  limitations: string;
  legend: MapLayerLegend;
}

export const MAP_LAYERS: MapLayer[] = [
  {
    id: 'surface-imagery',
    name: 'Surface Imagery',
    shortName: 'Imagery',
    category: 'imagery',
    description: 'High-fidelity visible-wavelength orthorectified mosaic of Mars surface regolith and geological formations.',
    mission: 'Mars Reconnaissance Orbiter (MRO) / Viking Orbiter',
    instrument: 'Context Camera (CTX) & HiRISE / Viking MDIM 2.1',
    productId: 'MRO_CTX_Mosaic_6m_Equi0 / MSL_Gale_Orthophoto_25cm',
    resolution: '0.25 m/px (Regional Gale) / 6.0 m/px (Global CTX)',
    coverage: 'Global base with high-resolution regional study areas',
    archiveUrl: 'https://astrogeology.usgs.gov/search/map/Mars/Mars-Science-Laboratory/Gale-Crater/MSL_Gale_Orthophoto_Mosaic_25cm',
    defaultEnabled: true,
    limitations: 'Optical imagery reflects surface albedo and diurnal shadow geometry. Optical bands do not provide direct elevation or composition.',
    legend: {
      title: 'Surface Albedo',
      items: [
        { label: 'Bright Regolith / Dust Mantle', color: '#E88B69' },
        { label: 'Ochre Bedrock Formations', color: '#C94726' },
        { label: 'Dark Basaltic Sand / Dunes', color: '#4A150A' },
      ],
    },
  },
  {
    id: 'elevation-dem',
    name: 'Elevation (DEM)',
    shortName: 'Elevation',
    category: 'topography',
    description: 'Scientific digital elevation model hypsometric color ramp representing topographic height relative to the Mars Areoid datum.',
    mission: 'Mars Global Surveyor (MGS) & MRO / USGS',
    instrument: 'Mars Orbiter Laser Altimeter (MOLA) & HiRISE Stereo',
    productId: 'MSL_Gale_DEM_Mosaic_1m_v3 / MOLA_MEGDR_128',
    resolution: '1.0 m/px (Merged Gale) / 463 m/px (Global MOLA)',
    coverage: 'Continuous global planetocentric elevation grid',
    archiveUrl: 'https://planetarymaps.usgs.gov/mosaic/Mars/MSL/MSL_Gale_DEM_Mosaic_1m_v3.tif',
    defaultEnabled: false,
    limitations: 'Global coverage relies on interpolated MOLA tracks (~300m along-track, 1-4km cross-track). Regional 1m DEMs are available only in targeted rover corridors.',
    legend: {
      title: 'Topographic Height (Mars Datum)',
      unit: 'meters',
      items: [
        { label: '< -4,000 m (Basin Depressions)', color: '#2B5C8F' },
        { label: '-4,000 to -2,000 m (Northern Lowlands)', color: '#3A9D9B' },
        { label: '-2,000 to 0 m (Datum Baseline)', color: '#7FB069' },
        { label: '0 to +3,000 m (Southern Highlands)', color: '#E5B158' },
        { label: '+3,000 to +8,000 m (Volcanic Plateaus)', color: '#D96B43' },
        { label: '> +8,000 m (Tharsis Summits)', color: '#FFFFFF' },
      ],
    },
  },
  {
    id: 'slope',
    name: 'Slope',
    shortName: 'Slope',
    category: 'derived',
    description: 'Deterministic slope angle calculation computed using the Horn 3x3 finite-difference convolution kernel across digital terrain.',
    mission: 'Derived from USGS Gale Merged DEM v3 & MOLA',
    instrument: 'Horn Finite-Difference Gradient Kernel',
    productId: 'ANGARAK_SLOPE_HORN_1M_V1',
    resolution: '1.0 m grid spacing (Regional) / 463 m (Global)',
    coverage: 'Calculated over all valid DEM rasters',
    archiveUrl: 'https://pds-geosciences.wustl.edu/missions/mro/hirise.htm',
    defaultEnabled: false,
    limitations: 'Slopes computed on coarse grids (MOLA) heavily underestimate micro-topographic steepness and boulder scarps. Reliable rover slope requires Grade 0/1 evidence.',
    legend: {
      title: 'Surface Gradient',
      unit: 'degrees',
      items: [
        { label: '0° – 5° (Gentle / Safe Traverse)', color: '#34D399' },
        { label: '5° – 15° (Moderate Incline)', color: '#FBBF24' },
        { label: '15° – 25° (Steep / Caution Required)', color: '#F97316' },
        { label: '> 25° (Hazardous / Unclimbable Scarp)', color: '#EF4444' },
      ],
    },
  },
  {
    id: 'hillshade',
    name: 'Hillshade',
    shortName: 'Hillshade',
    category: 'derived',
    description: 'Analytical shaded relief rendering simulating solar illumination across Martian surface morphology to highlight ridges and impact rims.',
    mission: 'MGS / MRO Topography Pipeline',
    instrument: 'Illumination Shader (Azimuth: 315°, Altitude: 45°)',
    productId: 'ANGARAK_HILLSHADE_AZ315_ALT45',
    resolution: 'Matching source DEM grid',
    coverage: 'Global Martian geomorphology',
    archiveUrl: 'https://astrogeology.usgs.gov/search/map/mars_mola_shaded_relief',
    defaultEnabled: false,
    limitations: 'Simulated illumination can create inverted relief illusions (crater interiors appearing as mounds) depending on observer azimuth.',
    legend: {
      title: 'Illuminated Relief',
      items: [
        { label: 'Sun-Facing Slopes (Direct)', color: '#FFFFFF' },
        { label: 'Mid-Slope Terrain (Ambient)', color: '#9CA3AF' },
        { label: 'Shadowed Scarps / Floor', color: '#1F2937' },
      ],
    },
  },
  {
    id: 'terrain-roughness',
    name: 'Terrain Roughness',
    shortName: 'Roughness',
    category: 'derived',
    description: 'Surface roughness quantified via Topographic Ruggedness Index (TRI) and root-mean-square (RMS) residual height deviation within a 3x3 moving window.',
    mission: 'MRO HiRISE / MSL Science Team Data',
    instrument: 'Statistical Moving Window Estimator',
    productId: 'ANGARAK_ROUGHNESS_TRI_V1',
    resolution: '1.0 m window on HiRISE / 18 m on CTX',
    coverage: 'Gale Crater traverse corridor and landing ellipse',
    archiveUrl: 'https://astrogeology.usgs.gov/search/map/mars_msl_gale_merged_dem_1m',
    defaultEnabled: false,
    limitations: 'Calculated roughness is window-size dependent. Does not detect unconsolidated loose sand ripples or sub-decimeter wheel slip hazards.',
    legend: {
      title: 'Topographic Ruggedness Index (TRI)',
      items: [
        { label: 'Smooth Sheetwash / Pluvial Plains', color: '#38BDF8' },
        { label: 'Low Undulation / Pavement Bedrock', color: '#34D399' },
        { label: 'Fractured Mudstones / Yardangs', color: '#FBBF24' },
        { label: 'High Roughness / Boulder Fields', color: '#E11D48' },
      ],
    },
  },
  {
    id: 'terrain-evidence-mask',
    name: 'Terrain Evidence Mask',
    shortName: 'Evidence Mask',
    category: 'evidence',
    description: 'ANGARAK core innovation: Categorical spatial raster classifying every terrain cell by sensor provenance, native spatial resolution, and elevation confidence.',
    mission: 'Multi-Sensor Composite: MRO (HiRISE, CTX), MEX (HRSC), MGS (MOLA)',
    instrument: 'Spatial Footprint Intersection & Provenance Classifier',
    productId: 'ANGARAK_EVIDENCE_MASK_V1',
    resolution: 'Native Instrument Class Boundaries',
    coverage: 'Continuous spatial classification across Gale Crater and Global Mars',
    archiveUrl: 'https://github.com/NASA-Space-Apps-2026/ANGARAK/docs/03_SCIENCE/TERRAIN_EVIDENCE_MODEL.md',
    defaultEnabled: false,
    limitations: 'Grade 3 cells (MOLA) carry high uncertainty penalty. High-grade classification requires documented instrument footprint intersection.',
    legend: {
      title: 'Elevation Provenance Grade',
      items: [
        { label: 'Grade 0: HiRISE Stereo DTM (1.0–2.0 m/px) [Uncertainty: 0]', color: '#8B5CF6' },
        { label: 'Grade 1: CTX Stereo DTM (~18–24 m/px) [Uncertainty: 1]', color: '#10B981' },
        { label: 'Grade 2: HRSC Regional DTM (~50–100 m/px) [Uncertainty: 3]', color: '#F59E0B' },
        { label: 'Grade 3: MOLA / Void Interpolation (~463 m/px) [Uncertainty: 8]', color: '#EF4444' },
      ],
    },
  },
];

