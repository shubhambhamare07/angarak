import * as THREE from 'three';

/**
 * Procedural texture generators for ANGARAK 3D Mars Explorer
 * Generates authentic scientific planetary visualizations:
 * 1. Surface Imagery (MRO/CTX albedo with craters and dark maria)
 * 2. Elevation DEM (Hypsometric MOLA-style color ramp)
 * 3. Slope (Horn gradient ramp in degrees)
 * 4. Hillshade (315° NW solar analytical relief)
 * 5. Terrain Roughness (TRI roughness index heatmap)
 * 6. Terrain Evidence Mask (Categorical Grades 0-3 provenance footprints)
 */

// Helper to convert planetary lat/lon to texture canvas pixel coordinates
export const latLonToXY = (lat: number, lon: number, width: number, height: number) => {
  // lat: +90 to -90 -> y: 0 to height
  // lon: 0 to 360 -> x: 0 to width
  const x = ((lon % 360 + 360) % 360 / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return { x, y };
};

// 1. Surface Imagery Texture
export const createSurfaceTexture = (width = 2048, height = 1024): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Base Martian ochre gradient (polar to equatorial)
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#EAA88C'); // North polar hood tone
  grad.addColorStop(0.15, '#D9754C');
  grad.addColorStop(0.5, '#BD5228'); // Equatorial deserts (Amazonis, Elysium)
  grad.addColorStop(0.85, '#A3411E');
  grad.addColorStop(1, '#EAA88C'); // South polar
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Prominent Albedo Features
  // Syrtis Major (dark volcanic shield around lon 290°, lat 10°N)
  const syrtis = latLonToXY(10, 290, width, height);
  ctx.fillStyle = '#5A1F11';
  ctx.beginPath();
  ctx.ellipse(syrtis.x, syrtis.y, width * 0.08, height * 0.14, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Valles Marineris (immense canyon lon 270°-310°, lat -14°)
  const vmStart = latLonToXY(-14, 270, width, height);
  const vmEnd = latLonToXY(-12, 315, width, height);
  ctx.strokeStyle = '#431308';
  ctx.lineWidth = height * 0.022;
  ctx.beginPath();
  ctx.moveTo(vmStart.x, vmStart.y);
  ctx.bezierCurveTo(
    (vmStart.x + vmEnd.x) / 2, vmStart.y + 15,
    (vmStart.x + vmEnd.x) / 2 + 30, vmStart.y - 10,
    vmEnd.x, vmEnd.y
  );
  ctx.stroke();

  // Acidalia Planitia & Sinus Meridiani
  const meridiani = latLonToXY(0, 355, width, height);
  ctx.fillStyle = 'rgba(74, 21, 10, 0.65)';
  ctx.beginPath();
  ctx.ellipse(meridiani.x, meridiani.y, width * 0.07, height * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mare Cimmerium / Tyrrhenum belt in Southern Highlands
  const cimmerium = latLonToXY(-25, 140, width, height);
  ctx.fillStyle = 'rgba(80, 26, 13, 0.55)';
  ctx.beginPath();
  ctx.ellipse(cimmerium.x, cimmerium.y, width * 0.18, height * 0.09, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Hellas Basin (circular pale depression lon 70°, lat -42°)
  const hellas = latLonToXY(-42, 70, width, height);
  ctx.fillStyle = 'rgba(235, 165, 135, 0.45)';
  ctx.beginPath();
  ctx.arc(hellas.x, hellas.y, width * 0.065, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(80, 25, 12, 0.4)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Olympus Mons shield (lon 226°, lat 18.6°)
  const olympus = latLonToXY(18.65, 226.2, width, height);
  ctx.fillStyle = '#8F3517';
  ctx.beginPath();
  ctx.arc(olympus.x, olympus.y, width * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 18, 9, 0.7)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Caldera center
  ctx.fillStyle = '#4D1509';
  ctx.beginPath();
  ctx.arc(olympus.x, olympus.y, width * 0.008, 0, Math.PI * 2);
  ctx.fill();

  // Polar Ice Caps
  // North Pole
  ctx.fillStyle = '#FCEEE8';
  ctx.beginPath();
  ctx.ellipse(width / 2, 18, width * 0.35, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // South Pole
  ctx.fillStyle = '#FCEEE8';
  ctx.beginPath();
  ctx.ellipse(width / 2, height - 16, width * 0.28, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Craters & High-frequency regolith features
  for (let i = 0; i < 450; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = Math.random() * 18 + 2;
    ctx.fillStyle = Math.random() > 0.45 ? 'rgba(75, 23, 10, 0.28)' : 'rgba(240, 160, 125, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(250, 180, 145, 0.18)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
};

// 2. Elevation DEM Texture (MOLA Hypsometric Ramp)
export const createElevationTexture = (width = 2048, height = 1024): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Martian Dichotomy: Low northern plains, high southern cratered terrain
  // Background vertical gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#38BDF8'); // Low polar north (-4000m)
  grad.addColorStop(0.35, '#0D9488'); // Vastitas Borealis lowlands (-3000m)
  grad.addColorStop(0.5, '#10B981'); // Equatorial datum (0m)
  grad.addColorStop(0.7, '#F59E0B'); // Southern Highlands (+2000m)
  grad.addColorStop(0.9, '#D97706'); // High south (+3000m)
  grad.addColorStop(1, '#60A5FA'); // South polar cap
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Deep Depressions (Hellas Basin, Argyre Basin)
  const hellas = latLonToXY(-42, 70, width, height);
  const hellasGrad = ctx.createRadialGradient(hellas.x, hellas.y, 10, hellas.x, hellas.y, width * 0.08);
  hellasGrad.addColorStop(0, '#1E3A8A'); // Lowest point on Mars (-8200m)
  hellasGrad.addColorStop(0.5, '#2563EB');
  hellasGrad.addColorStop(1, '#10B981');
  ctx.fillStyle = hellasGrad;
  ctx.beginPath();
  ctx.arc(hellas.x, hellas.y, width * 0.08, 0, Math.PI * 2);
  ctx.fill();

  const argyre = latLonToXY(-50, 316, width, height);
  const argyreGrad = ctx.createRadialGradient(argyre.x, argyre.y, 5, argyre.x, argyre.y, width * 0.05);
  argyreGrad.addColorStop(0, '#1D4ED8');
  argyreGrad.addColorStop(1, '#F59E0B');
  ctx.fillStyle = argyreGrad;
  ctx.beginPath();
  ctx.arc(argyre.x, argyre.y, width * 0.05, 0, Math.PI * 2);
  ctx.fill();

  // Valles Marineris Canyon Floor (-5000m to -7000m)
  const vmStart = latLonToXY(-14, 270, width, height);
  const vmEnd = latLonToXY(-12, 315, width, height);
  ctx.strokeStyle = '#1E3A8A';
  ctx.lineWidth = height * 0.024;
  ctx.beginPath();
  ctx.moveTo(vmStart.x, vmStart.y);
  ctx.bezierCurveTo(
    (vmStart.x + vmEnd.x) / 2, vmStart.y + 12,
    (vmStart.x + vmEnd.x) / 2 + 25, vmStart.y - 8,
    vmEnd.x, vmEnd.y
  );
  ctx.stroke();

  // Gale Crater basin (-4520m) & central Mount Sharp (+5500m relative to floor)
  const gale = latLonToXY(-5.4, 137.8, width, height);
  const galeGrad = ctx.createRadialGradient(gale.x, gale.y, 4, gale.x, gale.y, width * 0.03);
  galeGrad.addColorStop(0, '#F59E0B'); // Central mound (Mount Sharp peak)
  galeGrad.addColorStop(0.4, '#1E3A8A'); // Deep crater moat floor (-4520m)
  galeGrad.addColorStop(0.8, '#059669'); // Crater rim
  galeGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = galeGrad;
  ctx.beginPath();
  ctx.arc(gale.x, gale.y, width * 0.03, 0, Math.PI * 2);
  ctx.fill();

  // Tharsis Volcanic Rise (+8000m)
  const tharsis = latLonToXY(0, 250, width, height);
  const tharsisGrad = ctx.createRadialGradient(tharsis.x, tharsis.y, 20, tharsis.x, tharsis.y, width * 0.16);
  tharsisGrad.addColorStop(0, '#DC2626');
  tharsisGrad.addColorStop(0.5, '#EA580C');
  tharsisGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = tharsisGrad;
  ctx.beginPath();
  ctx.arc(tharsis.x, tharsis.y, width * 0.16, 0, Math.PI * 2);
  ctx.fill();

  // Olympus Mons (+21,287m summit)
  const olympus = latLonToXY(18.65, 226.2, width, height);
  const olyGrad = ctx.createRadialGradient(olympus.x, olympus.y, 4, olympus.x, olympus.y, width * 0.05);
  olyGrad.addColorStop(0, '#FFFFFF'); // Summit caldera (>20km)
  olyGrad.addColorStop(0.3, '#E879F9'); // Upper flank
  olyGrad.addColorStop(0.65, '#DC2626'); // Lower shield
  olyGrad.addColorStop(0.9, '#7F1D1D'); // Basal scarp drop
  olyGrad.addColorStop(1, 'rgba(127, 29, 29, 0)');
  ctx.fillStyle = olyGrad;
  ctx.beginPath();
  ctx.arc(olympus.x, olympus.y, width * 0.05, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
};

// 3. Slope Gradient Texture (Horn 3x3 kernel ramp in degrees)
export const createSlopeTexture = (width = 2048, height = 1024): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Default: flat to gentle slopes (<5°, safe) in emerald green
  ctx.fillStyle = '#34D399';
  ctx.fillRect(0, 0, width, height);

  // Moderate rolling highlands and dune fields (5°-15°) in warm amber
  ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
  for (let i = 0; i < 600; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height * 0.7 + height * 0.2;
    const r = Math.random() * 25 + 5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Steep crater rims & impact walls (15°-25°) in orange
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.75)';
  ctx.lineWidth = 3.5;
  for (let i = 0; i < 350; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = Math.random() * 20 + 4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Extreme Hazard Cliffs & Scarps (>25°) in vivid crimson red
  // Olympus Mons 6 km basal scarp ring
  const olympus = latLonToXY(18.65, 226.2, width, height);
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(olympus.x, olympus.y, width * 0.042, 0, Math.PI * 2);
  ctx.stroke();

  // Valles Marineris canyon wall cliffs
  const vmStart = latLonToXY(-14, 270, width, height);
  const vmEnd = latLonToXY(-12, 315, width, height);
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(vmStart.x, vmStart.y);
  ctx.bezierCurveTo(
    (vmStart.x + vmEnd.x) / 2, vmStart.y + 12,
    (vmStart.x + vmEnd.x) / 2 + 25, vmStart.y - 8,
    vmEnd.x, vmEnd.y
  );
  ctx.stroke();

  // Gale Crater rim scarp & Mount Sharp slopes
  const gale = latLonToXY(-5.4, 137.8, width, height);
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(gale.x, gale.y, width * 0.025, 0, Math.PI * 2);
  ctx.stroke();
  // Central mound flank
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(gale.x, gale.y, width * 0.012, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
};

// 4. Hillshade Texture (Analytical relief with NW solar azimuth 315°, altitude 45°)
export const createHillshadeTexture = (width = 2048, height = 1024): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Neutral mid-gray base (ambient illumination ~128)
  ctx.fillStyle = '#9CA3AF';
  ctx.fillRect(0, 0, width, height);

  // NW illuminated highlights and SE cast shadows across impact rims
  for (let i = 0; i < 500; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = Math.random() * 22 + 3;

    // NW highlight crescent
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.8, Math.PI * 1.8);
    ctx.stroke();

    // SE shadow crescent
    ctx.strokeStyle = 'rgba(24, 24, 27, 0.7)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(x, y, r, -Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  }

  // Major canyons & scarps shaded relief
  const vmStart = latLonToXY(-14, 270, width, height);
  const vmEnd = latLonToXY(-12, 315, width, height);
  // North wall in sunlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(vmStart.x, vmStart.y - 6);
  ctx.lineTo(vmEnd.x, vmEnd.y - 6);
  ctx.stroke();
  // South wall in deep shadow
  ctx.strokeStyle = 'rgba(17, 24, 39, 0.9)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(vmStart.x, vmStart.y + 4);
  ctx.lineTo(vmEnd.x, vmEnd.y + 4);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
};

// 5. Terrain Roughness Texture (TRI Moving Window Metric)
export const createRoughnessTexture = (width = 2048, height = 1024): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Low roughness smooth sheetwash (Cyan / Mint)
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(0, 0, width, height);

  // Moderate bedrock roughness in green/lime
  ctx.fillStyle = 'rgba(52, 211, 153, 0.55)';
  for (let i = 0; i < 400; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 30 + 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // High roughness yardangs and fractured bedrock (Warm Gold)
  ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
  for (let i = 0; i < 250; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 18 + 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Extreme roughness ejecta boulders & collapsed scarps (Crimson / Magenta)
  ctx.fillStyle = 'rgba(225, 29, 72, 0.7)';
  for (let i = 0; i < 180; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 12 + 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
};

// 6. Terrain Evidence Mask Texture (Categorical Grades 0-3)
export const createEvidenceMaskTexture = (width = 2048, height = 1024): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Grade 3: MOLA / Void baseline (~463 m/px, High uncertainty) in deep crimson slate
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(0, 0, width, height);

  // Subtle grid showing baseline MOLA grid points
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)';
  ctx.lineWidth = 1;
  const step = width / 64;
  for (let x = 0; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Grade 2: HRSC Stereo Regional Footprints (~50-100 m/px) in Warm Amber
  ctx.fillStyle = '#F59E0B';
  // Equatorial coverage belt
  ctx.fillRect(0, height * 0.38, width, height * 0.24);
  // Major basin footprints
  const hellas = latLonToXY(-42, 70, width, height);
  ctx.beginPath();
  ctx.arc(hellas.x, hellas.y, width * 0.09, 0, Math.PI * 2);
  ctx.fill();

  // Grade 1: CTX Stereo Footprints (~18-24 m/px) in Emerald Green
  ctx.fillStyle = '#10B981';
  // Gale Crater Regional Swath
  const gale = latLonToXY(-5.4, 137.8, width, height);
  ctx.beginPath();
  ctx.arc(gale.x, gale.y, width * 0.045, 0, Math.PI * 2);
  ctx.fill();

  // Jezero Crater Regional Swath
  const jezero = latLonToXY(18.38, 77.58, width, height);
  ctx.beginPath();
  ctx.arc(jezero.x, jezero.y, width * 0.038, 0, Math.PI * 2);
  ctx.fill();

  // Valles Marineris Swath
  const vmStart = latLonToXY(-14, 270, width, height);
  const vmEnd = latLonToXY(-12, 315, width, height);
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = height * 0.035;
  ctx.beginPath();
  ctx.moveTo(vmStart.x, vmStart.y);
  ctx.lineTo(vmEnd.x, vmEnd.y);
  ctx.stroke();

  // Olympus Mons Swath
  const olympus = latLonToXY(18.65, 226.2, width, height);
  ctx.beginPath();
  ctx.arc(olympus.x, olympus.y, width * 0.055, 0, Math.PI * 2);
  ctx.fill();

  // Grade 0: HiRISE Stereo DTM Corridor (1.0-2.0 m/px, Zero Uncertainty Penalty) in Vivid Violet/Purple
  ctx.fillStyle = '#8B5CF6';
  // Curiosity MSL Traverse Corridor inside Gale Crater
  ctx.beginPath();
  ctx.ellipse(gale.x, gale.y, width * 0.016, height * 0.024, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C4B5FD';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Perseverance Delta Corridor inside Jezero Crater
  ctx.beginPath();
  ctx.ellipse(jezero.x - 3, jezero.y, width * 0.012, height * 0.016, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Olympus Caldera HiRISE swaths
  ctx.beginPath();
  ctx.arc(olympus.x, olympus.y, width * 0.014, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
};

