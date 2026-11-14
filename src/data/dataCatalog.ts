export type CatalogRecordKind = 'product' | 'collection' | 'archive';

export interface DataCatalogRecord {
  id: string;
  title: string;
  summary: string;
  recordKind: CatalogRecordKind;
  mission: string[];
  instruments: string[];
  productType: string;
  productId: string | null;
  collectionId: string | null;
  archiveNode: string;
  sourceUrl: string;
  documentationUrl: string | null;
  originalDownloadUrl: string | null;
  acquiredOn: string | null;
  region: string[];
  spatialResolution: string | null;
  resolutionBasis: string | null;
  crs: string | null;
  verticalDatum: string | null;
  processingLevel: string | null;
  format: string | null;
  fileSizeBytes: number | null;
  localPath: string | null;
  downloadedAt: string | null;
  sourceStatus: 'checked' | 'pending';
  sourceCheckedAt: string | null;
  sourceVerificationEvidence: string;
  catalogMetadataStatus: 'checked' | 'pending';
  productFileInspected: boolean;
  downloaded: boolean;
  processed: boolean;
  integrated: boolean;
  processingOperations: string[];
  derivedOutputs: string[];
  knownLimitations: string[];
  attribution: string | null;
  license: string | null;
}

export const DATA_CATALOG: DataCatalogRecord[] = [
  {
    id: 'usgs-gale-merged-dem',
    title: 'Mars MSL Gale Merged DEM 1m',
    summary:
      'USGS catalog record for the Gale Crater merged digital elevation model. The checked record describes contributions from HiRISE, CTX, HRSC and MOLA.',
    recordKind: 'product',
    mission: ['Mars Reconnaissance Orbiter', 'Mars Express', 'Mars Global Surveyor'],
    instruments: ['HiRISE', 'CTX', 'HRSC', 'MOLA'],
    productType: 'Elevation model',
    productId: null,
    collectionId: null,
    archiveNode: 'USGS Astrogeology Science Center',
    sourceUrl: 'https://astrogeology.usgs.gov/search/map/mars_msl_gale_merged_dem_1m',
    documentationUrl: null,
    originalDownloadUrl: null,
    acquiredOn: null,
    region: ['Gale Crater'],
    spatialResolution: '1 m grid spacing',
    resolutionBasis:
      'Grid posting in the catalog record; source evidence has mixed native spatial resolutions.',
    crs: null,
    verticalDatum: null,
    processingLevel: 'Merged DEM; source record checked',
    format: null,
    fileSizeBytes: null,
    localPath: null,
    downloadedAt: null,
    sourceStatus: 'checked',
    sourceCheckedAt: '2026-11-14',
    sourceVerificationEvidence:
      'USGS Astrogeology product record returned with the product title, authors, publisher, abstract and contributing instrument families.',
    catalogMetadataStatus: 'checked',
    productFileInspected: false,
    downloaded: false,
    processed: false,
    integrated: false,
    processingOperations: [],
    derivedOutputs: [],
    knownLimitations: [
      'A 1 m grid spacing does not mean every cell has 1 m native spatial resolution.',
      'The raster file and its header have not been downloaded or inspected in this workspace.',
    ],
    attribution: 'Timothy Parker and Fred J. Calef III; JPL-Caltech, NASA, USGS Astrogeology Science Center and University of Arizona, as identified by the USGS record.',
    license: null,
  },
  {
    id: 'mgs-mola-topography-bundle',
    title: 'MGS MOLA Topography Derived Bundle',
    summary:
      'PDS4 bundle containing MOLA MEGDR topography products at several postings. A specific bundle member has not been selected.',
    recordKind: 'collection',
    mission: ['Mars Global Surveyor'],
    instruments: ['MOLA'],
    productType: 'Global topography collection',
    productId: null,
    collectionId: 'urn-nasa-pds-mgs_mola_topography_derived',
    archiveNode: 'NASA PDS Geosciences Node',
    sourceUrl: 'https://pds-geosciences.wustl.edu/mgs/urn-nasa-pds-mgs_mola_topography_derived/',
    documentationUrl: 'https://pds-geosciences.wustl.edu/missions/mgs/megdr.html',
    originalDownloadUrl: null,
    acquiredOn: null,
    region: ['Mars global'],
    spatialResolution: '4, 16, 32, 64 or 128 pixels/degree, depending on bundle member',
    resolutionBasis: 'The PDS MOLA archive describes these MEGDR posting options.',
    crs: null,
    verticalDatum: null,
    processingLevel: 'PDS4 bundle; member not selected',
    format: 'PDS4 bundle; member formats vary',
    fileSizeBytes: null,
    localPath: null,
    downloadedAt: null,
    sourceStatus: 'checked',
    sourceCheckedAt: '2026-11-14',
    sourceVerificationEvidence:
      'PDS Geosciences MOLA page linked the current PDS4 bundle; the bundle directory listed its label, documentation, index and MEGDR posting directories.',
    catalogMetadataStatus: 'checked',
    productFileInspected: false,
    downloaded: false,
    processed: false,
    integrated: false,
    processingOperations: [],
    derivedOutputs: [],
    knownLimitations: [
      'This is a collection record, not a selected MEGDR file.',
      'The product member, local file, label and checksum have not been inspected.',
    ],
    attribution: 'NASA Planetary Data System Geosciences Node; MGS MOLA instrument team.',
    license: null,
  },
  {
    id: 'mro-hirise-pds-archive',
    title: 'MRO HiRISE PDS Archive',
    summary:
      'PDS archive listing with HiRISE EDR, RDR, DTM, label, index and catalog directories. No individual observation is selected.',
    recordKind: 'archive',
    mission: ['Mars Reconnaissance Orbiter'],
    instruments: ['HiRISE'],
    productType: 'Orbital imagery and stereo DTM archive',
    productId: null,
    collectionId: null,
    archiveNode: 'NASA PDS Imaging Node / University of Arizona HiRISE archive',
    sourceUrl: 'https://hirise-pds.lpl.arizona.edu/PDS/',
    documentationUrl: null,
    originalDownloadUrl: null,
    acquiredOn: null,
    region: ['Mars; product footprint varies'],
    spatialResolution: null,
    resolutionBasis: null,
    crs: null,
    verticalDatum: null,
    processingLevel: 'Archive listing; product not selected',
    format: null,
    fileSizeBytes: null,
    localPath: null,
    downloadedAt: null,
    sourceStatus: 'checked',
    sourceCheckedAt: '2026-11-14',
    sourceVerificationEvidence:
      'The PDS archive directory listed the HiRISE EDR, RDR, DTM, label, index and catalog areas.',
    catalogMetadataStatus: 'pending',
    productFileInspected: false,
    downloaded: false,
    processed: false,
    integrated: false,
    processingOperations: [],
    derivedOutputs: [],
    knownLimitations: [
      'An archive listing does not verify a specific observation, footprint, resolution or product file.',
    ],
    attribution: null,
    license: null,
  },
  {
    id: 'msl-imaging-pds-archive',
    title: 'Mars Science Laboratory Imaging Archive',
    summary:
      'PDS Imaging Node archive for Mars Science Laboratory image products. Product, instrument, observation and footprint are not selected.',
    recordKind: 'archive',
    mission: ['Mars Science Laboratory (Curiosity)'],
    instruments: [],
    productType: 'Mission imaging archive',
    productId: null,
    collectionId: null,
    archiveNode: 'NASA PDS Imaging Node',
    sourceUrl: 'https://pds-imaging.jpl.nasa.gov/data/msl/',
    documentationUrl: null,
    originalDownloadUrl: null,
    acquiredOn: null,
    region: ['Gale Crater mission; product footprint varies'],
    spatialResolution: null,
    resolutionBasis: null,
    crs: null,
    verticalDatum: null,
    processingLevel: 'Archive listing; product not selected',
    format: null,
    fileSizeBytes: null,
    localPath: null,
    downloadedAt: null,
    sourceStatus: 'checked',
    sourceCheckedAt: '2026-11-14',
    sourceVerificationEvidence:
      'The NASA PDS Imaging Node URL redirected to the planetarydata.jpl.nasa.gov MSL archive directory and returned archive entries.',
    catalogMetadataStatus: 'pending',
    productFileInspected: false,
    downloaded: false,
    processed: false,
    integrated: false,
    processingOperations: [],
    derivedOutputs: [],
    knownLimitations: [
      'The archive landing directory does not identify a single Curiosity image product or its instrument metadata.',
    ],
    attribution: null,
    license: null,
  },
  {
    id: 'mars2020-imaging-pds-archive',
    title: 'Mars 2020 Imaging PDS Archive',
    summary:
      'PDS Imaging Node archive listing raw and calibrated mission imaging directories. No individual Perseverance product is selected.',
    recordKind: 'archive',
    mission: ['Mars 2020 (Perseverance)'],
    instruments: ['EDL cameras', 'CacheCam', 'Hazard Avoidance Cameras'],
    productType: 'Mission imaging archive',
    productId: null,
    collectionId: null,
    archiveNode: 'NASA PDS Imaging Node',
    sourceUrl: 'https://pds-imaging.jpl.nasa.gov/data/mars2020/',
    documentationUrl: null,
    originalDownloadUrl: null,
    acquiredOn: null,
    region: ['Jezero mission area; product footprint varies'],
    spatialResolution: null,
    resolutionBasis: null,
    crs: null,
    verticalDatum: null,
    processingLevel: 'Archive listing; product not selected',
    format: null,
    fileSizeBytes: null,
    localPath: null,
    downloadedAt: null,
    sourceStatus: 'checked',
    sourceCheckedAt: '2026-11-14',
    sourceVerificationEvidence:
      'The NASA PDS Imaging Node directory returned mission imaging collections, including EDL camera, CacheCam and HazCam archive directories.',
    catalogMetadataStatus: 'pending',
    productFileInspected: false,
    downloaded: false,
    processed: false,
    integrated: false,
    processingOperations: [],
    derivedOutputs: [],
    knownLimitations: [
      'An archive-wide instrument listing does not verify the instrument or footprint of any selected product.',
    ],
    attribution: null,
    license: null,
  },
];

