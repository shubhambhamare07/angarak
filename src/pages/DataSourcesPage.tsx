import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Copy,
  Database,
  FileText,
  ExternalLink,
  FileJson,
  Filter,
  FolderSearch,
  HardDrive,
  Image as ImageIcon,
  Layers,
  MapPin,
  RotateCcw,
  Ruler,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import {
  CatalogFilters,
  DATA_CATALOG,
  DataCatalogRecord,
  EMPTY_CATALOG_FILTERS,
  filterCatalogRecords,
  getCatalogMetrics,
  getCatalogStatusTags,
  getFacetValues,
} from '../data/dataCatalog';

type FacetKey = 'missions' | 'instruments' | 'productTypes' | 'regions' | 'statuses';
type QuickView = 'all' | 'sources' | 'products' | 'downloaded' | 'processed' | 'integrated';

const FACET_LABELS: Record<FacetKey, string> = {
  missions: 'Mission',
  instruments: 'Instrument',
  productTypes: 'Data type',
  regions: 'Region',
  statuses: 'Verification & processing',
};

const METHODS = [
  {
    name: 'DEM reprojection and clipping',
    input: 'USGS Gale DEM product record; raster file unavailable locally.',
    source: 'USGS Astrogeology product record.',
    method: 'A reprojection target, clipping bounds and transformation parameters have not been recorded.',
    parameters: 'Not available.',
    output: 'None generated in this workspace.',
    units: 'Coordinate units depend on the source and target CRS.',
    limitations: 'The source raster and its spatial reference metadata have not been inspected.',
    status: 'Not executed',
  },
  {
    name: 'Elevation interpolation',
    input: 'No local elevation raster.',
    source: 'No local input product.',
    method: 'No interpolation method is selected or implemented in the inspected data pipeline.',
    parameters: 'Not available.',
    output: 'None.',
    units: 'Meters if a future elevation product supports it.',
    limitations: 'Do not interpret resampled grid spacing as native spatial resolution.',
    status: 'Not specified',
  },
  {
    name: 'Slope',
    input: 'A verified elevation raster is required; none is downloaded.',
    source: 'The project data dictionary specifies a Horn 3×3 finite-difference method.',
    method: 'dz/dx = ((zNE + 2zE + zSE) − (zNW + 2zW + zSW)) / (8Δx); dz/dy uses the corresponding north/south weighted difference. Slope = atan(√((dz/dx)² + (dz/dy)²)).',
    parameters: 'Cell spacing and source CRS must come from the inspected raster label.',
    output: 'No slope raster generated.',
    units: 'Degrees.',
    limitations: 'The project specification is not evidence that this operation has been run.',
    status: 'Documented specification only',
  },
  {
    name: 'Hillshade',
    input: 'A georeferenced elevation raster is required; none is downloaded.',
    source: 'No processing manifest found.',
    method: 'Illumination algorithm and parameterization have not been verified.',
    parameters: 'Azimuth, altitude and vertical scaling are not confirmed.',
    output: 'None.',
    units: 'Rendered intensity; no physical unit.',
    limitations: 'No hillshade is included as a verified scientific data product.',
    status: 'Not executed',
  },
  {
    name: 'Terrain roughness',
    input: 'A georeferenced elevation raster is required; none is downloaded.',
    source: 'Project documents mention both RMS residual roughness and terrain ruggedness; a single implemented method is not established.',
    method: 'No formula is promoted as the implemented ANGARAK calculation.',
    parameters: 'Kernel size and baseline are not verified.',
    output: 'None.',
    units: 'Would depend on the chosen method and elevation units.',
    limitations: 'Different roughness metrics are not interchangeable.',
    status: 'Not standardized or executed',
  },
  {
    name: 'Terrain Evidence Mask',
    input: 'Verified instrument-footprint polygons and a defined AOI grid; neither is present locally.',
    source: 'Project evidence-model specification.',
    method: 'The specification assigns grades by overlapping HiRISE, CTX and HRSC footprints, with a lower-confidence fallback. No footprint rasterization has been run.',
    parameters: 'Grade precedence is provisional; source footprints and grid geometry are required.',
    output: 'No mask raster generated.',
    units: 'Categorical grade; no physical unit.',
    limitations: 'A source instrument or provisional rule alone does not establish per-cell evidence.',
    status: 'Provisional specification only',
  },
  {
    name: 'A* route planning',
    input: 'A cost grid derived from verified terrain is required; none is present in the data catalogue.',
    source: 'Project route-engine documentation.',
    method: 'A* uses f(n) = g(n) + h(n); no scientific raster-based route cost is registered here.',
    parameters: 'Weights and constraints are scenario assumptions, not measured terrain properties.',
    output: 'No data-derived route output registered.',
    units: 'Depends on the declared cost function.',
    limitations: 'A route solver output is simulated and is not a human-safety guarantee.',
    status: 'Not verified against local science data',
  },
  {
    name: 'Curiosity traverse reconstruction',
    input: 'A Curiosity PDS waypoint or localization product is required; no export is present locally.',
    source: 'NASA PDS MSL archive; archive-level link only.',
    method: 'No traverse reconstruction has been performed from a verified local waypoint file.',
    parameters: 'Product identifier, coordinate frame and sol coverage are not selected.',
    output: 'None.',
    units: 'Source-dependent distance and sol values.',
    limitations: 'An archive listing is not evidence that a specific traverse export was downloaded.',
    status: 'Pending product selection',
  },
  {
    name: 'Mesh-to-DEM validation',
    input: 'A georeferenced DEM and documented mesh lineage are required.',
    source: 'No validation manifest found.',
    method: 'No reproducible comparison procedure or comparison result is registered.',
    parameters: 'Alignment, sampling and error metrics are not available.',
    output: 'None.',
    units: 'Not applicable.',
    limitations: 'A visual similarity check is not a quantitative validation.',
    status: 'Not executed',
  },
  {
    name: 'Coordinate transformation',
    input: 'A product label with CRS, longitude convention and datum is required.',
    source: 'No local science product label.',
    method: 'No source-specific coordinate transform is registered.',
    parameters: 'CRS, latitude convention, longitude direction and datum are unknown for unselected archive products.',
    output: 'None.',
    units: 'Angular or linear units depend on the verified CRS.',
    limitations: 'Do not infer a product coordinate reference from a mission or map display.',
    status: 'Pending source metadata',
  },
];

