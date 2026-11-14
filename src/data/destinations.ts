export interface DestinationMetric {
  label: string;
  value: string;
  badge: 'MEASURED' | 'DERIVED' | 'ASSUMED' | 'SIMULATED';
  provenance: string;
}

export interface Destination {
  id: string;
  name: string;
  displayName: string;
  subtitle: string;
  type: 'crater' | 'volcano' | 'canyon';
  lat: number;
  lon: number; // Planetocentric East longitude (0 to 360°)
  latDisplay: string;
  lonDisplay: string;
  diameter: string;
  elevation: string;
  keyMission: string;
  explorationPeriod: string;
  verificationStatus: string;
  verificationSource: string;
  description: string;
  scientificSignificance: string;
  previewImage: string;
  imageCaption: string;
  targetFocus: {
    lat: number;
    lon: number;
    distanceGlobal: number;
    distanceRegional: number;
  };
  metrics: DestinationMetric[];
}

export const DESTINATIONS: Destination[] = [
  {
    id: 'gale-crater',
    name: 'Gale Crater (Curiosity)',
    displayName: 'Gale Crater',
    subtitle: 'Primary Study Region',
    type: 'crater',
    lat: -5.40,
    lon: 137.80,
    latDisplay: '-5.40°',
    lonDisplay: '137.80°',
    diameter: '~154 km',
    elevation: '~-4,520 m',
    keyMission: 'Curiosity (MSL)',
    explorationPeriod: 'Sol 0 – Present',
    verificationStatus: 'Verified (NASA)',
    verificationSource: 'NASA PDS Geosciences / USGS Astrogeology (MSL_Gale_DEM_Mosaic_1m_v3)',
    description: 'A massive late Noachian/early Hesperian impact crater hosting Mount Sharp (Aeolis Mons), a 5.5 km high central sedimentary mound preserving millions of years of Martian climatic history.',
    scientificSignificance: 'A layered crater with a rich record of past water activity and sedimentary evolution, making it a prime target for habitability studies and rover traverse validation.',
    previewImage: '/images/gale-crater-aerial.png',
    imageCaption: 'High-altitude orbital view of Gale Crater and Mount Sharp (Aeolis Mons) showing layered stratigraphy and clay/sulfate transition units.',
    targetFocus: {
      lat: -5.40,
      lon: 137.80,
      distanceGlobal: 7.2,
      distanceRegional: 3.6,
    },
    metrics: [
      {
        label: 'Latitude',
        value: '-5.40°',
        badge: 'MEASURED',
        provenance: 'MRO HiRISE / IAU 2000 Planetocentric Frame',
      },
      {
        label: 'Longitude (E)',
        value: '137.80°',
        badge: 'MEASURED',
        provenance: 'MRO HiRISE / IAU 2000 Prime Meridian Ref',
      },
      {
        label: 'Diameter',
        value: '~154 km',
        badge: 'DERIVED',
        provenance: 'USGS Astrogeology Crater Catalog (Gazetteer of Planetary Nomenclature)',
      },
      {
        label: 'Elevation (center)',
        value: '~-4,520 m',
        badge: 'DERIVED',
        provenance: 'MGS MOLA / USGS MSL Gale Merged DEM v3 (Relative to Mars Areoid)',
      },
      {
        label: 'Key Mission',
        value: 'Curiosity (MSL)',
        badge: 'MEASURED',
        provenance: 'NASA JPL / Mars Science Laboratory Mission Archives',
      },
      {
        label: 'Exploration',
        value: 'Sol 0 – Present',
        badge: 'MEASURED',
        provenance: 'NASA PDS Analyst Notebook (Touchdown: Aug 6, 2012 UTC)',
      },
    ],
  },
  {
    id: 'jezero-crater',
    name: 'Jezero Crater (Perseverance)',
    displayName: 'Jezero Crater',
    subtitle: 'Paleolake & Sample Return',
    type: 'crater',
    lat: 18.38,
    lon: 77.58,
    latDisplay: '18.38°',
    lonDisplay: '77.58°',
    diameter: '~45 km',
    elevation: '~-2,500 m',
    keyMission: 'Perseverance (M2020)',
    explorationPeriod: 'Sol 0 – Present',
    verificationStatus: 'Verified (NASA)',
    verificationSource: 'NASA PDS Cartography / USGS Mars 2020 Geologic Map',
    description: 'An ancient open-basin lake crater on the western margin of Isidis Planitia featuring a beautifully preserved river delta with smectite clays and carbonaceous sediments.',
    scientificSignificance: 'Ancient deltaic sediments and crater floor igneous units provide ideal chemical conditions for biosignature preservation and active caching of samples for Mars Sample Return.',
    previewImage: '/images/jezero-crater-aerial.png',
    imageCaption: 'Orbital view of Jezero Crater western delta deposits formed by ancient river breach through the crater rim.',
    targetFocus: {
      lat: 18.38,
      lon: 77.58,
      distanceGlobal: 7.2,
      distanceRegional: 3.6,
    },
    metrics: [
      {
        label: 'Latitude',
        value: '18.38°',
        badge: 'MEASURED',
        provenance: 'MRO CTX / HiRISE Mars 2020 landing site grid',
      },
      {
        label: 'Longitude (E)',
        value: '77.58°',
        badge: 'MEASURED',
        provenance: 'MRO HiRISE / IAU 2000 Planetocentric',
      },
      {
        label: 'Diameter',
        value: '~45 km',
        badge: 'DERIVED',
        provenance: 'USGS Astrogeology Nomenclature Catalog',
      },
      {
        label: 'Elevation (center)',
        value: '~-2,500 m',
        badge: 'DERIVED',
        provenance: 'MGS MOLA / HRSC Merged DTM',
      },
      {
        label: 'Key Mission',
        value: 'Perseverance (M2020)',
        badge: 'MEASURED',
        provenance: 'NASA JPL Mars 2020 Mission Telemetry',
      },
      {
        label: 'Exploration',
        value: 'Sol 0 – Present',
        badge: 'MEASURED',
        provenance: 'Touchdown: Feb 18, 2021 (Octavia E. Butler Landing)',
      },
    ],
  },
  {
    id: 'olympus-mons',
    name: 'Olympus Mons',
    displayName: 'Olympus Mons',
    subtitle: 'Solar System Megavolcano',
    type: 'volcano',
    lat: 18.65,
    lon: 226.20,
    latDisplay: '18.65°',
    lonDisplay: '226.20°',
    diameter: '~624 km',
    elevation: '~+21,287 m',
    keyMission: 'Orbital Reconnaissance',
    explorationPeriod: '1971 – Present',
    verificationStatus: 'Verified (NASA)',
    verificationSource: 'NASA PDS Geosciences / MGS MOLA MEGDR Topography Grid',
    description: 'The largest known shield volcano in the Solar System, rising over 21 km above the datum with a summit caldera 80 km across and basal scarps towering up to 6 km above surrounding plains.',
    scientificSignificance: 'Demonstrates stationary plume volcanism in the absence of plate tectonics, capturing prolonged basaltic effusive activity over billions of years.',
    previewImage: '/images/olympus-mons-aerial.png',
    imageCaption: 'High-altitude panoramic view of Olympus Mons caldera and outer lava shield scarp.',
    targetFocus: {
      lat: 18.65,
      lon: 226.20,
      distanceGlobal: 7.2,
      distanceRegional: 3.8,
    },
    metrics: [
      {
        label: 'Latitude',
        value: '18.65°',
        badge: 'MEASURED',
        provenance: 'IAU 2000 Planetocentric',
      },
      {
        label: 'Longitude (E)',
        value: '226.20°',
        badge: 'MEASURED',
        provenance: 'IAU 2000 Coordinates (133.8° W)',
      },
      {
        label: 'Diameter',
        value: '~624 km',
        badge: 'DERIVED',
        provenance: 'MGS MOLA / Viking Orbiter Geomorphological Mapping',
      },
      {
        label: 'Elevation (summit)',
        value: '~+21,287 m',
        badge: 'DERIVED',
        provenance: 'MOLA MEGDR 128 px/deg Topography (Areoid datum)',
      },
      {
        label: 'Key Mission',
        value: 'MGS / MRO / MEX',
        badge: 'MEASURED',
        provenance: 'NASA / ESA Multi-Mission Orbital Catalog',
      },
      {
        label: 'Exploration',
        value: 'Orbital Mapping',
        badge: 'MEASURED',
        provenance: 'Mariner 9, Viking, Mars Global Surveyor, Mars Express',
      },
    ],
  },
  {
    id: 'valles-marineris',
    name: 'Valles Marineris',
    displayName: 'Valles Marineris',
    subtitle: 'Equatorial Rift Chasmata',
    type: 'canyon',
    lat: -13.90,
    lon: 300.80,
    latDisplay: '-13.90°',
    lonDisplay: '300.80°',
    diameter: '~4,000 km len',
    elevation: '~-7,000 m (chasm)',
    keyMission: 'Orbital Geodesy',
    explorationPeriod: '1971 – Present',
    verificationStatus: 'Verified (NASA)',
    verificationSource: 'NASA PDS Cartography / Mars Express HRSC DTM Mosaic',
    description: 'An immense continental-scale rift canyon network spanning nearly a quarter of Mars circumference, reaching depths of up to 7 km and widths exceeding 200 km.',
    scientificSignificance: 'Reveals the deep crustal stratigraphy of Mars through exposed canyon walls, detailing past tectonic extension, massive subterranean water releases, and sulfate-rich interior layered deposits.',
    previewImage: '/images/valles-marineris-aerial.png',
    imageCaption: 'Orbital perspective of Melas and Coprates Chasma within central Valles Marineris showing canyon walls and landslide lobes.',
    targetFocus: {
      lat: -13.90,
      lon: 300.80,
      distanceGlobal: 7.2,
      distanceRegional: 3.8,
    },
    metrics: [
      {
        label: 'Latitude',
        value: '-13.90°',
        badge: 'MEASURED',
        provenance: 'IAU 2000 Planetocentric System',
      },
      {
        label: 'Longitude (E)',
        value: '300.80°',
        badge: 'MEASURED',
        provenance: 'IAU 2000 Coordinates (59.2° W)',
      },
      {
        label: 'Length',
        value: '~4,000 km',
        badge: 'DERIVED',
        provenance: 'USGS Astrogeology Canyon System Measurements',
      },
      {
        label: 'Elevation (floor)',
        value: '~-7,000 m',
        badge: 'DERIVED',
        provenance: 'MGS MOLA / HRSC Stereophotogrammetry',
      },
      {
        label: 'Key Mission',
        value: 'MRO / MEX / Viking',
        badge: 'MEASURED',
        provenance: 'NASA / ESA Orbital Science Datasets',
      },
      {
        label: 'Exploration',
        value: 'Orbital Mapping',
        badge: 'MEASURED',
        provenance: 'Mariner 9 First Discovery (1971) to Present',
      },
    ],
  },
];