const STATUS_FACETS = [
  'Source record checked',
  'Catalog metadata checked',
  'Product selection pending',
  'Product file inspected',
  'Product file not inspected',
  'Original download link not verified',
  'Downloaded locally',
  'Processed locally',
  'Integrated in ANGARAK',
];

export interface CatalogFilters {
  missions: string[];
  instruments: string[];
  productTypes: string[];
  regions: string[];
  statuses: string[];
  formats: string[];
  resolution: string;
  acquiredFrom: string;
  acquiredTo: string;
  query: string;
}

export const EMPTY_CATALOG_FILTERS: CatalogFilters = {
  missions: [],
  instruments: [],
  productTypes: [],
  regions: [],
  statuses: [],
  formats: [],
  resolution: '',
  acquiredFrom: '',
  acquiredTo: '',
  query: '',
};

export function getCatalogStatusTags(record: DataCatalogRecord): string[] {
  const tags = [record.sourceStatus === 'checked' ? 'Source record checked' : 'Source check pending'];

  if (record.catalogMetadataStatus === 'checked') {
    tags.push('Catalog metadata checked');
  } else {
    tags.push('Product selection pending');
  }

  tags.push(record.productFileInspected ? 'Product file inspected' : 'Product file not inspected');
  if (!record.originalDownloadUrl) tags.push('Original download link not verified');
  if (record.downloaded) tags.push('Downloaded locally');
  if (record.processed) tags.push('Processed locally');
  if (record.integrated) tags.push('Integrated in ANGARAK');

  return tags;
}