const MEDIA_ASSETS = [
  {
    file: 'gale-crater-aerial.png, jezero-crater-aerial.png, olympus-mons-aerial.png, valles-marineris-aerial.png',
    kind: 'Destination illustrations',
    provenance: 'Source and licence are not documented in the checked media register. Treat as illustrations only; not NASA observations.',
  },
  {
    file: 'mars_surface_imagery.jpg',
    kind: 'Surface-looking raster image',
    provenance: 'No source product, processing record or licence located. Excluded from scientific data previews.',
  },
  {
    file: 'mars_elevation_mola.jpg',
    kind: 'Elevation-looking raster image',
    provenance: 'No MOLA source product, processing record or licence located. Excluded from scientific data previews.',
  },
  {
    file: 'mars_slope_map.jpg, mars_hillshade_map.jpg, mars_roughness_map.jpg, mars_evidence_mask.jpg',
    kind: 'Derived-layer-looking raster images',
    provenance: 'No source raster, parameters or processing manifest located. Not treated as verified derived science products.',
  },
  {
    file: 'mars_surface_equirectangular.jpg, mars_normal_equirectangular.jpg',
    kind: 'Planet texture assets',
    provenance: 'Asset-level provenance is not established by the data catalogue. Not used as a planetary data product preview.',
  },
  {
    file: 'background-image-home-screen.png, foreground-astronaut-rover.png, martian-landscape-hero.png, home-hero-*.jpg',
    kind: 'Hero and foreground artwork',
    provenance: 'Origin and licence are not verified in the checked data-source records. Illustrative UI artwork only; not scientific observations.',
  },
  {
    file: 'extracted_mars_diff.jpg, extracted_mars_norm.jpg, face_max_*.png, face_min_*.png',
    kind: 'Model texture assets',
    provenance: 'Source product and licence are not established in the data-source register. Not treated as scientific rasters.',
  },
  {
    file: 'gale_crater_mars.glb, curiosity-rover.glb',
    kind: '3D model assets',
    provenance: 'The current asset register does not establish source-product lineage or usage terms for these exact public model files.',
  },
  {
    file: 'astronaut.glb',
    kind: '3D model asset',
    provenance: 'The asset register flags the originating third-party astronaut model as license-unverified; provenance clearance is pending.',
  },
  {
    file: 'mars-globe.glb',
    kind: '3D model asset',
    provenance: 'The asset register identifies the Mars sphere as NASA 3D Resources model 24881 and records it as public domain.',
  },
  {
    file: 'nasa-seal-logo.webp',
    kind: 'Agency insignia',
    provenance: 'Present in the workspace; not used in this screen pending confirmation of permitted use.',
  },
];

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / 1024 ** index).toFixed(index > 1 ? 1 : 0)} ${units[index]}`;
}

function formatDate(value: string | null): string {
  if (!value) return 'Not available in checked source metadata';
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(`${value}T00:00:00Z`),
  );
}

function toggleValue(values: string[], value: string): string[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

interface FacetGroupProps {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}

const FacetGroup: React.FC<FacetGroupProps> = ({ title, options, selected, onToggle }) => (
  <fieldset className="border-t border-[#EFEFEF] pt-3">
    <legend className="mb-2 text-[12px] font-semibold text-[#333333]">{title}</legend>
    <div className="space-y-1.5">
      {options.map((option) => (
        <label key={option} className="flex cursor-pointer items-start gap-2.5 rounded-lg px-1 py-1 text-[11px] leading-snug text-[#4B4B4B] hover:bg-[#FAF8F7]">
          <input
            type="checkbox"
            checked={selected.includes(option)}
            onChange={() => onToggle(option)}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#C94726]"
          />
          <span className="min-w-0 flex-1">{option}</span>
          <span className="shrink-0 rounded-full bg-[#F5F5F5] px-1.5 py-0.5 font-mono text-[9px] text-[#777777]">
            {DATA_CATALOG.filter((record) => {
              const values = title === FACET_LABELS.missions ? record.mission
                : title === FACET_LABELS.instruments ? record.instruments
                : title === FACET_LABELS.productTypes ? [record.productType]
                : title === FACET_LABELS.regions ? record.region
                : getCatalogStatusTags(record);
              return values.includes(option);
            }).length}
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

interface ModalProps {
  title: string;
  icon: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ title, icon, onClose, children }) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] border border-[#E6E6E6] bg-white shadow-[0_24px_70px_rgba(0,0,0,0.2)]"
      >
        <header className="flex items-center justify-between border-b border-[#EEEEEE] px-5 py-4 sm:px-6">
          <h2 className="flex items-center gap-2.5 text-[16px] font-bold text-[#171717]">
            <span className="text-[#C94726]">{icon}</span>
            {title}
          </h2>
          <button onClick={onClose} aria-label="Close dialog" className="rounded-full p-2 text-[#666666] hover:bg-[#F4F4F4]">
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="overflow-y-auto p-5 sm:p-6">{children}</div>
      </section>
    </div>
  );
};

export const DataSourcesPage: React.FC = () => {
  const facets = useMemo(() => getFacetValues(DATA_CATALOG), []);
  const metrics = useMemo(() => getCatalogMetrics(DATA_CATALOG), []);
  const [draftFilters, setDraftFilters] = useState<CatalogFilters>(EMPTY_CATALOG_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<CatalogFilters>(EMPTY_CATALOG_FILTERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickView, setQuickView] = useState<QuickView>('all');
  const [selectedId, setSelectedId] = useState(DATA_CATALOG[0]?.id ?? '');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [methodsOpen, setMethodsOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const pageSize = 8;

  const filteredRecords = useMemo(() => {
    const filtered = filterCatalogRecords(DATA_CATALOG, { ...appliedFilters, query: searchQuery });
    return filtered.filter((record) => {
      if (quickView === 'sources') return record.sourceStatus === 'checked';
      if (quickView === 'products') return record.recordKind === 'product' && record.catalogMetadataStatus === 'checked';
      if (quickView === 'downloaded') return record.downloaded && record.localPath !== null;
      if (quickView === 'processed') return record.processed && record.localPath !== null;
      if (quickView === 'integrated') return record.integrated;
      return true;
    });
  }, [appliedFilters, quickView, searchQuery]);

  const selectedRecord = DATA_CATALOG.find((record) => record.id === selectedId) ?? null;
  const pageCount = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const visibleRecords = filteredRecords.slice((page - 1) * pageSize, page * pageSize);
  const activeFilterCount =
    Object.values(appliedFilters).filter((value) => Array.isArray(value) && value.length > 0).length +
    Number(Boolean(appliedFilters.resolution || appliedFilters.acquiredFrom || appliedFilters.acquiredTo)) +
    Number(quickView !== 'all');
  const hasAcquisitionDates = DATA_CATALOG.some((record) => record.acquiredOn !== null);

  useEffect(() => {
    setPage(1);
  }, [appliedFilters, quickView, searchQuery]);

  useEffect(() => {
    setFeedback('');
  }, [selectedId]);

  const toggleFacet = (key: FacetKey, value: string) => {
    setDraftFilters((current) => ({ ...current, [key]: toggleValue(current[key], value) }));
  };

  const applyFilters = () => {
    setAppliedFilters({ ...draftFilters, query: '' });
    setQuickView('all');
    setFiltersOpen(false);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setDraftFilters(EMPTY_CATALOG_FILTERS);
    setAppliedFilters(EMPTY_CATALOG_FILTERS);
    setQuickView('all');
    setPage(1);
  };

  const selectQuickView = (view: QuickView) => {
    setQuickView(view);
    setAppliedFilters(EMPTY_CATALOG_FILTERS);
    setDraftFilters(EMPTY_CATALOG_FILTERS);
  };

  const copyIdentifier = async (record: DataCatalogRecord) => {
    const identifier = record.productId ?? record.collectionId;
    if (!identifier) return;

    try {
      await navigator.clipboard.writeText(identifier);
      setFeedback('Identifier copied.');
    } catch (error) {
      setFeedback(`Could not copy identifier: ${error instanceof Error ? error.message : 'clipboard access was denied.'}`);
    }
  };

  const exportProvenance = (record: DataCatalogRecord) => {
    try {
      const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = `${record.id}-provenance.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setFeedback('Provenance JSON exported.');
    } catch (error) {
      setFeedback(`Could not export provenance: ${error instanceof Error ? error.message : 'browser download failed.'}`);
    }
  };

  const metricsItems: Array<{ label: string; value: string; note: string; view: QuickView; icon: React.ReactNode }> = [
    { label: 'Source records found', value: String(metrics.sourceRecordsDiscovered), note: 'Archive & product records', view: 'all', icon: <FolderSearch className="h-4 w-4" /> },
    { label: 'Sources checked', value: String(metrics.sourcesChecked), note: 'Official record pages opened', view: 'sources', icon: <ShieldCheck className="h-4 w-4" /> },
    { label: 'Exact products checked', value: String(metrics.exactProductRecordsChecked), note: 'Catalog metadata only', view: 'products', icon: <Database className="h-4 w-4" /> },
    { label: 'Downloaded', value: String(metrics.downloadedProducts), note: 'Registered local products', view: 'downloaded', icon: <HardDrive className="h-4 w-4" /> },
    { label: 'Processed', value: String(metrics.processedProducts), note: 'Registered local outputs', view: 'processed', icon: <Activity className="h-4 w-4" /> },
    { label: 'Integrated', value: String(metrics.integratedProducts), note: 'Registered data products', view: 'integrated', icon: <Layers className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-[#171717] [@media(min-width:1280px)_and_(min-height:820px)]:h-screen [@media(min-width:1280px)_and_(min-height:820px)]:overflow-hidden">
      <Navbar />
      <main className="mx-auto w-full max-w-[1720px] px-4 pb-8 pt-5 sm:px-6 lg:px-8 xl:flex xl:flex-col xl:gap-2 xl:px-6 xl:pb-2 xl:pt-2 [@media(min-width:1280px)_and_(min-height:820px)]:h-[calc(100dvh-52px)] [@media(min-width:1280px)_and_(min-height:820px)]:min-h-0 [@media(min-width:1280px)_and_(min-height:820px)]:overflow-hidden">
        <header className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between xl:mb-0 xl:shrink-0">
          <div>
            <p className="mb-0.5 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#C94726]">
              <span className="h-[2px] w-5 rounded-full bg-[#C94726]" />
              DATA & SOURCES
            </p>
            <h1 className="text-[21px] font-bold tracking-tight sm:text-[24px]">NASA Data & Sources</h1>
            <p className="mt-0.5 max-w-3xl text-[11px] leading-relaxed text-[#666666]">
              Trace checked archive records and product metadata. A source link check does not mean a product was downloaded, inspected, or integrated.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 xl:justify-end">
            <span className="hidden items-center gap-1.5 text-[9px] text-[#777777] 2xl:flex">
              <CircleHelp className="h-3.5 w-3.5 text-[#C94726]" />Independent catalogue · Not NASA-endorsed
            </span>
            <button onClick={() => setMethodsOpen(true)} className="flex items-center gap-1.5 rounded-lg border border-[#E4E4E4] bg-white px-2.5 py-2 text-[10px] font-semibold text-[#4F4F4F] hover:border-[#C94726] hover:text-[#B83E20]">
              <Activity className="h-3.5 w-3.5 text-[#C94726]" />Methods
            </button>
            <button onClick={() => setMediaOpen(true)} className="flex items-center gap-1.5 rounded-lg border border-[#E4E4E4] bg-white px-2.5 py-2 text-[10px] font-semibold text-[#4F4F4F] hover:border-[#C94726] hover:text-[#B83E20]">
              <ImageIcon className="h-3.5 w-3.5 text-[#C94726]" />Media
            </button>
          </div>
        </header>

        <section aria-label="Catalogue metrics" className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:mb-0 xl:grid-cols-6 xl:shrink-0 xl:gap-2">
          {metricsItems.map((item) => (
            <button
              key={item.label}
              onClick={() => selectQuickView(item.view)}
              aria-pressed={quickView === item.view}
              className={`rounded-xl border bg-white px-2.5 py-2 text-left shadow-[0_2px_8px_rgba(17,17,17,0.035)] transition-colors hover:border-[#D9C6C0] xl:flex xl:h-[56px] xl:items-center xl:gap-2 ${
                quickView === item.view ? 'border-[#C94726] ring-1 ring-[#C94726]/15' : 'border-[#E8E8E8]'
              }`}
            >
              <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-[#777777]">
                <span className="text-[#C94726]">{item.icon}</span>
                <span className="xl:min-w-0">
                  <span className="block truncate">{item.label}</span>
                  <span className="mt-0.5 block text-[9px] font-normal normal-case tracking-normal text-[#858585] xl:hidden">{item.note}</span>
                </span>
              </span>
              <span className="mt-1 block text-[23px] font-semibold leading-none tabular-nums xl:mt-0 xl:ml-auto">{item.value}</span>
            </button>
          ))}
        </section>

        <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-[#E8E8E8] bg-white px-4 py-2.5 text-[11px] text-[#666666] xl:mb-0 xl:min-h-8 xl:shrink-0 xl:gap-x-4 xl:px-3 xl:py-1.5 xl:text-[9px]">
          <span className="flex items-center gap-1.5"><HardDrive className="h-3.5 w-3.5 text-[#C94726]" />Registered local data: <strong className="text-[#222222]">{formatBytes(metrics.localDataBytes)}</strong></span>
          <span className="flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5 text-[#C94726]" />Last source check: <strong className="text-[#222222]">{formatDate(metrics.lastSourceCheck)}</strong></span>
          <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-[#C94726]" />Archive source verified ≠ product file verified</span>
        </div>

        <div className="grid items-start gap-4 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-stretch xl:gap-3">
          {filtersOpen && <Modal title="Filter source records" icon={<Filter className="h-4 w-4" />} onClose={() => setFiltersOpen(false)}>
          <div className="mb-4 flex items-center gap-2">
            <p className="text-[11px] text-[#777777]">Narrow records by mission, instrument, region, type, or verification state.</p>
            {activeFilterCount > 0 && <span className="ml-auto shrink-0 rounded-full bg-[#FDF0EC] px-2 py-1 text-[10px] font-semibold text-[#B83E20]">{activeFilterCount} active</span>}
          </div>

          <div className="grid gap-x-6 gap-y-3 md:grid-cols-2">
              <FacetGroup title={FACET_LABELS.missions} options={facets.missions} selected={draftFilters.missions} onToggle={(value) => toggleFacet('missions', value)} />
              {facets.instruments.length > 0 && <FacetGroup title={FACET_LABELS.instruments} options={facets.instruments} selected={draftFilters.instruments} onToggle={(value) => toggleFacet('instruments', value)} />}
              <FacetGroup title={FACET_LABELS.productTypes} options={facets.productTypes} selected={draftFilters.productTypes} onToggle={(value) => toggleFacet('productTypes', value)} />
              <FacetGroup title={FACET_LABELS.regions} options={facets.regions} selected={draftFilters.regions} onToggle={(value) => toggleFacet('regions', value)} />
              <FacetGroup title={FACET_LABELS.statuses} options={facets.statuses} selected={draftFilters.statuses} onToggle={(value) => toggleFacet('statuses', value)} />

              <fieldset className="border-t border-[#EFEFEF] pt-3">
                <legend className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-[#333333]"><Ruler className="h-3.5 w-3.5 text-[#C94726]" />Spatial resolution</legend>
                <input
                  type="search"
                  value={draftFilters.resolution}
                  onChange={(event) => setDraftFilters((current) => ({ ...current, resolution: event.target.value }))}
                  placeholder="Filter known resolution"
                  aria-label="Filter by spatial resolution"
                  className="w-full rounded-lg border border-[#E4E4E4] px-2.5 py-2 text-[11px] outline-none focus:border-[#C94726]"
                />
              </fieldset>

              <fieldset className="border-t border-[#EFEFEF] pt-3">
                <legend className="mb-2 text-[12px] font-semibold text-[#333333]">Format</legend>
                <select
                  value={draftFilters.formats[0] ?? ''}
                  onChange={(event) => setDraftFilters((current) => ({ ...current, formats: event.target.value ? [event.target.value] : [] }))}
                  aria-label="Filter by data format"
                  className="w-full rounded-lg border border-[#E4E4E4] bg-white px-2.5 py-2 text-[11px] outline-none focus:border-[#C94726]"
                >
                  <option value="">All / not specified</option>
                  {facets.formats.map((format) => <option key={format} value={format}>{format}</option>)}
                </select>
              </fieldset>

              <fieldset className="border-t border-[#EFEFEF] pt-3">
                <legend className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-[#777777]"><CalendarDays className="h-3.5 w-3.5" />Acquisition date</legend>
                <div className="grid grid-cols-2 gap-2">
                  <input aria-label="Acquired from" type="date" disabled={!hasAcquisitionDates} value={draftFilters.acquiredFrom} onChange={(event) => setDraftFilters((current) => ({ ...current, acquiredFrom: event.target.value }))} className="min-w-0 rounded-lg border border-[#E4E4E4] px-2 py-2 text-[10px] disabled:bg-[#F7F7F7]" />
                  <input aria-label="Acquired to" type="date" disabled={!hasAcquisitionDates} value={draftFilters.acquiredTo} onChange={(event) => setDraftFilters((current) => ({ ...current, acquiredTo: event.target.value }))} className="min-w-0 rounded-lg border border-[#E4E4E4] px-2 py-2 text-[10px] disabled:bg-[#F7F7F7]" />
                </div>
                {!hasAcquisitionDates && <p className="mt-1.5 text-[10px] leading-relaxed text-[#858585]">No acquisition dates are verified for the currently selected records.</p>}
              </fieldset>
          </div>

          <div className="mt-4 flex gap-2 border-t border-[#EFEFEF] pt-3">
              <button onClick={applyFilters} className="flex-1 rounded-xl bg-[#C94726] px-3 py-2.5 text-[11px] font-bold text-white transition-colors hover:bg-[#B33B1D]">
                Apply filters
              </button>
              <button onClick={resetFilters} className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E5E5] px-3 py-2.5 text-[11px] font-semibold text-[#5E5E5E] hover:bg-[#FAFAFA]">
                <RotateCcw className="h-3.5 w-3.5" />Reset
              </button>
          </div>
          </Modal>}

          <section className="min-w-0 rounded-2xl border border-[#E7E7E7] bg-white p-4 shadow-[0_3px_12px_rgba(17,17,17,0.035)] sm:p-5 xl:flex xl:min-h-0 xl:flex-col xl:overflow-hidden xl:p-4">
            <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between xl:shrink-0">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C94726]">Source catalogue</p>
                <h2 className="mt-0.5 text-[16px] font-bold">Records & archive collections</h2>
                <p className="mt-0.5 text-[10px] text-[#777777]">Select a record to inspect its available provenance.</p>
              </div>
              <div className="flex w-full gap-2 sm:max-w-[440px]">
                <label className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858585]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search source records…"
                    aria-label="Search data source records"
                    className="w-full rounded-xl border border-[#E4E4E4] bg-white py-2.5 pl-9 pr-3 text-[11px] outline-none focus:border-[#C94726]"
                  />
                </label>
                <button onClick={() => { setDraftFilters(appliedFilters); setFiltersOpen(true); }} className="flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E4E4E4] bg-white px-3 text-[10px] font-semibold text-[#4F4F4F] hover:border-[#C94726] hover:text-[#B83E20]">
                  <Filter className="h-3.5 w-3.5 text-[#C94726]" />Filter
                  {activeFilterCount > 0 && <span className="rounded-full bg-[#FDF0EC] px-1.5 py-0.5 text-[9px] text-[#B83E20]">{activeFilterCount}</span>}
                </button>
              </div>
            </div>

            <div className="mb-2 flex items-center justify-between border-b border-[#EEEEEE] pb-2 text-[10px] text-[#777777] xl:shrink-0">
              <span><strong className="text-[#222222]">{filteredRecords.length}</strong> matching records</span>
              {quickView !== 'all' && <button onClick={() => selectQuickView('all')} className="font-semibold text-[#B83E20] hover:underline">Clear metric filter</button>}
            </div>

            {visibleRecords.length === 0 ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center px-6 text-center">
                <Search className="mb-3 h-7 w-7 text-[#B8B8B8]" />
                <h3 className="text-[14px] font-semibold">No source records match</h3>
                <p className="mt-1 max-w-sm text-[11px] leading-relaxed text-[#777777]">Try a different search or clear some filters. The catalogue only contains records with a source-backed basis.</p>
                <button onClick={resetFilters} className="mt-3 rounded-lg border border-[#E5E5E5] px-3 py-2 text-[11px] font-semibold hover:bg-[#FAFAFA]">Reset search and filters</button>
              </div>
            ) : (
              <div className="overflow-x-auto xl:min-h-0 xl:flex-1 xl:overflow-auto">
                <table className="w-full min-w-[620px] border-collapse text-left xl:h-full xl:min-w-0 xl:table-fixed">
                  <thead>
                    <tr className="border-b border-[#EEEEEE] text-[9px] font-semibold uppercase tracking-wide text-[#858585]">
                      <th className="px-2 py-2 text-[10px]">Record</th>
                      <th className="px-2 py-2 text-[10px]">Mission / instrument</th>
                      <th className="px-2 py-2 text-[10px]">Type / region</th>
                      <th className="px-2 py-2 text-[10px]">Record status</th>
                      <th className="px-2 py-2" aria-label="Open record details" />
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRecords.map((record) => {
                      const isSelected = record.id === selectedId;
                      return (
                        <tr
                          key={record.id}
                          onClick={() => setSelectedId(record.id)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              setSelectedId(record.id);
                            }
                          }}
                          tabIndex={0}
                          aria-selected={isSelected}
                          className={`cursor-pointer border-b border-[#F0F0F0] outline-none transition-colors hover:bg-[#FCF8F6] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C94726] ${isSelected ? 'bg-[#FDF7F5]' : ''}`}
                        >
                          <td className="px-2 py-3 align-middle">
                            <div className="flex items-start gap-2.5">
                              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EEE8E5] bg-[#FDF6F3] text-[#C94726]">
                                {record.recordKind === 'product' ? <Ruler className="h-4 w-4" /> : record.recordKind === 'collection' ? <Layers className="h-4 w-4" /> : <Database className="h-4 w-4" />}
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[12px] font-semibold leading-snug text-[#222222]">{record.title}</span>
                                <span className="mt-0.5 block text-[10px] text-[#828282]">{record.recordKind === 'product' ? 'Product record' : record.recordKind === 'collection' ? 'Collection record' : 'Archive listing'}</span>
                              </span>
                            </div>
                          </td>
                          <td className="max-w-[170px] px-2 py-3 align-middle">
                            <span className="block text-[11px] font-medium leading-snug text-[#3F3F3F]">{record.mission.join(', ')}</span>
                            <span className="mt-1 block text-[10px] leading-snug text-[#858585]">{record.instruments.length ? record.instruments.join(', ') : 'Instrument not selected'}</span>
                          </td>
                          <td className="max-w-[150px] px-2 py-3 align-middle">
                            <span className="block text-[11px] text-[#3F3F3F]">{record.productType}</span>
                            <span className="mt-1 block text-[10px] leading-snug text-[#858585]">{record.region.join('; ')}</span>
                          </td>
                          <td className="px-2 py-3 align-middle">
                            <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${record.catalogMetadataStatus === 'checked' ? 'bg-[#EEF6F0] text-[#28633B]' : 'bg-[#FFF6E8] text-[#8A5A10]'}`}>
                              {record.catalogMetadataStatus === 'checked' ? 'Catalog metadata checked' : 'Product selection pending'}
                            </span>
                            <span className="mt-1 block text-[10px] text-[#858585]">{record.downloaded ? 'Downloaded' : 'Not downloaded locally'}</span>
                          </td>
                          <td className="px-2 py-3 text-right align-middle"><ChevronRight className="inline h-4 w-4 text-[#999999]" /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-2 flex items-center justify-between border-t border-[#EEEEEE] pt-2 text-[10px] text-[#777777] xl:shrink-0">
              <span>Page {page} of {pageCount}</span>
              <div className="flex gap-1">
                <button aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-[#E5E5E5] p-1.5 disabled:opacity-40"><ChevronLeft className="h-3.5 w-3.5" /></button>
                <button aria-label="Next page" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="rounded-lg border border-[#E5E5E5] p-1.5 disabled:opacity-40"><ChevronRight className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          </section>

          <aside className="min-w-0 rounded-2xl border border-[#E7E7E7] bg-white p-3.5 shadow-[0_3px_12px_rgba(17,17,17,0.035)] xl:flex xl:min-h-0 xl:flex-col xl:overflow-hidden">
            <div className="mb-3 flex shrink-0 items-center gap-2 border-b border-[#EEEEEE] pb-2.5">
              <Database className="h-4 w-4 text-[#C94726]" />
              <h2 className="text-[13px] font-bold">Selected record</h2>
            </div>

            {selectedRecord ? (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 flex-1 space-y-2 overflow-hidden">
                  <div>
                    <span className="inline-flex rounded-full border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-1 text-[8px] font-semibold uppercase tracking-wide text-[#696969]">{selectedRecord.recordKind}</span>
                    <h3 className="mt-1.5 text-[14px] font-bold leading-snug">{selectedRecord.title}</h3>
                    <p className="mt-1 text-[10px] leading-relaxed text-[#6F6F6F]">{selectedRecord.summary}</p>
                  </div>
                  <div className="rounded-xl border border-[#E8EEE8] bg-[#F8FBF8] px-2.5 py-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#315D3E]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {selectedRecord.catalogMetadataStatus === 'checked' ? 'Catalog metadata checked' : 'Archive source checked'}
                    </div>
                    <p className="mt-1 text-[9px] leading-relaxed text-[#5F6C61]">{selectedRecord.sourceVerificationEvidence}</p>
                    <p className="mt-1 text-[9px] text-[#777777]">Checked {formatDate(selectedRecord.sourceCheckedAt)} · Product file not inspected</p>
                  </div>
                  <dl className="space-y-2">
                    <InfoRow label="Mission" value={selectedRecord.mission.join(', ')} />
                    <InfoRow label="Instrument" value={selectedRecord.instruments.join(', ') || null} />
                    <InfoRow label="Region" value={selectedRecord.region.join('; ')} />
                    <InfoRow label="Spatial resolution" value={selectedRecord.spatialResolution} />
                    {selectedRecord.resolutionBasis && <p className="rounded-lg bg-[#FAFAFA] px-2 py-1.5 text-[9px] leading-relaxed text-[#6F6F6F]">{selectedRecord.resolutionBasis}</p>}
                    <InfoRow label="Product type" value={selectedRecord.productType} />
                    <InfoRow label="Archive node" value={selectedRecord.archiveNode} />
                  </dl>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {[
                      { label: 'Downloaded', complete: selectedRecord.downloaded, icon: <HardDrive className="h-3 w-3" /> },
                      { label: 'File inspected', complete: selectedRecord.productFileInspected, icon: <ShieldCheck className="h-3 w-3" /> },
                      { label: 'Processed', complete: selectedRecord.processed, icon: <Activity className="h-3 w-3" /> },
                      { label: 'Integrated', complete: selectedRecord.integrated, icon: <Layers className="h-3 w-3" /> },
                    ].map((status) => (
                      <div key={status.label} className="flex items-center justify-between gap-1 rounded-lg border border-[#EEEEEE] bg-[#FAFAFA] px-2 py-1.5">
                        <span className="flex min-w-0 items-center gap-1 text-[9px] text-[#666666]">{status.icon}<span className="truncate">{status.label}</span></span>
                        <span className={`shrink-0 text-[9px] font-semibold ${status.complete ? 'text-[#28633B]' : 'text-[#8A5A10]'}`}>{status.complete ? 'Yes' : 'No'}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-2 grid shrink-0 grid-cols-2 gap-2 border-t border-[#EEEEEE] pt-2">
                  <a href={selectedRecord.sourceUrl} target="_blank" rel="noreferrer" className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg bg-[#C94726] px-2 py-2 text-[10px] font-bold text-white hover:bg-[#B33B1D]">
                    Open source record <ExternalLink className="h-3 w-3" />
                  </a>
                  <button onClick={() => setDetailsOpen(true)} className="flex items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E4] px-2 py-2 text-[9px] font-semibold text-[#333333] hover:bg-[#FAFAFA]">
                    <FileText className="h-3 w-3" />Full details
                  </button>
                  <button onClick={() => exportProvenance(selectedRecord)} className="flex items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E4] px-2 py-2 text-[9px] font-semibold text-[#333333] hover:bg-[#FAFAFA]">
                    <FileJson className="h-3 w-3" />Export JSON
                  </button>
                  {(selectedRecord.productId || selectedRecord.collectionId) && <button onClick={() => void copyIdentifier(selectedRecord)} className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E4] px-2 py-2 text-[9px] font-semibold text-[#333333] hover:bg-[#FAFAFA]">
                    <Copy className="h-3 w-3" />Copy {selectedRecord.productId ? 'product ID' : 'collection ID'}
                  </button>}
                  {feedback && <p role="status" className="col-span-2 text-center text-[9px] text-[#686868]">{feedback}</p>}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-[#777777]">Select a source record to inspect its metadata.</p>
            )}
          </aside>
        </div>

        <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-[9px] text-[#858585] xl:mt-0 xl:shrink-0">
          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />Source links open official archive or catalog pages.</span>
          <span>Unknown values remain unavailable; archive-level checks do not verify individual files.</span>
        </footer>
      </main>

      {detailsOpen && selectedRecord && (
        <Modal title="Complete source record" icon={<FileText className="h-4 w-4" />} onClose={() => setDetailsOpen(false)}>
          <div className="space-y-4">
            <div>
              <span className="inline-flex rounded-full border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-[#696969]">{selectedRecord.recordKind}</span>
              <h3 className="mt-2 text-[18px] font-bold">{selectedRecord.title}</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#6F6F6F]">{selectedRecord.summary}</p>
            </div>
            <div className="rounded-xl border border-[#E8EEE8] bg-[#F8FBF8] p-3">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-[#315D3E]"><ShieldCheck className="h-4 w-4" />{selectedRecord.catalogMetadataStatus === 'checked' ? 'Catalog metadata checked' : 'Archive source checked'}</div>
              <p className="mt-1.5 text-[10px] leading-relaxed text-[#5F6C61]">{selectedRecord.sourceVerificationEvidence}</p>
              <p className="mt-1 text-[9px] text-[#777777]">Checked {formatDate(selectedRecord.sourceCheckedAt)} · Product file not inspected</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <section className="space-y-2 rounded-xl border border-[#EAEAEA] p-3">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#858585]">Identity & mission</h4>
                <dl className="space-y-2">
                  <InfoRow label="Mission" value={selectedRecord.mission.join(', ')} />
                  <InfoRow label="Instrument" value={selectedRecord.instruments.join(', ') || null} />
                  <InfoRow label="Product ID" value={selectedRecord.productId} />
                  <InfoRow label="Collection ID" value={selectedRecord.collectionId} />
                  <InfoRow label="Archive node" value={selectedRecord.archiveNode} />
                  <InfoRow label="Product type" value={selectedRecord.productType} />
                </dl>
              </section>
              <section className="space-y-2 rounded-xl border border-[#EAEAEA] p-3">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#858585]">Scientific metadata</h4>
                <dl className="space-y-2">
                  <InfoRow label="Acquisition / sol" value={selectedRecord.acquiredOn ? formatDate(selectedRecord.acquiredOn) : null} />
                  <InfoRow label="Region" value={selectedRecord.region.join('; ')} />
                  <InfoRow label="Spatial resolution" value={selectedRecord.spatialResolution} />
                  <InfoRow label="Resolution note" value={selectedRecord.resolutionBasis} />
                  <InfoRow label="Coordinate reference" value={selectedRecord.crs} />
                  <InfoRow label="Vertical datum" value={selectedRecord.verticalDatum} />
                  <InfoRow label="Processing level" value={selectedRecord.processingLevel} />
                  <InfoRow label="Original format" value={selectedRecord.format} />
                  <InfoRow label="Original file size" value={selectedRecord.fileSizeBytes === null ? null : formatBytes(selectedRecord.fileSizeBytes)} />
                  <InfoRow label="Licence" value={selectedRecord.license} />
                </dl>
              </section>
              <section className="space-y-2 rounded-xl border border-[#EAEAEA] p-3">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#858585]">Local availability & lineage</h4>
                <dl className="space-y-2">
                  <InfoRow label="Local file" value={selectedRecord.localPath} />
                  <InfoRow label="Downloaded" value={selectedRecord.downloaded ? formatDate(selectedRecord.downloadedAt) : 'No'} />
                  <InfoRow label="Product file inspected" value={selectedRecord.productFileInspected ? 'Yes' : 'No'} />
                  <InfoRow label="Processed / integrated" value={`${selectedRecord.processed ? 'Processed' : 'Not processed'} / ${selectedRecord.integrated ? 'Integrated' : 'Not integrated'}`} />
                </dl>
                <p className="rounded-lg bg-[#FAFAFA] px-2.5 py-2 text-[10px] leading-relaxed text-[#6F6F6F]">No local scientific preview or processed output is registered for this record. No download action is offered.</p>
              </section>
              <section className="space-y-2 rounded-xl border border-[#EAEAEA] p-3">
                <h4 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#858585]">Limitations & attribution</h4>
                <ul className="list-disc space-y-1 pl-4 text-[10px] leading-relaxed text-[#6A6A6A]">
                  {selectedRecord.knownLimitations.map((limitation) => <li key={limitation}>{limitation}</li>)}
                </ul>
                <InfoRow label="Attribution" value={selectedRecord.attribution} />
              </section>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-[#EEEEEE] pt-3">
              <a href={selectedRecord.sourceUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-lg bg-[#C94726] px-3 py-2 text-[10px] font-bold text-white hover:bg-[#B33B1D]">Open source record <ExternalLink className="h-3 w-3" /></a>
              {selectedRecord.documentationUrl && <a href={selectedRecord.documentationUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-lg border border-[#E4E4E4] px-3 py-2 text-[10px] font-semibold text-[#333333] hover:bg-[#FAFAFA]">Open documentation <ExternalLink className="h-3 w-3" /></a>}
              <button onClick={() => exportProvenance(selectedRecord)} className="flex items-center gap-1.5 rounded-lg border border-[#E4E4E4] px-3 py-2 text-[10px] font-semibold text-[#333333] hover:bg-[#FAFAFA]"><FileJson className="h-3 w-3" />Export provenance JSON</button>
            </div>
          </div>
        </Modal>
      )}

      {methodsOpen && (
        <Modal title="Methods & Formulas Registry" icon={<Activity className="h-4 w-4" />} onClose={() => setMethodsOpen(false)}>
          <p className="mb-4 rounded-xl border border-[#EFE1DB] bg-[#FDF8F6] p-3 text-[11px] leading-relaxed text-[#675E5A]">
            This registry separates documented specifications from calculations actually run. No local NASA rasters or waypoint exports were found; entries marked not executed must not be interpreted as measured or derived ANGARAK outputs.
          </p>
          <div className="space-y-3">
            {METHODS.map((method) => (
              <article key={method.name} className="rounded-xl border border-[#E9E9E9] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[13px] font-bold">{method.name}</h3>
                  <span className="rounded-full bg-[#FFF5E7] px-2 py-1 text-[9px] font-semibold text-[#8A5A10]">{method.status}</span>
                </div>
                <dl className="mt-3 grid gap-x-5 gap-y-2 text-[10px] sm:grid-cols-2">
                  <InfoRow label="Input dataset" value={method.input} />
                  <InfoRow label="Original source" value={method.source} />
                  <InfoRow label="Formula / method" value={method.method} />
                  <InfoRow label="Parameters" value={method.parameters} />
                  <InfoRow label="Output" value={method.output} />
                  <InfoRow label="Units" value={method.units} />
                  <InfoRow label="Limitations" value={method.limitations} />
                </dl>
              </article>
            ))}
          </div>
        </Modal>
      )}

      {mediaOpen && (
        <Modal title="Visual Assets & Media Transparency" icon={<ImageIcon className="h-4 w-4" />} onClose={() => setMediaOpen(false)}>
          <p className="mb-4 rounded-xl border border-[#EFE1DB] bg-[#FDF8F6] p-3 text-[11px] leading-relaxed text-[#675E5A]">
            No local scientific raster is connected as a dataset preview. The listed raster-looking files are excluded from evidence until their product lineage and processing manifests are documented. Illustrations are not NASA observations.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left">
              <thead>
                <tr className="border-b border-[#EAEAEA] text-[9px] uppercase tracking-wide text-[#858585]">
                  <th className="px-2 py-2">Workspace asset</th>
                  <th className="px-2 py-2">Type</th>
                  <th className="px-2 py-2">Provenance & permitted interpretation</th>
                </tr>
              </thead>
              <tbody>
                {MEDIA_ASSETS.map((asset) => (
                  <tr key={asset.file} className="border-b border-[#F0F0F0] align-top">
                    <td className="px-2 py-3 font-mono text-[9px] leading-relaxed text-[#333333]">{asset.file}</td>
                    <td className="px-2 py-3 text-[10px] text-[#555555]">{asset.kind}</td>
                    <td className="px-2 py-3 text-[10px] leading-relaxed text-[#6B6B6B]">{asset.provenance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[10px] text-[#777777]">No new AI-generated illustrations were created or linked to scientific products for this catalogue.</p>
        </Modal>
      )}
    </div>
  );
};

interface InfoRowProps {
  label: string;
  value: string | null;
}

const InfoRow: React.FC<InfoRowProps> = ({ label, value }) => (
  <div className="grid grid-cols-[minmax(90px,0.8fr)_minmax(0,1.2fr)] gap-2 text-[10px] leading-relaxed">
    <dt className="text-[#858585]">{label}</dt>
    <dd className="break-words text-right font-medium text-[#383838]">{value ?? 'Not available in checked source metadata'}</dd>
  </div>
);
