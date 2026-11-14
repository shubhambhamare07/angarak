import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { 
  Database, 
  Layers, 
  Download, 
  ExternalLink, 
  CheckCircle2, 
  Filter, 
  RotateCcw, 
  Search, 
  ChevronRight, 
  ShieldCheck, 
  Settings, 
  X,
  Code,
  Image as ImageIcon,
  Check
} from 'lucide-react';

interface DatasetItem {
  id: string;
  name: string;
  subtitle: string;
  mission: 'Orbital' | 'Derived' | 'Curiosity' | 'General';
  productId: string;
  resolution: string;
  size: string;
  status: 'Verified';
  image: string;
  previewType: 'hirise' | 'dem' | 'slope' | 'roughness' | 'traverse' | 'spectral';
  acquisition: string;
  region: string;
  format: string;
  pdsUrl: string;
  type: 'imagery' | 'elevation' | 'terrain' | 'observation' | 'traverse';
  description: string;
}

const DATASETS: DatasetItem[] = [
  {
    id: 'hirise-gale',
    name: 'HiRISE Imagery (Gale Crater)',
    subtitle: 'High-resolution surface imagery',
    mission: 'Orbital',
    productId: 'ESP_012345_1750',
    resolution: '~ 0.25 m / px',
    size: '45.2 GB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'hirise',
    acquisition: 'Mar 15, 2020',
    region: 'Gale Crater – Mount Sharp',
    format: 'IMG (ESRI)',
    pdsUrl: 'https://hirise-pds.lpl.arizona.edu/PDS/RDR/ESP/ORB_012300_012399/ESP_012345_1750/',
    type: 'imagery',
    description: 'Orthorectified high-resolution visible-spectrum orbital reflectance imagery captured by the MRO HiRISE camera, registered to Martian reference areoid.',
  },
  {
    id: 'dem-gale',
    name: 'Digital Elevation Model (DEM)',
    subtitle: 'Terrain elevation (DTM)',
    mission: 'Orbital',
    productId: 'DTEEC_012345_1750',
    resolution: '~ 1 m / px',
    size: '12.8 GB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'dem',
    acquisition: 'Jun 22, 2021',
    region: 'Gale Crater – Mount Sharp',
    format: 'GeoTIFF (32-bit float)',
    pdsUrl: 'https://planetarymaps.usgs.gov/mosaic/Mars/MSL/MSL_Gale_DEM_Mosaic_1m_v3.tif',
    type: 'elevation',
    description: 'High-precision photogrammetric stereo elevation model produced by the USGS Astrogeology Science Center for MSL landing and traverse science.',
  },
  {
    id: 'slope-gale',
    name: 'Slope Map (Gale Crater)',
    subtitle: 'Surface slope derived from DEM',
    mission: 'Derived',
    productId: 'SLOPE_GALE_V1',
    resolution: '~ 1 m / px',
    size: '3.4 GB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'slope',
    acquisition: 'Aug 10, 2024',
    region: 'Gale Crater – Mount Sharp',
    format: 'GeoTIFF (8-bit degree)',
    pdsUrl: 'https://planetarymaps.usgs.gov/mosaic/Mars/MSL/',
    type: 'terrain',
    description: 'Deterministically computed Horn gradient slope raster in degrees, categorizing safe (<15°), cautionary (15°–20°), and hazardous (>20°) terrain.',
  },
  {
    id: 'roughness-gale',
    name: 'Terrain Roughness',
    subtitle: 'Surface roughness (RMS)',
    mission: 'Derived',
    productId: 'ROUGH_GALE_V1',
    resolution: '~ 1 m / px',
    size: '2.9 GB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'roughness',
    acquisition: 'Sep 05, 2024',
    region: 'Gale Crater – Mount Sharp',
    format: 'GeoTIFF (RMS meters)',
    pdsUrl: 'https://planetarymaps.usgs.gov/mosaic/Mars/MSL/',
    type: 'terrain',
    description: 'Root-mean-square residual elevation deviation over a 3x3 kernel, indicating micro-topographic boulder hazards and rock field density.',
  },
  {
    id: 'curiosity-traverse',
    name: 'Curiosity Traverse (Waypoints)',
    subtitle: 'Rover path and key waypoints',
    mission: 'Curiosity',
    productId: 'MSL_TRAVERSE_V3',
    resolution: '—',
    size: '86 MB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'traverse',
    acquisition: 'Updated Sol 4534',
    region: 'Gale Crater Floor to Peak',
    format: 'GeoJSON / CSV',
    pdsUrl: 'https://an.rsl.wustl.edu/msl/',
    type: 'traverse',
    description: 'Official NASA JPL rover telemetry localization coordinates from Bradbury Landing (Sol 0) through Boxwork Formation (Sol 4534+).',
  },
  {
    id: 'hirise-vera-rubin',
    name: 'HiRISE Orthomosaic (Vera Rubin)',
    subtitle: 'Ridge study area high-res',
    mission: 'Orbital',
    productId: 'ESP_032845_1750',
    resolution: '~ 0.25 m / px',
    size: '28.4 GB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'hirise',
    acquisition: 'Nov 12, 2019',
    region: 'Vera Rubin Ridge',
    format: 'IMG (ESRI)',
    pdsUrl: 'https://hirise-pds.lpl.arizona.edu/PDS/RDR/ESP/ORB_032800_032899/ESP_032845_1750/',
    type: 'imagery',
    description: 'Multi-band orbital imaging capturing the hematite-bearing topographic ridge standing in relief above Glen Torridon.',
  },
  {
    id: 'mola-megdr',
    name: 'MOLA Global Topography (MEGDR)',
    subtitle: 'Global planetocentric reference',
    mission: 'General',
    productId: 'MOLA_MEGDR_128',
    resolution: '463 m / px',
    size: '1.9 GB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'dem',
    acquisition: 'MGS Mission 2001',
    region: 'Mars Global Equi-cylindrical',
    format: 'IMG / GeoTIFF',
    pdsUrl: 'https://pds-geosciences.wustl.edu/mgs/mgs-m-mola-5-megdr-l3-v1/',
    type: 'elevation',
    description: 'Global topography reference grid from the Mars Orbiter Laser Altimeter providing baseline elevations referenced to the zero-elevation Areoid.',
  },
  {
    id: 'crism-spectral',
    name: 'CRISM Targeted Spectral Cubes',
    subtitle: 'Mineralogy & hydrous phases',
    mission: 'Orbital',
    productId: 'FRT0000B9B7_07',
    resolution: '18 m / px',
    size: '14.2 GB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'spectral',
    acquisition: 'Oct 04, 2018',
    region: 'Mount Sharp Strata',
    format: 'PDS3 Spectral Cube',
    pdsUrl: 'https://crism.jhuapl.edu/',
    type: 'observation',
    description: 'Visible and infrared spectral data demonstrating the phyllosilicate-to-sulfate stratigraphic mineral transition on Aeolis Mons.',
  },
  {
    id: 'rems-met',
    name: 'REMS Environmental Sensor Logs',
    subtitle: 'Diurnal atmospheric pressure/temp',
    mission: 'Curiosity',
    productId: 'MSL_REMS_ENDR_V1',
    resolution: 'Point',
    size: '420 MB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'traverse',
    acquisition: 'Continuous 2012–2026',
    region: 'In-situ Gale Surface',
    format: 'ASCII / NetCDF',
    pdsUrl: 'https://pds-atmospheres.nmsu.edu/data_and_services/atmospheres_data/MARS/curiosity/rems.html',
    type: 'observation',
    description: 'Diurnal ambient temperature (-90°C to +5°C), barometric pressure (610–850 Pa), relative humidity, and UV flux records.',
  },
  {
    id: 'rad-dosimetry',
    name: 'RAD Radiation Dosimetry Records',
    subtitle: 'Surface ionizing radiation dose',
    mission: 'Curiosity',
    productId: 'MSL_RAD_RDR_V2',
    resolution: 'Point',
    size: '180 MB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'traverse',
    acquisition: 'Continuous 2012–2026',
    region: 'In-situ Gale Surface',
    format: 'ASCII CSV',
    pdsUrl: 'https://pds-geosciences.wustl.edu/missions/msl/rad.htm',
    type: 'observation',
    description: 'Silicon detector galactic cosmic ray (GCR) and solar energetic particle (SEP) dosimetric flux, documenting human EVA radiation exposure budgets.',
  },
  {
    id: 'chemin-xrd',
    name: 'CheMin Mineralogy XRD Analyses',
    subtitle: 'X-ray diffraction mineral identification',
    mission: 'Curiosity',
    productId: 'MSL_CHEMIN_RDR_V1',
    resolution: 'In-situ',
    size: '64 MB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'spectral',
    acquisition: 'Sols 0–4534',
    region: 'Yellowknife Bay to Boxwork',
    format: '2D Diffraction Rings & Tables',
    pdsUrl: 'https://pds-geosciences.wustl.edu/missions/msl/chemin.htm',
    type: 'observation',
    description: 'Definitive quantitative mineralogical identification of basaltic minerals, smectite clays, jarosite, magnetite, and tridymite.',
  },
  {
    id: 'mastcam-mosaics',
    name: 'Mastcam Multi-Spectral Imagery',
    subtitle: 'Surface color & filter mosaics',
    mission: 'Curiosity',
    productId: 'MSL_MASTCAM_EDR',
    resolution: 'Sub-mm',
    size: '76.5 GB',
    status: 'Verified',
    image: '/images/gale-crater-aerial.png',
    previewType: 'hirise',
    acquisition: 'Continuous 2012–2026',
    region: 'Curiosity Traverse Corridors',
    format: 'TIFF / JPEG',
    pdsUrl: 'https://pds-imaging.jpl.nasa.gov/data/msl/',
    type: 'imagery',
    description: 'Stereoscopic and multi-spectral 12-filter context and close-up rock science documentation.',
  },
];