function includesAny(values: string[], selected: string[]): boolean {
  return selected.length === 0 || selected.some((item) => values.includes(item));
}

function matchesQuery(record: DataCatalogRecord, query: string): boolean {
  if (!query.trim()) return true;

  const searchableText = [
    record.title,
    record.summary,
    ...record.mission,
    ...record.instruments,
    record.productType,
    record.productId ?? '',
    record.collectionId ?? '',
    record.archiveNode,
    record.sourceUrl,
    record.documentationUrl ?? '',
    ...record.region,
    record.acquiredOn ?? '',
    record.spatialResolution ?? '',
    record.format ?? '',
    ...record.knownLimitations,
  ].join(' ').toLocaleLowerCase();

  return searchableText.includes(query.trim().toLocaleLowerCase());
}

export function filterCatalogRecords(
  records: DataCatalogRecord[],
  filters: CatalogFilters,
): DataCatalogRecord[] {
  return records.filter((record) => {
    if (!matchesQuery(record, filters.query)) return false;
    if (!includesAny(record.mission, filters.missions)) return false;
    if (!includesAny(record.instruments, filters.instruments)) return false;
    if (!includesAny([record.productType], filters.productTypes)) return false;
    if (!includesAny(record.region, filters.regions)) return false;
    if (!includesAny(getCatalogStatusTags(record), filters.statuses)) return false;
    if (!includesAny(record.format ? [record.format] : [], filters.formats)) return false;
    if (
      filters.resolution.trim() &&
      !record.spatialResolution?.toLocaleLowerCase().includes(filters.resolution.trim().toLocaleLowerCase())
    ) {
      return false;
    }
    if (filters.acquiredFrom && (!record.acquiredOn || record.acquiredOn < filters.acquiredFrom)) return false;
    if (filters.acquiredTo && (!record.acquiredOn || record.acquiredOn > filters.acquiredTo)) return false;

    return true;
  });
}

