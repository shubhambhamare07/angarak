const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const typescript = require('typescript');

const sourcePath = path.join(__dirname, '..', '..', 'src', 'data', 'dataCatalog.ts');
const source = fs.readFileSync(sourcePath, 'utf8');
const compiled = typescript.transpileModule(source, {
  compilerOptions: { module: typescript.ModuleKind.CommonJS, target: typescript.ScriptTarget.ES2020 },
});
const catalogModule = { exports: {} };
new Function('module', 'exports', compiled.outputText)(catalogModule, catalogModule.exports);

const { DATA_CATALOG, EMPTY_CATALOG_FILTERS, filterCatalogRecords, getCatalogMetrics, getFacetValues } = catalogModule.exports;

test('catalog metrics are calculated from records and do not invent local products', () => {
  const metrics = getCatalogMetrics(DATA_CATALOG);

  assert.equal(metrics.sourceRecordsDiscovered, DATA_CATALOG.length);
  assert.equal(metrics.sourcesChecked, 5);
  assert.equal(metrics.exactProductRecordsChecked, 1);
  assert.equal(metrics.downloadedProducts, 0);
  assert.equal(metrics.processedProducts, 0);
  assert.equal(metrics.integratedProducts, 0);
  assert.equal(metrics.localDataBytes, 0);
  assert.equal(metrics.lastSourceCheck, '2026-11-14');
});

test('search matches product names, archive nodes and collection identifiers', () => {
  assert.deepEqual(
    filterCatalogRecords(DATA_CATALOG, { ...EMPTY_CATALOG_FILTERS, query: 'Gale Merged DEM' }).map(({ id }) => id),
    ['usgs-gale-merged-dem'],
  );
  assert.deepEqual(
    filterCatalogRecords(DATA_CATALOG, { ...EMPTY_CATALOG_FILTERS, query: 'urn-nasa-pds-mgs' }).map(({ id }) => id),
    ['mgs-mola-topography-bundle'],
  );
});

test('mission, instrument, region, type and status filters combine', () => {
  const results = filterCatalogRecords(DATA_CATALOG, {
    ...EMPTY_CATALOG_FILTERS,
    missions: ['Mars Global Surveyor'],
    instruments: ['MOLA'],
    productTypes: ['Global topography collection'],
    regions: ['Mars global'],
    statuses: ['Catalog metadata checked'],
  });

  assert.deepEqual(results.map(({ id }) => id), ['mgs-mola-topography-bundle']);
});

test('resolution, format and acquisition date filters use only available metadata', () => {
  assert.deepEqual(
    filterCatalogRecords(DATA_CATALOG, {
      ...EMPTY_CATALOG_FILTERS,
      resolution: '1 m grid',
    }).map(({ id }) => id),
    ['usgs-gale-merged-dem'],
  );
  assert.deepEqual(
    filterCatalogRecords(DATA_CATALOG, {
      ...EMPTY_CATALOG_FILTERS,
      acquiredFrom: '2020-01-01',
    }),
    [],
  );
  assert.deepEqual(
    filterCatalogRecords(DATA_CATALOG, {
      ...EMPTY_CATALOG_FILTERS,
      formats: ['PDS4 bundle; member formats vary'],
    }).map(({ id }) => id),
    ['mgs-mola-topography-bundle'],
  );
});

test('processing status facets expose zero-count states without fabricating records', () => {
  const facets = getFacetValues(DATA_CATALOG);

  assert.ok(facets.statuses.includes('Downloaded locally'));
  assert.ok(facets.statuses.includes('Processed locally'));
  assert.ok(facets.statuses.includes('Integrated in ANGARAK'));
  assert.deepEqual(
    filterCatalogRecords(DATA_CATALOG, {
      ...EMPTY_CATALOG_FILTERS,
      statuses: ['Downloaded locally'],
    }),
    [],
  );
});

test('empty filter state returns the full source-backed catalogue', () => {
  assert.deepEqual(filterCatalogRecords(DATA_CATALOG, EMPTY_CATALOG_FILTERS), DATA_CATALOG);
});