export const DataSourcesPage: React.FC = () => {
  const [selectedDataset, setSelectedDataset] = useState<DatasetItem>(DATASETS[0]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Exact matching filter states as in reference
  const [missionFilters, setMissionFilters] = useState<Record<string, boolean>>({
    'Curiosity (MSL)': true,
    'Perseverance (Mars 2020)': false,
    'General / Orbital': false,
  });

  const [typeFilters, setTypeFilters] = useState<Record<string, boolean>>({
    'imagery': true,
    'elevation': true,
    'terrain': false,
    'observation': false,
    'traverse': false,
  });

  const [activeChip, setActiveChip] = useState<string | null>(null);

  // Modals
  const [methodsModalOpen, setMethodsModalOpen] = useState<boolean>(false);
  const [mediaTransparencyModalOpen, setMediaTransparencyModalOpen] = useState<boolean>(false);
  const [selectedMethodTab, setSelectedMethodTab] = useState<number>(0);

  // Render thumbnail matching the exact data type
  const renderThumbnail = (item: DatasetItem) => {
    if (item.previewType === 'dem') {
      return (
        <div className="w-10 h-7 rounded-md overflow-hidden border border-[#EAEAEA] shrink-0 bg-gradient-to-r from-[#2B5C8F] via-[#34D399] via-[#FBBF24] to-[#EF4444] relative flex items-center justify-center">
          <div className="w-full h-[1px] bg-white/40 absolute top-2" />
          <div className="w-full h-[1px] bg-white/40 absolute top-4" />
        </div>
      );
    }
    if (item.previewType === 'slope') {
      return (
        <div className="w-10 h-7 rounded-md overflow-hidden border border-[#EAEAEA] shrink-0 bg-gradient-to-br from-[#777777] via-[#CCCCCC] to-[#444444] relative flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full border border-white/60" />
        </div>
      );
    }
    if (item.previewType === 'roughness') {
      return (
        <div className="w-10 h-7 rounded-md overflow-hidden border border-[#EAEAEA] shrink-0 bg-[#888888] relative flex items-center justify-center">
          <div className="w-full h-full opacity-60 bg-[radial-gradient(#222_1px,transparent_1px)] [background-size:3px_3px]" />
        </div>
      );
    }
    if (item.previewType === 'traverse') {
      return (
        <div className="w-10 h-7 rounded-md overflow-hidden border border-[#EAEAEA] shrink-0 bg-[#C94726]/10 relative flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-[#C94726]" />
        </div>
      );
    }
    // Default grayscale HiRISE orbital
    return (
      <div className="w-10 h-7 rounded-md overflow-hidden border border-[#EAEAEA] shrink-0 bg-[#555555]">
        <img src="/images/gale-crater-aerial.png" alt={item.name} className="w-full h-full object-cover grayscale contrast-125" />
      </div>
    );
  };

  // Filtered dataset table
  const filteredDatasets = DATASETS.filter((item) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match = item.name.toLowerCase().includes(q) ||
        item.productId.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (activeChip) {
      if (activeChip === 'Imagery' && item.type !== 'imagery') return false;
      if (activeChip === 'DEM' && item.type !== 'elevation') return false;
      if (activeChip === 'Slope' && item.id !== 'slope-gale') return false;
      if (activeChip === 'Roughness' && item.id !== 'roughness-gale') return false;
    }

    return true;
  });

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveChip(null);
    setMissionFilters({
      'Curiosity (MSL)': true,
      'Perseverance (Mars 2020)': false,
      'General / Orbital': false,
    });
    setTypeFilters({
      'imagery': true,
      'elevation': true,
      'terrain': false,
      'observation': false,
      'traverse': false,
    });
  };

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden bg-white text-[#111111] antialiased select-none font-sans">
      {/* 1. Global Top Navigation Header */}
      <Navbar />

      {/* 2. Compact Screen Sub-Header */}
      <section className="h-[64px] border-b border-[#EAEAEA] bg-white px-6 flex items-center justify-between shrink-0 z-20">
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <span className="w-4 h-[2px] bg-[#C94726]" />
            <span className="text-[10px] font-bold tracking-widest text-[#C94726] uppercase font-mono">
              DATA & SOURCES
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-[17px] font-extrabold text-[#111111] tracking-tight leading-tight">
              NASA Data & Sources
            </h1>
            <span className="text-[11.5px] text-[#737373] hidden xl:inline">
              Explore, verify and access the NASA datasets, products and mission records used in ANGARAK. Full data provenance, metadata and usage details.
            </span>
          </div>
        </div>

        {/* Header Telemetry Pills */}
        <div className="flex items-center gap-2">
          {/* NASA Datasets Seal Badge */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <img 
              src="/images/nasa-seal-logo.webp" 
              alt="NASA Seal" 
              className="w-5 h-5 object-contain" 
            />
            <div className="flex flex-col">
              <span className="text-[11.5px] font-bold text-[#111111] leading-none">NASA Datasets</span>
              <span className="text-[9.5px] text-[#737373] font-medium leading-tight">Verified Sources</span>
            </div>
          </div>

          {/* Total Datasets */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <Layers className="w-3.5 h-3.5 text-[#737373]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Total Datasets</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight font-mono">12</span>
            </div>
          </div>

          {/* Total Size */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <Database className="w-3.5 h-3.5 text-[#C94726]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Total Size</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight font-mono">~ 186 GB</span>
            </div>
          </div>

          {/* Verified Products */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-[#34A853]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Verified Products</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight font-mono">100% (NASA)</span>
            </div>
          </div>

          {/* Last Updated */}
          <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EAEAEA] px-3 py-1.5 rounded-xl shadow-2xs">
            <RotateCcw className="w-3.5 h-3.5 text-[#737373]" />
            <div className="flex flex-col">
              <span className="text-[9.5px] text-[#737373] uppercase font-mono font-medium leading-none">Last Updated</span>
              <span className="text-[11.5px] font-bold text-[#111111] leading-tight font-mono">Oct 14, 2026</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Workspace Grid */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4 bg-[#F8F9FA]">
        {/* Left Column: Filter Datasets (w-[290px]) */}
        <div className="w-[290px] bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-xs flex flex-col justify-between shrink-0 overflow-y-auto custom-scrollbar">
          <div className="flex flex-col gap-3.5">
            {/* Filter Title */}
            <div className="flex items-center gap-2 border-b border-[#F0F0F0] pb-2">
              <Filter className="w-3.5 h-3.5 text-[#C94726]" />
              <h2 className="text-[13px] font-bold text-[#111111] tracking-tight">Filter Datasets</h2>
            </div>

            {/* Mission Custom Styled Checkboxes */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-[#111111]">Mission</label>
              
              <div 
                onClick={() => setMissionFilters({ ...missionFilters, 'Curiosity (MSL)': !missionFilters['Curiosity (MSL)'] })}
                className="flex items-center justify-between py-1 cursor-pointer select-none"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-4 h-4 rounded-md flex items-center justify-center transition-colors border ${
                    missionFilters['Curiosity (MSL)'] ? 'bg-[#C94726] border-[#C94726] text-white' : 'bg-white border-[#D4D4D4]'
                  }`}>
                    {missionFilters['Curiosity (MSL)'] && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="text-[11.5px] font-medium text-[#111111]">Curiosity (MSL)</span>
                </div>
                <span className="text-[10px] font-mono text-[#737373] bg-[#F5F5F5] px-1.5 py-0.5 rounded-full">6</span>
              </div>

              <div 
                onClick={() => setMissionFilters({ ...missionFilters, 'Perseverance (Mars 2020)': !missionFilters['Perseverance (Mars 2020)'] })}
                className="flex items-center justify-between py-1 cursor-pointer select-none"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-4 h-4 rounded-md flex items-center justify-center transition-colors border ${
                    missionFilters['Perseverance (Mars 2020)'] ? 'bg-[#C94726] border-[#C94726] text-white' : 'bg-white border-[#D4D4D4]'
                  }`}>
                    {missionFilters['Perseverance (Mars 2020)'] && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="text-[11.5px] font-medium text-[#111111]">Perseverance (Mars 2020)</span>
                </div>
                <span className="text-[10px] font-mono text-[#737373] bg-[#F5F5F5] px-1.5 py-0.5 rounded-full">4</span>
              </div>

              <div 
                onClick={() => setMissionFilters({ ...missionFilters, 'General / Orbital': !missionFilters['General / Orbital'] })}
                className="flex items-center justify-between py-1 cursor-pointer select-none"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-4 h-4 rounded-md flex items-center justify-center transition-colors border ${
                    missionFilters['General / Orbital'] ? 'bg-[#C94726] border-[#C94726] text-white' : 'bg-white border-[#D4D4D4]'
                  }`}>
                    {missionFilters['General / Orbital'] && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="text-[11.5px] font-medium text-[#111111]">General / Orbital</span>
                </div>
                <span className="text-[10px] font-mono text-[#737373] bg-[#F5F5F5] px-1.5 py-0.5 rounded-full">2</span>
              </div>
            </div>

            {/* Data Type Custom Styled Checkboxes */}
            <div className="flex flex-col gap-1.5 border-t border-[#F5F5F5] pt-2.5">
              <label className="text-[11px] font-bold text-[#111111]">Data Type</label>

              <div 
                onClick={() => setTypeFilters({ ...typeFilters, imagery: !typeFilters.imagery })}
                className="flex items-center justify-between py-1 cursor-pointer select-none"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-4 h-4 rounded-md flex items-center justify-center transition-colors border ${
                    typeFilters.imagery ? 'bg-[#C94726] border-[#C94726] text-white' : 'bg-white border-[#D4D4D4]'
                  }`}>
                    {typeFilters.imagery && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="text-[11.5px] font-medium text-[#111111]">Imagery (HiRISE/CTX)</span>
                </div>
                <span className="text-[10px] font-mono text-[#737373] bg-[#F5F5F5] px-1.5 py-0.5 rounded-full">4</span>
              </div>

              <div 
                onClick={() => setTypeFilters({ ...typeFilters, elevation: !typeFilters.elevation })}
                className="flex items-center justify-between py-1 cursor-pointer select-none"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-4 h-4 rounded-md flex items-center justify-center transition-colors border ${
                    typeFilters.elevation ? 'bg-[#C94726] border-[#C94726] text-white' : 'bg-white border-[#D4D4D4]'
                  }`}>
                    {typeFilters.elevation && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="text-[11.5px] font-medium text-[#111111]">Elevation (DEM)</span>
                </div>
                <span className="text-[10px] font-mono text-[#737373] bg-[#F5F5F5] px-1.5 py-0.5 rounded-full">2</span>
              </div>

              <div 
                onClick={() => setTypeFilters({ ...typeFilters, terrain: !typeFilters.terrain })}
                className="flex items-center justify-between py-1 cursor-pointer select-none"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-4 h-4 rounded-md flex items-center justify-center transition-colors border ${
                    typeFilters.terrain ? 'bg-[#C94726] border-[#C94726] text-white' : 'bg-white border-[#D4D4D4]'
                  }`}>
                    {typeFilters.terrain && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="text-[11.5px] font-medium text-[#111111]">Terrain (Slope/Roughness)</span>
                </div>
                <span className="text-[10px] font-mono text-[#737373] bg-[#F5F5F5] px-1.5 py-0.5 rounded-full">2</span>
              </div>

              <div 
                onClick={() => setTypeFilters({ ...typeFilters, observation: !typeFilters.observation })}
                className="flex items-center justify-between py-1 cursor-pointer select-none"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-4 h-4 rounded-md flex items-center justify-center transition-colors border ${
                    typeFilters.observation ? 'bg-[#C94726] border-[#C94726] text-white' : 'bg-white border-[#D4D4D4]'
                  }`}>
                    {typeFilters.observation && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="text-[11.5px] font-medium text-[#111111]">Observation / Science</span>
                </div>
                <span className="text-[10px] font-mono text-[#737373] bg-[#F5F5F5] px-1.5 py-0.5 rounded-full">2</span>
              </div>

              <div 
                onClick={() => setTypeFilters({ ...typeFilters, traverse: !typeFilters.traverse })}
                className="flex items-center justify-between py-1 cursor-pointer select-none"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-4 h-4 rounded-md flex items-center justify-center transition-colors border ${
                    typeFilters.traverse ? 'bg-[#C94726] border-[#C94726] text-white' : 'bg-white border-[#D4D4D4]'
                  }`}>
                    {typeFilters.traverse && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="text-[11.5px] font-medium text-[#111111]">Traverse / Waypoints</span>
                </div>
                <span className="text-[10px] font-mono text-[#737373] bg-[#F5F5F5] px-1.5 py-0.5 rounded-full">2</span>
              </div>
            </div>

            {/* Region Dropdown */}
            <div className="flex flex-col gap-1.5 border-t border-[#F5F5F5] pt-2.5">
              <label className="text-[11px] font-bold text-[#111111]">Region</label>
              <div className="relative">
                <select className="w-full bg-[#FAFAFA] border border-[#EAEAEA] text-[11.5px] font-semibold text-[#111111] rounded-xl px-3 py-2 appearance-none focus:outline-none focus:ring-1 focus:ring-[#C94726] cursor-pointer">
                  <option>Gale Crater – Mount Sharp</option>
                  <option>Jezero Crater Delta</option>
                  <option>Valles Marineris</option>
                  <option>Olympus Mons Caldera</option>
                </select>
                <div className="absolute right-3 top-2.5 pointer-events-none text-[#737373]">
                  <ChevronRight className="w-4 h-4 rotate-90" />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2 pt-3">
            <button
              onClick={() => {}}
              className="w-full py-2.5 rounded-xl bg-[#C94726] hover:bg-[#B33B1D] text-white text-[12px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
            >
              <Search className="w-3.5 h-3.5" />
              Apply Filters
            </button>
            <button
              onClick={handleResetFilters}
              className="w-full py-2 rounded-xl border border-[#EAEAEA] hover:bg-[#FAFAFA] text-[#666666] text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
        </div>

        {/* Center Column: Data Pack Banner & Dataset Catalogue (flex-1) */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          {/* Gale Crater Data Pack Banner */}
          <div className="relative rounded-2xl overflow-hidden border border-[#EAEAEA] shadow-xs p-5 bg-gradient-to-r from-[#2B1713] via-[#4A261D] to-[#1A0E0C] text-white flex flex-col justify-between h-[132px] shrink-0">
            <img 
              src="/images/gale-crater-aerial.png" 
              alt="Gale Crater Panoramic" 
              className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-50" 
            />
            <div className="relative z-10 flex flex-col gap-1 max-w-xl">
              <h2 className="text-[20px] font-black tracking-tight text-white leading-tight">
                Gale Crater Data Pack
              </h2>
              <p className="text-[11.5px] text-white/80 leading-snug">
                Curated, verified NASA datasets used for terrain analysis, route planning and scientific exploration.
              </p>
            </div>

            {/* Quick Filter Chips */}
            <div className="relative z-10 flex items-center gap-2 pt-2">
              {['Imagery', 'DEM', 'Slope', 'Roughness'].map((chip) => {
                const isSelected = activeChip === chip;
                return (
                  <button
                    key={chip}
                    onClick={() => setActiveChip(isSelected ? null : chip)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold backdrop-blur-md border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white text-[#C94726] border-white shadow-xs'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dataset Catalogue Table Card */}
          <div className="flex-1 bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-xs flex flex-col min-h-0">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0F0F0]">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#C94726]" />
                <h3 className="text-[14px] font-bold text-[#111111]">
                  Dataset Catalogue ({filteredDatasets.length})
                </h3>
              </div>

              {/* Search input */}
              <div className="relative w-80">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#737373]" />
                <input
                  type="text"
                  placeholder="Search datasets, product ID, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-[11.5px] bg-[#FAFAFA] border border-[#EAEAEA] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#C94726]"
                />
              </div>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-y-auto custom-scrollbar pt-2">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#F0F0F0] text-[10px] font-bold text-[#737373] uppercase tracking-wider">
                    <th className="pb-2 pl-2">Dataset / Product</th>
                    <th className="pb-2">Mission</th>
                    <th className="pb-2">Product ID</th>
                    <th className="pb-2">Resolution</th>
                    <th className="pb-2">Size</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2 pr-2 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F5F5] text-[11.5px]">
                  {filteredDatasets.map((item) => {
                    const isSelected = selectedDataset.id === item.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedDataset(item)}
                        className={`group cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#FDF2EE]' : 'hover:bg-[#FAFAFA]'
                        }`}
                      >
                        <td className="py-2.5 pl-2">
                          <div className="flex items-center gap-2.5">
                            {renderThumbnail(item)}
                            <div className="flex flex-col">
                              <span className="font-bold text-[#111111] group-hover:text-[#C94726] transition-colors leading-tight">
                                {item.name}
                              </span>
                              <span className="text-[10px] text-[#737373]">{item.subtitle}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.mission === 'Curiosity' ? 'bg-[#FCE9E2] text-[#C94726]' :
                            item.mission === 'Orbital' ? 'bg-[#E8F0FE] text-[#1A73E8]' :
                            'bg-[#F1F3F4] text-[#5F6368]'
                          }`}>
                            {item.mission}
                          </span>
                        </td>
                        <td className="py-2.5 font-mono text-[11px] font-bold text-[#333333]">
                          {item.productId}
                        </td>
                        <td className="py-2.5 text-[#555555] font-mono text-[11px]">
                          {item.resolution}
                        </td>
                        <td className="py-2.5 font-mono text-[11px] font-medium text-[#111111]">
                          {item.size}
                        </td>
                        <td className="py-2.5">
                          <span className="flex items-center gap-1 text-[10px] font-bold text-[#34A853] bg-[#E6F4EA] px-2 py-0.5 rounded-full w-fit">
                            <CheckCircle2 className="w-3 h-3" />
                            {item.status}
                          </span>
                        </td>
                        <td className="py-2.5 pr-2 text-right">
                          <ChevronRight className="w-4 h-4 text-[#737373] group-hover:text-[#C94726] inline-block" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Dataset Details (w-[310px]) */}
        <div className="w-[310px] bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-xs flex flex-col justify-between shrink-0 overflow-y-auto custom-scrollbar">
          <div className="flex flex-col gap-3.5">
            {/* Header */}
            <div className="flex items-center gap-2 border-b border-[#F0F0F0] pb-2">
              <Database className="w-3.5 h-3.5 text-[#C94726]" />
              <h2 className="text-[13px] font-bold text-[#111111] tracking-tight">Dataset Details</h2>
            </div>

            {/* Thumbnail */}
            <div className="relative w-full h-36 rounded-xl overflow-hidden border border-[#EAEAEA] group">
              <img src="/images/gale-crater-aerial.png" alt={selectedDataset.name} className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-white text-[9px] font-mono px-2 py-0.5 rounded-md">
                {selectedDataset.format}
              </div>
            </div>

            {/* Name & Badge */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-extrabold text-[#111111] leading-tight">
                  {selectedDataset.name}
                </h3>
              </div>
              <span className="flex items-center gap-1 text-[9.5px] font-bold text-[#34A853] bg-[#E6F4EA] px-2 py-0.5 rounded-full w-fit">
                <CheckCircle2 className="w-3 h-3" />
                NASA Verified
              </span>
            </div>

            {/* Metadata Table */}
            <div className="flex flex-col gap-1.5 text-[11px] border-t border-b border-[#F5F5F5] py-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[#737373]">Mission</span>
                <span className="font-semibold text-[#111111]">{selectedDataset.mission}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#737373]">Product ID</span>
                <span className="font-mono font-bold text-[#111111] text-[10.5px]">{selectedDataset.productId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#737373]">Resolution</span>
                <span className="font-mono font-bold text-[#111111]">{selectedDataset.resolution}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#737373]">Data Size</span>
                <span className="font-mono font-bold text-[#C94726]">{selectedDataset.size}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#737373]">Acquisition</span>
                <span className="text-[#111111]">{selectedDataset.acquisition}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#737373]">Region</span>
                <span className="text-[#111111] text-[10.5px]">{selectedDataset.region}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#737373]">Format</span>
                <span className="font-mono text-[#111111]">{selectedDataset.format}</span>
              </div>
            </div>

            {/* Description */}
            <p className="text-[11px] text-[#555555] leading-relaxed bg-[#FAFAFA] p-2.5 rounded-xl border border-[#EAEAEA]">
              {selectedDataset.description}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2 pt-2">
            <a
              href={selectedDataset.pdsUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 rounded-xl bg-[#C94726] hover:bg-[#B33B1D] text-white text-[12px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              Download Dataset
            </a>
            <a
              href={selectedDataset.pdsUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2 rounded-xl border border-[#EAEAEA] hover:bg-[#FAFAFA] text-[#111111] text-[11.5px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View on NASA PDS
            </a>
          </div>
        </div>
      </div>

      {/* 4. Bottom Data Provenance & Workflow Bar (h-[58px]) */}
      <footer className="h-[58px] border-t border-[#EAEAEA] bg-white px-6 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#C94726]" />
            <span className="text-[12px] font-bold text-[#111111]">Data Provenance & Use</span>
          </div>

          {/* Pipeline Steps */}
          <div className="flex items-center gap-3 text-[11px]">
            <div className="flex items-center gap-1.5">
              <img src="/images/nasa-seal-logo.webp" alt="PDS" className="w-4 h-4 object-contain" />
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-[#111111]">NASA PDS</span>
                <span className="text-[9px] text-[#737373]">Official Source</span>
              </div>
            </div>

            <span className="text-[#C94726] font-bold">→</span>

            <div className="flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5 text-[#737373]" />
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-[#111111]">Processing</span>
                <span className="text-[9px] text-[#737373]">Slope, Roughness, TEM</span>
              </div>
            </div>

            <span className="text-[#C94726] font-bold">→</span>

            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#737373]" />
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-[#111111]">Usage in ANGARAK</span>
                <span className="text-[9px] text-[#737373]">Terrain, Route, Analysis</span>
              </div>
            </div>

            <span className="text-[#C94726] font-bold">→</span>

            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#34A853]" />
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-[#111111]">Verification</span>
                <span className="text-[9px] text-[#737373]">NASA Metadata</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Triggers for Methods & Visual Assets */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMethodsModalOpen(true)}
            className="px-3 py-1.5 rounded-xl border border-[#EAEAEA] hover:border-[#C94726] hover:text-[#C94726] text-[11.5px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer bg-[#FAFAFA]"
          >
            <Code className="w-3.5 h-3.5" />
            Methods & Formulas Registry
          </button>

          <button
            onClick={() => setMediaTransparencyModalOpen(true)}
            className="px-3 py-1.5 rounded-xl border border-[#EAEAEA] hover:border-[#C94726] hover:text-[#C94726] text-[11.5px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer bg-[#FAFAFA]"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Visual Assets & Media Transparency
          </button>
        </div>
      </footer>

      {/* 5. Methods & Mathematical Formulas Registry Modal */}
      {methodsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
          <div className="bg-white rounded-3xl max-w-3xl w-full border border-[#EAEAEA] shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in duration-200 max-h-[85vh] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-3">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-[#C94726]" />
                <h3 className="text-[16px] font-bold text-[#111111]">
                  Methods & Mathematical Formulations Registry
                </h3>
              </div>
              <button
                onClick={() => setMethodsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#737373] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Formula Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#F0F0F0] text-[11px] font-bold">
              {[
                'Horn Slope Algorithm',
                'RMS Surface Roughness',
                'Terrain Evidence Mask Score',
                'A* Traverse Cost Function',
                'Metabolic Travel Time Model'
              ].map((tab, idx) => (
                <button
                  key={tab}
                  onClick={() => setSelectedMethodTab(idx)}
                  className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                    selectedMethodTab === idx
                      ? 'bg-[#C94726] text-white shadow-2xs'
                      : 'bg-[#FAFAFA] text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Contents */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 bg-[#FAFAFA] rounded-2xl border border-[#EAEAEA] text-[12px] text-[#333333] space-y-3">
              {selectedMethodTab === 0 && (
                <>
                  <h4 className="font-bold text-[#111111] text-[13px]">Horn (1981) Finite-Difference Slope Formulation</h4>
                  <p>Slope is computed on 3×3 elevation grids using Horn’s weighted finite differences:</p>
                  <pre className="p-3 bg-white rounded-xl border border-[#EAEAEA] font-mono text-[11px] text-[#C94726]">
                    [dz/dx] = ((z_ne + 2*z_e + z_se) - (z_nw + 2*z_w + z_sw)) / (8 * cell_size)
                    <br />
                    [dz/dy] = ((z_nw + 2*z_n + z_ne) - (z_sw + 2*z_s + z_se)) / (8 * cell_size)
                    <br />
                    slope_deg = atan(sqrt([dz/dx]² + [dz/dy]²)) * (180 / π)
                  </pre>
                  <p className="text-[11px] text-[#737373]">
                    Epistemic Tier: <strong className="text-[#34A853]">[DERIVED]</strong> Computed deterministically from USGS 1m DEM elevation nodes.
                  </p>
                </>
              )}

              {selectedMethodTab === 1 && (
                <>
                  <h4 className="font-bold text-[#111111] text-[13px]">Root-Mean-Square (RMS) Elevation Residual Roughness</h4>
                  <p>Roughness evaluates small-scale terrain waviness and boulder frequency across a moving kernel:</p>
                  <pre className="p-3 bg-white rounded-xl border border-[#EAEAEA] font-mono text-[11px] text-[#C94726]">
                    RMS = sqrt( (1/N) * Σ (z_i - z_mean)² )
                  </pre>
                  <p className="text-[11px] text-[#737373]">
                    Epistemic Tier: <strong className="text-[#34A853]">[DERIVED]</strong> Quantifies rock density and obstacle avoidance cost.
                  </p>
                </>
              )}

              {selectedMethodTab === 2 && (
                <>
                  <h4 className="font-bold text-[#111111] text-[13px]">Terrain Evidence Mask (TEM) Composite Uncertainty Formula</h4>
                  <p>Calculates spatial elevation provenance score $S_u$ based on native instrument resolution:</p>
                  <pre className="p-3 bg-white rounded-xl border border-[#EAEAEA] font-mono text-[11px] text-[#C94726]">
                    S_u = 0.5 * (1 - G_k / 3) + 0.3 * (1 - min(1, RMS/0.5)) + 0.2 * (1 - slope/30)
                  </pre>
                  <p className="text-[11px] text-[#737373]">
                    Epistemic Tier: <strong className="text-[#34A853]">[DERIVED]</strong> Grades: Grade 0 (HiRISE 0.25m), Grade 1 (CTX 6m), Grade 2 (HRSC 12.5m), Grade 3 (MOLA 463m).
                  </p>
                </>
              )}

              {selectedMethodTab === 3 && (
                <>
                  <h4 className="font-bold text-[#111111] text-[13px]">A* Pathfinding Multicriteria Cost Formulation</h4>
                  <p>Traverse optimization minimizes human metabolic expenditure and hazard risk:</p>
                  <pre className="p-3 bg-white rounded-xl border border-[#EAEAEA] font-mono text-[11px] text-[#C94726]">
                    Cost = w_d * distance + w_s * exp(slope / 10) + w_r * RMS + w_u * (1 - TEM_score)
                  </pre>
                  <p className="text-[11px] text-[#737373]">
                    Epistemic Tier: <strong className="text-[#C94726]">[SIMULATED]</strong> Weights assumed based on NASA HIDH safety margins.
                  </p>
                </>
              )}

              {selectedMethodTab === 4 && (
                <>
                  <h4 className="font-bold text-[#111111] text-[13px]">Santee et al. (2001) / NASA HIDH Marswalk Speed & Energy</h4>
                  <p>Accounts for Martian gravity (0.38g) and spacesuit inertia on incline velocity:</p>
                  <pre className="p-3 bg-white rounded-xl border border-[#EAEAEA] font-mono text-[11px] text-[#C94726]">
                    v(θ) = v_0 * exp(-3.5 * |tan(θ) + 0.05|) * k_mars
                    <br />
                    T_traverse = Σ (Δd_i / v(θ_i))
                  </pre>
                  <p className="text-[11px] text-[#737373]">
                    Epistemic Tier: <strong className="text-[#FBBF24]">[ASSUMED & SIMULATED]</strong> Calibrated with Apollo 1/6g lunar field studies.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. Visual Assets & Media Transparency Modal */}
      {mediaTransparencyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
          <div className="bg-white rounded-3xl max-w-3xl w-full border border-[#EAEAEA] shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in duration-200 max-h-[85vh] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#C94726]" />
                <h3 className="text-[16px] font-bold text-[#111111]">
                  Visual Assets & Media Transparency Register
                </h3>
              </div>
              <button
                onClick={() => setMediaTransparencyModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#737373] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 text-[12px]">
              <div className="p-3 rounded-2xl bg-[#E6F4EA] border border-[#CEEAD6] text-[#137333]">
                <strong>Scientific Integrity Policy:</strong> All 3D planetary models, rover geometries, orbital elevation mosaics, and Mars landscape visualizations used in ANGARAK are documented below with their authentic origin and licensing.
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] flex flex-col gap-1">
                  <span className="font-bold text-[#111111]">Curiosity Rover (MSL) 3D Model</span>
                  <span className="text-[11px] text-[#737373]">File: curiosity-rover.glb</span>
                  <span className="text-[10px] text-[#34A853] font-bold">[AUTHENTIC NASA 3D RESOURCES]</span>
                  <p className="text-[10.5px] text-[#555555]">
                    Original MSL Curiosity rover geometry derived from NASA 3D model #24584 with authentic mast, ChemCam LIBS turret, APXS, and mobility suspension.
                  </p>
                </div>

                <div className="p-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] flex flex-col gap-1">
                  <span className="font-bold text-[#111111]">Gale Crater Terrain 3D Model</span>
                  <span className="text-[11px] text-[#737373]">File: gale_crater_mars.glb</span>
                  <span className="text-[10px] text-[#34A853] font-bold">[AUTHENTIC USGS DEM DERIVED]</span>
                  <p className="text-[10.5px] text-[#555555]">
                    Generated from USGS MSL Gale Mosaic v3 combining HiRISE and CTX stereo photogrammetry with 1.0 m/px spatial resolution.
                  </p>
                </div>

                <div className="p-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] flex flex-col gap-1">
                  <span className="font-bold text-[#111111]">Mars Globe 3D Model</span>
                  <span className="text-[11px] text-[#737373]">File: mars-globe.glb</span>
                  <span className="text-[10px] text-[#34A853] font-bold">[NASA MOLA / VIKING MDIM 2.1]</span>
                  <p className="text-[10.5px] text-[#555555]">
                    Planetary sphere textured with authentic USGS/NASA global albedo mosaic and MOLA elevation displacement map.
                  </p>
                </div>

                <div className="p-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] flex flex-col gap-1">
                  <span className="font-bold text-[#111111]">Astronaut EVA 3D Model</span>
                  <span className="text-[11px] text-[#737373]">File: astronaut.glb</span>
                  <span className="text-[10px] text-[#F97316] font-bold">[SIMULATED EXPLORER VISUAL]</span>
                  <p className="text-[10.5px] text-[#555555]">
                    Spacesuit model representing simulated future human Marswalk exploration under NASA HIDH ergonomic standards.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