export interface CatalogMetrics {
  sourceRecordsDiscovered: number;
  sourcesChecked: number;
  exactProductRecordsChecked: number;
  downloadedProducts: number;
  processedProducts: number;
  integratedProducts: number;
  localDataBytes: number;
  lastSourceCheck: string | null;
}

export function getCatalogMetrics(records: DataCatalogRecord[]): CatalogMetrics {
  const checkedRecords = records.filter((record) => record.sourceStatus === 'checked');
  const localRecords = records.filter((record) => record.downloaded && record.localPath !== null);
  const verifiedAt = checkedRecords
    .map((record) => record.sourceCheckedAt)
    .filter((date): date is string => date !== null)
    .sort();

  return {
    sourceRecordsDiscovered: records.length,
    sourcesChecked: checkedRecords.length,
    exactProductRecordsChecked: records.filter(
      (record) => record.recordKind === 'product' && record.catalogMetadataStatus === 'checked',
    ).length,
    downloadedProducts: records.filter((record) => record.downloaded && record.localPath !== null).length,
    processedProducts: records.filter((record) => record.processed && record.localPath !== null).length,
    integratedProducts: records.filter((record) => record.integrated).length,
    localDataBytes: localRecords.reduce((total, record) => total + (record.fileSizeBytes ?? 0), 0),
    lastSourceCheck: verifiedAt[verifiedAt.length - 1] ?? null,
  };
}

export function getFacetValues(records: DataCatalogRecord[]): {
  missions: string[];
  instruments: string[];
  productTypes: string[];
  regions: string[];
  statuses: string[];
  formats: string[];
} {
  const uniqueSorted = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

  return {
    missions: uniqueSorted(records.flatMap((record) => record.mission)),
    instruments: uniqueSorted(records.flatMap((record) => record.instruments)),
    productTypes: uniqueSorted(records.map((record) => record.productType)),
    regions: uniqueSorted(records.flatMap((record) => record.region)),
    statuses: uniqueSorted([...STATUS_FACETS, ...records.flatMap(getCatalogStatusTags)]),
    formats: uniqueSorted(records.flatMap((record) => record.format ? [record.format] : [])),
  };
}
