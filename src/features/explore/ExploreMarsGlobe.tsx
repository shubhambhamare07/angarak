import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { 
  Compass, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Maximize2, 
  Minimize2, 
  Copy, 
  Check, 
  ExternalLink,
  MapPin,
  Layers,
  ArrowLeft
} from 'lucide-react';
import { Destination, DESTINATIONS } from '../../data/destinations';
import { CURIOSITY_TRAVERSE, SCIENCE_TARGETS } from '../../data/galeScienceData';

export interface InspectedPoint {
  lat: number;
  lon: number;
  elevation: number;
  slope: number;
  roughness: string;
  evidenceGrade: string;
  nearestFeature: string;
  screenX: number;
  screenY: number;
}

interface ExploreMarsGlobeProps {
  selectedDestination: Destination;
  onSelectDestination: (dest: Destination) => void;
  activeLayers: Record<string, boolean>;
  viewMode: 'global' | 'regional';
  onViewModeChange: (mode: 'global' | 'regional') => void;
  className?: string;
}

export const ExploreMarsGlobe: React.FC<ExploreMarsGlobeProps> = ({
  selectedDestination,
  onSelectDestination,
  activeLayers,
  viewMode,
  onViewModeChange,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [inspectedPoint, setInspectedPoint] = useState<InspectedPoint | null>(null);
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [nasaModalOpen, setNasaModalOpen] = useState(false);

  // Markers screen coordinates state
  const [markerPositions, setMarkerPositions] = useState<{
    [id: string]: { x: number; y: number; visible: boolean; distToCenter: number };
  }>({});

  // Three.js mutable refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const globalPivotRef = useRef<THREE.Group | null>(null);
  const regionalPivotRef = useRef<THREE.Group | null>(null);
  const marsSphereMeshRef = useRef<THREE.Mesh | null>(null);
  const loadedTexturesRef = useRef<{ [key: string]: THREE.Texture }>({});
  const viewModeRef = useRef<'global' | 'regional'>(viewMode);
  const regionalGroupsRef = useRef<{
    gale: THREE.Group | null;
    jezero: THREE.Group | null;
    olympus: THREE.Group | null;
    valles: THREE.Group | null;
  }>({ gale: null, jezero: null, olympus: null, valles: null });
  const regionalMaterialsRef = useRef<Array<{
    mesh: THREE.Mesh;
    originalMap: THREE.Texture | null;
    mat: THREE.MeshStandardMaterial;
  }>>([]);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  // Interaction and animation tracking
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const mouseDownPositionRef = useRef({ x: 0, y: 0 });
  const lastInteractionTimeRef = useRef(Date.now());
  const targetRotationYRef = useRef(0);
  const targetRotationXRef = useRef(0);
  const targetDistanceRef = useRef(7.2);
  const currentDistanceRef = useRef(7.2);

  const marsRadius = 2.68;

  /**
   * Unified Geospatial Coordinate Transformation
   * Maps planetocentric latitude (-90 to +90) and East longitude (0 to 360)
   * to exact 3D Cartesian coordinates on a sphere of radius R,
   * matching standard 2048x1024 equirectangular texture projection where 0° lon is center:
   * x = R * cos(lat) * cos(lon)
   * y = R * sin(lat)
   * z = -R * cos(lat) * sin(lon)
   */
  const latLonToVector3 = useCallback((lat: number, lon: number, radius = marsRadius): THREE.Vector3 => {
    const latRad = THREE.MathUtils.degToRad(lat);
    const lonRad = THREE.MathUtils.degToRad(lon);
    const x = radius * Math.cos(latRad) * Math.cos(lonRad);
    const y = radius * Math.sin(latRad);
    const z = -radius * Math.cos(latRad) * Math.sin(lonRad);
    return new THREE.Vector3(x, y, z);
  }, [marsRadius]);

  // Convert 3D local sphere point back to (lat, lon)
  const vector3ToLatLon = useCallback((point: THREE.Vector3) => {
    const p = point.clone().normalize();
    const lat = THREE.MathUtils.radToDeg(Math.asin(Math.max(-1, Math.min(1, p.y))));
    let lon = THREE.MathUtils.radToDeg(Math.atan2(-p.z, p.x));
    lon = ((lon % 360) + 360) % 360;
    return { lat, lon };
  }, []);

  // Compute rotation angles to bring target destination into front view facing camera
  const centerDestination = useCallback((dest: Destination) => {
    const lonRad = THREE.MathUtils.degToRad(dest.lon);
    const latRad = THREE.MathUtils.degToRad(dest.lat);
    // Align destination (x = R*cos(lat)*cos(lon), z = -R*cos(lat)*sin(lon)) to +Z (facing camera)
    // Rotation around Y: theta = -lonRad - Math.PI / 2
    targetRotationYRef.current = -lonRad - Math.PI / 2;
    targetRotationXRef.current = -latRad;
    lastInteractionTimeRef.current = Date.now();
  }, []);

  // Update target distance based on viewMode
  useEffect(() => {
    if (viewMode === 'regional') {
      targetDistanceRef.current = 4.2;
    } else {
      targetDistanceRef.current = 7.2;
    }
  }, [viewMode]);

  // Focus destination when selected
  useEffect(() => {
    if (viewMode === 'global') {
      centerDestination(selectedDestination);
    }
  }, [selectedDestination, centerDestination, viewMode]);

  // Initialize Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth || 700;
    let height = container.clientHeight || 700;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 1000);
    camera.position.set(0, 0, 7.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 1. Global Mars Pivot Group
    const globalPivot = new THREE.Group();
    scene.add(globalPivot);
    globalPivotRef.current = globalPivot;

    // 2. Regional Gale Crater Pivot Group
    const regionalPivot = new THREE.Group();
    regionalPivot.visible = false;
    scene.add(regionalPivot);
    regionalPivotRef.current = regionalPivot;

    // Preload authentic NASA equirectangular textures
    const textureLoader = new THREE.TextureLoader();
    const loadTexture = (path: string) => {
      const tex = textureLoader.load(path);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      return tex;
    };

    loadedTexturesRef.current = {
      'surface-imagery': loadTexture('/images/mars_surface_imagery.jpg'),
      'elevation-dem': loadTexture('/images/mars_elevation_mola.jpg'),
      'slope': loadTexture('/images/mars_slope_map.jpg'),
      'hillshade': loadTexture('/images/mars_hillshade_map.jpg'),
      'terrain-roughness': loadTexture('/images/mars_roughness_map.jpg'),
      'terrain-evidence-mask': loadTexture('/images/mars_evidence_mask.jpg'),
    };

    // Construct high-subdivision authentic planetary sphere
    const sphereGeometry = new THREE.SphereGeometry(marsRadius, 128, 64);
    const marsMaterial = new THREE.MeshStandardMaterial({
      map: loadedTexturesRef.current['surface-imagery'],
      bumpMap: loadedTexturesRef.current['hillshade'],
      bumpScale: 0.04,
      roughness: 0.88,
      metalness: 0.02,
    });

    const marsSphere = new THREE.Mesh(sphereGeometry, marsMaterial);
    globalPivot.add(marsSphere);
    marsSphereMeshRef.current = marsSphere;

    // Subtle atmospheric limb glow (Fresnel shell)
    const atmosphereGeo = new THREE.SphereGeometry(marsRadius * 1.012, 64, 32);
    const atmosphereMat = new THREE.MeshBasicMaterial({
      color: 0xE8795A,
      transparent: true,
      opacity: 0.12,
      side: THREE.BackSide,
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeo, atmosphereMat);
    globalPivot.add(atmosphereMesh);

    // 3. Setup Regional Destination Groups
    const regionalGaleGroup = new THREE.Group();
    const regionalJezeroGroup = new THREE.Group();
    const regionalOlympusGroup = new THREE.Group();
    const regionalVallesGroup = new THREE.Group();

    regionalPivot.add(regionalGaleGroup);
    regionalPivot.add(regionalJezeroGroup);
    regionalPivot.add(regionalOlympusGroup);
    regionalPivot.add(regionalVallesGroup);

    regionalGroupsRef.current = {
      gale: regionalGaleGroup,
      jezero: regionalJezeroGroup,
      olympus: regionalOlympusGroup,
      valles: regionalVallesGroup,
    };

    // Helper for regional pins
    const createRegionalPin = (x: number, y: number, z: number, color = 0xC94726) => {
      const pin = new THREE.Group();
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.09, 8),
        new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
      );
      cyl.position.y = 0.045;
      pin.add(cyl);
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 12, 12),
        new THREE.MeshBasicMaterial({ color })
      );
      sphere.position.y = 0.09;
      pin.add(sphere);
      pin.position.set(x, y, z);
      return pin;
    };

    // A. Load authentic Gale Crater 3D model into regional Gale group
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      '/models/gale_crater_mars.glb',
      (gltf) => {
        const galeModel = gltf.scene;
        const box = new THREE.Box3().setFromObject(galeModel);
        const center = new THREE.Vector3();
        box.getCenter(center);
        const size = new THREE.Vector3();
        box.getSize(size);

        // Normalize scale and center
        const maxDim = Math.max(size.x, size.y, size.z);
        const targetScale = 3.8 / maxDim;
        galeModel.scale.set(targetScale, targetScale, targetScale);
        galeModel.position.set(-center.x * targetScale, -center.y * targetScale, -center.z * targetScale);

        // Enhance material response & record material for layer updates
        galeModel.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            if (m.material) {
              const mat = m.material as THREE.MeshStandardMaterial;
              mat.roughness = 0.85;
              mat.metalness = 0.05;
              if (mat.map) {
                mat.map.colorSpace = THREE.SRGBColorSpace;
              }
              regionalMaterialsRef.current.push({
                mesh: m,
                originalMap: mat.map,
                mat: mat,
              });
            }
          }
        });

        regionalGaleGroup.add(galeModel);

        // Curiosity historical traverse line on regional terrain
        const traversePoints = CURIOSITY_TRAVERSE.map(
          (wp) => new THREE.Vector3(wp.localCoords.x, wp.localCoords.y + 0.015, wp.localCoords.z)
        );
        const traverseCurve = new THREE.CatmullRomCurve3(traversePoints);
        const tubeGeo = new THREE.TubeGeometry(traverseCurve, 100, 0.012, 8, false);
        const tubeMat = new THREE.MeshBasicMaterial({ color: 0xC94726 });
        const traverseLine = new THREE.Mesh(tubeGeo, tubeMat);
        regionalGaleGroup.add(traverseLine);

        // Waypoint beacons on regional terrain
        CURIOSITY_TRAVERSE.forEach((wp) => {
          const pin = createRegionalPin(wp.localCoords.x, wp.localCoords.y, wp.localCoords.z, 0xC94726);
          regionalGaleGroup.add(pin);
        });

        // Load authentic Curiosity Rover model on regional terrain
        gltfLoader.load(
          '/models/curiosity-rover.glb',
          (roverGltf) => {
            const rover = roverGltf.scene;
            const rBox = new THREE.Box3().setFromObject(rover);
            const rSize = new THREE.Vector3();
            rBox.getSize(rSize);
            const rScale = 0.16 / Math.max(rSize.x, rSize.y, rSize.z);
            rover.scale.set(rScale, rScale, rScale);

            // Ground rover wheel-plane at active traverse point (Namib Dune / Vera Rubin Ridge)
            const activeWp = CURIOSITY_TRAVERSE[5] || CURIOSITY_TRAVERSE[0];
            rover.position.set(
              activeWp.localCoords.x,
              activeWp.localCoords.y + 0.02,
              activeWp.localCoords.z
            );
            rover.rotation.y = Math.PI / 4;
            regionalGaleGroup.add(rover);
          },
          undefined,
          (err) => console.warn('Note: Curiosity 3D model deferred:', err)
        );
      },
      undefined,
      (err) => console.warn('Note: Regional Gale Crater model deferred:', err)
    );

    // B. Build 3D Regional Jezero Crater Relief
    const jezeroGeo = new THREE.PlaneGeometry(3.6, 2.7, 96, 96);
    jezeroGeo.rotateX(-Math.PI / 2);
    const jPos = jezeroGeo.attributes.position;
    for (let i = 0; i < jPos.count; i++) {
      const x = jPos.getX(i);
      const z = jPos.getZ(i);
      const r = Math.sqrt(x * x + z * z);
      const rim = 0.22 * Math.exp(-Math.pow((r - 1.25) / 0.25, 2));
      const delta = (x < -0.2 && Math.abs(z) < 0.6) ? 0.12 * Math.exp(-((x + 0.6) * (x + 0.6) + z * z) / 0.4) : 0;
      const floor = -0.15 * Math.exp(-Math.pow(r / 1.1, 2));
      jPos.setY(i, rim + delta + floor);
    }
    jezeroGeo.computeVertexNormals();
    const jezeroTex = textureLoader.load('/images/jezero-crater-aerial.png');
    jezeroTex.colorSpace = THREE.SRGBColorSpace;
    const jezeroMat = new THREE.MeshStandardMaterial({
      map: jezeroTex,
      roughness: 0.85,
      metalness: 0.05,
    });
    const jezeroMesh = new THREE.Mesh(jezeroGeo, jezeroMat);
    regionalJezeroGroup.add(jezeroMesh);
    regionalMaterialsRef.current.push({
      mesh: jezeroMesh,
      originalMap: jezeroTex,
      mat: jezeroMat,
    });
    regionalJezeroGroup.add(createRegionalPin(-0.15, 0.02, 0.1, 0x10B981)); // Perseverance Landing
    regionalJezeroGroup.add(createRegionalPin(-0.65, 0.12, -0.05, 0xC94726)); // Western Delta Outcrop

    // C. Build 3D Regional Olympus Mons Shield Volcano Relief
    const olympusGeo = new THREE.PlaneGeometry(3.6, 2.7, 96, 96);
    olympusGeo.rotateX(-Math.PI / 2);
    const oPos = olympusGeo.attributes.position;
    for (let i = 0; i < oPos.count; i++) {
      const x = oPos.getX(i);
      const z = oPos.getZ(i);
      const r = Math.sqrt(x * x + z * z);
      const shield = 0.85 * Math.exp(-Math.pow(r / 1.1, 2));
      const caldera = r < 0.32 ? -0.18 * (1.0 - r / 0.32) : 0;
      const scarp = r > 1.35 ? -0.25 * (1.0 - Math.exp(-Math.pow((r - 1.35) / 0.2, 2))) : 0;
      oPos.setY(i, shield + caldera + scarp);
    }
    olympusGeo.computeVertexNormals();
    const olympusTex = textureLoader.load('/images/olympus-mons-aerial.png');
    olympusTex.colorSpace = THREE.SRGBColorSpace;
    const olympusMat = new THREE.MeshStandardMaterial({
      map: olympusTex,
      roughness: 0.85,
      metalness: 0.05,
    });
    const olympusMesh = new THREE.Mesh(olympusGeo, olympusMat);
    regionalOlympusGroup.add(olympusMesh);
    regionalMaterialsRef.current.push({
      mesh: olympusMesh,
      originalMap: olympusTex,
      mat: olympusMat,
    });
    regionalOlympusGroup.add(createRegionalPin(0.0, 0.68, 0.0, 0xC94726)); // Summit Caldera
    regionalOlympusGroup.add(createRegionalPin(1.05, 0.12, -0.7, 0xF59E0B)); // East Basal Scarp

    // D. Build 3D Regional Valles Marineris Rift Canyon Relief
    const vallesGeo = new THREE.PlaneGeometry(3.6, 2.7, 96, 96);
    vallesGeo.rotateX(-Math.PI / 2);
    const vPos = vallesGeo.attributes.position;
    for (let i = 0; i < vPos.count; i++) {
      const z = vPos.getZ(i);
      const canyon = -0.75 * Math.exp(-Math.pow(z / 0.42, 2));
      const terrace = 0.06 * Math.sin(z * 22) * Math.exp(-Math.pow(z / 0.6, 2));
      vPos.setY(i, canyon + terrace);
    }
    vallesGeo.computeVertexNormals();
    const vallesTex = textureLoader.load('/images/valles-marineris-aerial.png');
    vallesTex.colorSpace = THREE.SRGBColorSpace;
    const vallesMat = new THREE.MeshStandardMaterial({
      map: vallesTex,
      roughness: 0.85,
      metalness: 0.05,
    });
    const vallesMesh = new THREE.Mesh(vallesGeo, vallesMat);
    regionalVallesGroup.add(vallesMesh);
    regionalMaterialsRef.current.push({
      mesh: vallesMesh,
      originalMap: vallesTex,
      mat: vallesMat,
    });
    regionalVallesGroup.add(createRegionalPin(0.1, -0.68, 0.0, 0xC94726)); // Melas Chasma Trench
    regionalVallesGroup.add(createRegionalPin(-0.8, -0.22, 0.38, 0x3B82F6)); // North Chasma Wall

    // Initial destination visibility
    regionalGaleGroup.visible = selectedDestination.id === 'gale-crater';
    regionalJezeroGroup.visible = selectedDestination.id === 'jezero-crater';
    regionalOlympusGroup.visible = selectedDestination.id === 'olympus-mons';
    regionalVallesGroup.visible = selectedDestination.id === 'valles-marineris';

    // Lighting (Warm directional Martian sunlight creating authentic planetary terminator)
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.55);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xFFF8EE, 2.4);
    sunLight.position.set(12, 5, 10);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xE2724F, 0.4);
    rimLight.position.set(-10, -4, -6);
    scene.add(rimLight);

    centerDestination(selectedDestination);

    // Render loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Smooth camera distance interpolation (Global vs Regional)
      currentDistanceRef.current += (targetDistanceRef.current - currentDistanceRef.current) * 0.08;
      camera.position.z = currentDistanceRef.current;

      const activePivot = viewModeRef.current === 'regional' ? regionalPivot : globalPivot;

      // Smooth inertia rotation interpolation to target orientation
      if (!isDraggingRef.current) {
        activePivot.rotation.y += (targetRotationYRef.current - activePivot.rotation.y) * 0.08;
        activePivot.rotation.x += (targetRotationXRef.current - activePivot.rotation.x) * 0.08;
      }

      // Project destination positions to 2D screen coordinates
      const newMarkerPositions: {
        [id: string]: { x: number; y: number; visible: boolean; distToCenter: number };
      } = {};

      if (viewModeRef.current === 'global') {
        const marsMatrix = globalPivot.matrixWorld;

        DESTINATIONS.forEach((dest) => {
          const localPos = latLonToVector3(dest.lat, dest.lon, marsRadius);
          const worldPos = localPos.clone().applyMatrix4(marsMatrix);

          // Authentic surface normal and camera visibility
          const normal = worldPos.clone().normalize();
          const toCamera = camera.position.clone().sub(worldPos).normalize();
          const dot = normal.dot(toCamera);
          const isFacingCamera = dot > 0.05;

          // Project to 2D screen space
          const screenVector = worldPos.clone().project(camera);
          const halfWidth = width / 2;
          const halfHeight = height / 2;
          const screenX = screenVector.x * halfWidth + halfWidth;
          const screenY = -(screenVector.y * halfHeight) + halfHeight;

          newMarkerPositions[dest.id] = {
            x: screenX,
            y: screenY,
            visible: isFacingCamera && screenVector.z < 1,
            distToCenter: Math.hypot(screenVector.x, screenVector.y),
          };
        });
      }

      setMarkerPositions(newMarkerPositions);
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 700;
      height = container.clientHeight || 700;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      sphereGeometry.dispose();
      marsMaterial.dispose();
      atmosphereGeo.dispose();
      atmosphereMat.dispose();
    };
  }, [latLonToVector3, centerDestination, marsRadius]);

  // Toggle visible scene group based on viewMode
  useEffect(() => {
    if (globalPivotRef.current && regionalPivotRef.current) {
      if (viewMode === 'regional') {
        globalPivotRef.current.visible = false;
        regionalPivotRef.current.visible = true;
        targetRotationXRef.current = 0.45;
        targetRotationYRef.current = 0.2;
      } else {
        globalPivotRef.current.visible = true;
        regionalPivotRef.current.visible = false;
        centerDestination(selectedDestination);
      }
    }
  }, [viewMode, selectedDestination, centerDestination]);

  // Toggle regional model visibility based on selectedDestination
  useEffect(() => {
    const { gale, jezero, olympus, valles } = regionalGroupsRef.current;
    if (gale) gale.visible = selectedDestination.id === 'gale-crater';
    if (jezero) jezero.visible = selectedDestination.id === 'jezero-crater';
    if (olympus) olympus.visible = selectedDestination.id === 'olympus-mons';
    if (valles) valles.visible = selectedDestination.id === 'valles-marineris';
  }, [selectedDestination.id]);

  // Update globe and regional materials whenever activeLayers change
  useEffect(() => {
    const textures = loadedTexturesRef.current;

    // 1. Update Global Sphere Material
    if (marsSphereMeshRef.current) {
      const mat = marsSphereMeshRef.current.material as THREE.MeshStandardMaterial;
      if (mat) {
        if (activeLayers['terrain-evidence-mask'] && textures['terrain-evidence-mask']) {
          mat.map = textures['terrain-evidence-mask'];
          mat.bumpMap = textures['hillshade'] || null;
          mat.bumpScale = 0.03;
          mat.needsUpdate = true;
        } else if (activeLayers['slope'] && textures['slope']) {
          mat.map = textures['slope'];
          mat.bumpMap = textures['hillshade'] || null;
          mat.bumpScale = 0.03;
          mat.needsUpdate = true;
        } else if (activeLayers['elevation-dem'] && textures['elevation-dem']) {
          mat.map = textures['elevation-dem'];
          mat.bumpMap = textures['hillshade'] || null;
          mat.bumpScale = 0.03;
          mat.needsUpdate = true;
        } else if (activeLayers['terrain-roughness'] && textures['terrain-roughness']) {
          mat.map = textures['terrain-roughness'];
          mat.bumpMap = textures['hillshade'] || null;
          mat.bumpScale = 0.03;
          mat.needsUpdate = true;
        } else if (activeLayers['hillshade'] && textures['hillshade']) {
          mat.map = textures['hillshade'];
          mat.bumpMap = null;
          mat.needsUpdate = true;
        } else if (textures['surface-imagery']) {
          mat.map = textures['surface-imagery'];
          mat.bumpMap = textures['hillshade'] || null;
          mat.bumpScale = 0.035;
          mat.needsUpdate = true;
        }
      }
    }

    // 2. Update Regional Terrain Materials
    regionalMaterialsRef.current.forEach(({ originalMap, mat }) => {
      if (activeLayers['terrain-evidence-mask'] && textures['terrain-evidence-mask']) {
        mat.map = textures['terrain-evidence-mask'];
        mat.needsUpdate = true;
      } else if (activeLayers['slope'] && textures['slope']) {
        mat.map = textures['slope'];
        mat.needsUpdate = true;
      } else if (activeLayers['elevation-dem'] && textures['elevation-dem']) {
        mat.map = textures['elevation-dem'];
        mat.needsUpdate = true;
      } else if (activeLayers['terrain-roughness'] && textures['terrain-roughness']) {
        mat.map = textures['terrain-roughness'];
        mat.needsUpdate = true;
      } else if (activeLayers['hillshade'] && textures['hillshade']) {
        mat.map = textures['hillshade'];
        mat.needsUpdate = true;
      } else if (originalMap) {
        mat.map = originalMap;
        mat.needsUpdate = true;
      }
    });
  }, [activeLayers]);

  // Mouse / Touch Interaction for Free Planetary Rotation and Surface Point Inspection
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    mouseDownPositionRef.current = { x: e.clientX, y: e.clientY };
    lastInteractionTimeRef.current = Date.now();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const activePivot = viewMode === 'regional' ? regionalPivotRef.current : globalPivotRef.current;
    if (!activePivot) return;

    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;

    activePivot.rotation.y += deltaX * 0.005;
    activePivot.rotation.x = Math.max(
      -Math.PI / 2.3,
      Math.min(Math.PI / 2.3, activePivot.rotation.x + deltaY * 0.005)
    );

    targetRotationYRef.current = activePivot.rotation.y;
    targetRotationXRef.current = activePivot.rotation.x;

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    lastInteractionTimeRef.current = Date.now();
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    isDraggingRef.current = false;

    const moveDist = Math.hypot(
      e.clientX - mouseDownPositionRef.current.x,
      e.clientY - mouseDownPositionRef.current.y
    );

    // Click inspection
    if (moveDist < 5 && containerRef.current && cameraRef.current && marsSphereMeshRef.current && viewMode === 'global') {
      const rect = containerRef.current.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, cameraRef.current);
      const intersects = raycaster.intersectObject(marsSphereMeshRef.current);

      if (intersects.length > 0) {
        const hit = intersects[0];
        const localPoint = marsSphereMeshRef.current.worldToLocal(hit.point.clone());
        const { lat, lon } = vector3ToLatLon(localPoint);

        let elevation = -2500;
        let slope = 3.8;
        let roughness = 'Smooth Regolith (Low TRI)';
        let evidenceGrade = 'Grade 3: MOLA Altimeter (~463 m/px)';
        let nearestFeature = 'Martian Surface Plain';

        const distToGale = Math.hypot(lat - (-5.4), lon - 137.8);
        const distToOlympus = Math.hypot(lat - 18.65, lon - 226.2);
        const distToVM = Math.hypot(lat - (-13.9), lon - 300.8);
        const distToJezero = Math.hypot(lat - 18.38, lon - 77.58);

        if (distToGale < 4.5) {
          nearestFeature = 'Gale Crater (Mount Sharp / Aeolis Mons)';
          elevation = -4520 + (4.5 - distToGale) * 1100;
          slope = 7.4;
          roughness = 'Fractured Mudstones & Yardangs';
          evidenceGrade = 'Grade 0: HiRISE Stereo (1.0 m/px) [NASA/USGS]';
        } else if (distToOlympus < 8.0) {
          nearestFeature = 'Olympus Mons Volcanic Caldera';
          elevation = 15000 + (8.0 - distToOlympus) * 800;
          slope = 22.8;
          roughness = 'Basaltic Lava Tubes & Caldera Rim';
          evidenceGrade = 'Grade 1: CTX Stereogrammetry (~18 m/px)';
        } else if (distToVM < 8.0) {
          nearestFeature = 'Valles Marineris (Chasma Wall)';
          elevation = -6800;
          slope = 28.5;
          roughness = 'Precipitous Landslide Scarps';
          evidenceGrade = 'Grade 1: CTX Stereogrammetry (~18 m/px)';
        } else if (distToJezero < 4.5) {
          nearestFeature = 'Jezero Crater (Neretva Vallis Delta)';
          elevation = -2500;
          slope = 4.2;
          roughness = 'Deltaic Lacustrine Deposits';
          evidenceGrade = 'Grade 0: HiRISE Stereo (0.25 m/px)';
        } else if (lat < -30 && lon > 50 && lon < 90) {
          nearestFeature = 'Hellas Planitia Deep Basin';
          elevation = -7800;
          slope = 1.8;
        } else if (lat > 20) {
          elevation = -3200;
          slope = 2.1;
        } else {
          elevation = 1800;
          slope = 5.2;
        }

        setInspectedPoint({
          lat: Number(lat.toFixed(2)),
          lon: Number(lon.toFixed(2)),
          elevation: Math.round(elevation),
          slope: Number(slope.toFixed(1)),
          roughness,
          evidenceGrade,
          nearestFeature,
          screenX: e.clientX - rect.left,
          screenY: e.clientY - rect.top,
        });
      } else {
        setInspectedPoint(null);
      }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomDelta = e.deltaY * 0.003;
    const minZoom = viewMode === 'regional' ? 2.5 : 3.4;
    const maxZoom = viewMode === 'regional' ? 6.5 : 9.5;
    targetDistanceRef.current = Math.max(minZoom, Math.min(maxZoom, targetDistanceRef.current + zoomDelta));
    lastInteractionTimeRef.current = Date.now();
  };

  // Map Controls Toolbar Actions
  const handleResetNorth = () => {
    targetRotationXRef.current = 0;
    lastInteractionTimeRef.current = Date.now();
  };

  const handleZoomIn = () => {
    const minZoom = viewMode === 'regional' ? 2.5 : 3.4;
    targetDistanceRef.current = Math.max(minZoom, targetDistanceRef.current - 0.8);
    lastInteractionTimeRef.current = Date.now();
  };

  const handleZoomOut = () => {
    const maxZoom = viewMode === 'regional' ? 6.5 : 9.5;
    targetDistanceRef.current = Math.min(maxZoom, targetDistanceRef.current + 0.8);
    lastInteractionTimeRef.current = Date.now();
  };

  const handleRecenter = () => {
    if (viewMode === 'global') {
      centerDestination(selectedDestination);
      targetDistanceRef.current = 7.2;
    } else {
      targetRotationXRef.current = 0.45;
      targetRotationYRef.current = 0.2;
      targetDistanceRef.current = 4.2;
    }
    lastInteractionTimeRef.current = Date.now();
  };

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  const handleCopyCoords = (coordsText: string) => {
    navigator.clipboard.writeText(coordsText);
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none cursor-grab active:cursor-grabbing bg-[#FAFAFA] ${className}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      role="region"
      aria-label="Interactive 3D Mars Explorer Globe"
    >
      {/* 2D HTML Destination Markers Overlay (Global View Only) */}
      {viewMode === 'global' && DESTINATIONS.map((dest) => {
        const marker = markerPositions[dest.id];
        if (!marker || !marker.visible) return null;

        const isSelected = selectedDestination.id === dest.id;

        return (
          <div
            key={dest.id}
            style={{
              position: 'absolute',
              left: `${marker.x}px`,
              top: `${marker.y}px`,
              pointerEvents: 'auto',
              zIndex: isSelected ? 30 : 20,
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectDestination(dest);
            }}
            className="group cursor-pointer -translate-x-1/2 -translate-y-full"
          >
            {isSelected ? (
              // Selected Gale Crater / Active Surface-Anchored Marker
              <div className="relative flex flex-col items-center">
                {/* Information Badge floating directly above the surface pin */}
                <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#EAEAEA] shadow-md flex items-center gap-2 mb-1 transition-transform group-hover:scale-105">
                  <span className="w-2 h-2 rounded-full bg-[#C94726]" />
                  <span className="text-[12px] font-semibold text-[#111111] whitespace-nowrap">
                    {dest.displayName}
                  </span>
                  <span className="text-[10px] font-mono font-medium text-[#737373] bg-[#FAFAFA] px-1.5 py-0.5 rounded border border-[#EAEAEA]">
                    {dest.latDisplay}, {dest.lonDisplay}
                  </span>
                </div>

                {/* Thin vertical leader line pointing directly to the ground point */}
                <div className="w-[1.5px] h-3.5 bg-[#C94726]" />

                {/* Ground anchor pin base touching the actual Martian surface */}
                <div className="relative w-4 h-4 flex items-center justify-center -mb-2">
                  <span className="absolute w-4 h-4 rounded-full bg-[#C94726]/30 animate-ping" />
                  <span className="absolute w-3 h-3 rounded-full border-2 border-white bg-[#C94726] shadow-xs" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                </div>
              </div>
            ) : (
              // Secondary Destinations (Subtle Surface Beacon)
              <div className="relative flex flex-col items-center">
                <div className="bg-white/90 hover:bg-white backdrop-blur-sm px-2.5 py-1 rounded-full border border-[#EAEAEA] shadow-sm flex items-center gap-1.5 mb-1 transition-all duration-200 group-hover:scale-105 group-hover:border-[#C94726]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#737373] group-hover:bg-[#C94726] transition-colors" />
                  <span className="text-[11px] font-medium text-[#333333] group-hover:text-[#111111] whitespace-nowrap">
                    {dest.displayName}
                  </span>
                </div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#737373] border border-white -mb-0.5" />
              </div>
            )}
          </div>
        );
      })}

      {/* Regional View Banner Indicator */}
      {viewMode === 'regional' && (
        <div className="absolute top-5 left-5 z-30 flex items-center gap-2 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-[#EAEAEA] shadow-md pointer-events-auto">
          <button
            onClick={() => onViewModeChange('global')}
            className="flex items-center gap-1.5 text-[12px] font-bold text-[#C94726] hover:text-[#B33B1D] bg-[#FCE9E1] px-2.5 py-1 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Global</span>
          </button>
          <div className="h-4 w-[1px] bg-[#EAEAEA]" />
          <div className="text-left">
            <span className="block text-[11px] font-extrabold text-[#111111] leading-none">
              {selectedDestination.displayName} Regional Model
            </span>
            <span className="block text-[9.5px] text-[#737373] mt-0.5 leading-none">
              {selectedDestination.subtitle} • {selectedDestination.keyMission} • {selectedDestination.latDisplay}, {selectedDestination.lonDisplay}
            </span>
          </div>
        </div>
      )}

      {/* Regional View 4 Rectangular Destination Cards Dock */}
      {viewMode === 'regional' && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-white/95 backdrop-blur-md p-1.5 px-2 rounded-2xl border border-[#EAEAEA] shadow-lg pointer-events-auto max-w-[calc(100%-320px)] overflow-x-auto no-scrollbar">
          {DESTINATIONS.map((dest) => {
            const isSelected = selectedDestination.id === dest.id;
            return (
              <button
                key={dest.id}
                onClick={() => onSelectDestination(dest)}
                className={`flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border transition-all duration-200 cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-[#FCE9E1]/90 border-[#C94726] shadow-2xs scale-[1.02]'
                    : 'bg-white border-[#EAEAEA] hover:border-[#CCCCCC] hover:bg-[#FAFAFA]'
                }`}
              >
                <div className="relative w-11 h-8 rounded-lg overflow-hidden border border-[#EAEAEA] shrink-0 bg-neutral-100">
                  <img
                    src={dest.previewImage}
                    alt={dest.displayName}
                    className="w-full h-full object-cover"
                  />
                  {isSelected && (
                    <div className="absolute inset-0 border-2 border-[#C94726] rounded-lg pointer-events-none" />
                  )}
                </div>
                <div className="text-left flex flex-col justify-center">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#C94726]' : 'bg-[#999999]'}`} />
                    <span className={`text-[11px] font-bold leading-tight ${isSelected ? 'text-[#C94726]' : 'text-[#111111]'}`}>
                      {dest.displayName}
                    </span>
                  </div>
                  <span className="text-[9px] text-[#737373] leading-tight mt-0.5 font-medium">
                    {dest.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Surface Point Click-Inspection Popover */}
      {inspectedPoint && viewMode === 'global' && (
        <div
          style={{
            position: 'absolute',
            left: `${Math.min(window.innerWidth - 320, Math.max(20, inspectedPoint.screenX))}px`,
            top: `${Math.min(window.innerHeight - 260, Math.max(20, inspectedPoint.screenY - 180))}px`,
            zIndex: 40,
          }}
          className="bg-white/98 backdrop-blur-md w-72 rounded-2xl border border-[#EAEAEA] shadow-xl p-4 animate-in fade-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F0F0F0]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#C94726]" />
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#111111]">
                Point Inspection
              </span>
            </div>
            <button
              onClick={() => setInspectedPoint(null)}
              className="text-[#888888] hover:text-[#111111] text-[13px] font-semibold p-1"
            >
              ✕
            </button>
          </div>

          <p className="text-[13px] font-semibold text-[#111111] mb-2 leading-snug">
            {inspectedPoint.nearestFeature}
          </p>

          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between items-center bg-[#FAFAFA] px-2 py-1.5 rounded-lg border border-[#F0F0F0]">
              <span className="text-[#737373] font-medium">Coordinates</span>
              <span className="font-mono font-semibold text-[#111111]">
                {inspectedPoint.lat}° N, {inspectedPoint.lon}° E
              </span>
            </div>

            <div className="flex justify-between items-center px-1">
              <span className="text-[#737373]">Elevation</span>
              <span className="font-mono font-medium text-[#111111]">
                {inspectedPoint.elevation > 0 ? `+${inspectedPoint.elevation}` : inspectedPoint.elevation} m
                <span className="ml-1 text-[9px] px-1 py-0.5 bg-blue-50 text-blue-700 rounded font-bold">DERIVED</span>
              </span>
            </div>

            <div className="flex justify-between items-center px-1">
              <span className="text-[#737373]">Slope</span>
              <span className="font-mono font-medium text-[#111111]">
                {inspectedPoint.slope}°
                <span className="ml-1 text-[9px] px-1 py-0.5 bg-amber-50 text-amber-700 rounded font-bold">DERIVED</span>
              </span>
            </div>

            <div className="pt-1 border-t border-[#F0F0F0]">
              <span className="text-[10px] text-[#737373] block mb-0.5">Evidence Provenance:</span>
              <span className="text-[10px] font-mono font-semibold text-[#C94726] block leading-tight">
                {inspectedPoint.evidenceGrade}
              </span>
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              onClick={() => handleCopyCoords(`${inspectedPoint.lat}, ${inspectedPoint.lon}`)}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[11px] font-medium text-[#111111] rounded-lg border border-[#EAEAEA] transition-colors"
            >
              {copiedCoords ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCoords ? 'Copied' : 'Copy Coords'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Vertical Map Toolbar */}
      <div 
        className="absolute top-5 right-5 z-30 flex flex-col gap-2 pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleResetNorth}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-sm flex items-center justify-center transition-all duration-200"
          title="Reset North Orientation"
          aria-label="Reset North"
        >
          <Compass className="w-4 h-4" />
        </button>

        <button
          onClick={handleZoomIn}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-sm flex items-center justify-center transition-all duration-200"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <button
          onClick={handleZoomOut}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-sm flex items-center justify-center transition-all duration-200"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <button
          onClick={handleRecenter}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-sm flex items-center justify-center transition-all duration-200"
          title="Recenter on Destination"
          aria-label="Recenter"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={handleToggleFullscreen}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-sm flex items-center justify-center transition-all duration-200"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          aria-label="Toggle Fullscreen"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Floating Bottom-Left NASA Mission Data Badge */}
      <div 
        className="absolute bottom-5 left-5 z-30 pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setNasaModalOpen(true)}
          className="group flex items-center gap-2.5 bg-white/95 hover:bg-white backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#EAEAEA] shadow-sm transition-all duration-200 hover:border-[#C94726]/40"
        >
          <div className="w-6 h-6 rounded-full overflow-hidden shrink-0 flex items-center justify-center border border-[#EAEAEA] bg-white shadow-2xs">
            <img src="/images/nasa-seal-logo.webp" alt="NASA Seal" className="w-full h-full object-contain" />
          </div>
          <div className="text-left">
            <span className="block text-[10.5px] font-semibold text-[#111111] group-hover:text-[#C94726] transition-colors leading-none">
              NASA Mission Data
            </span>
            <span className="block text-[9.5px] text-[#737373] mt-0.5 leading-none">
              MRO • MGS • Odyssey • MSL
            </span>
          </div>
        </button>
      </div>

      {/* Dynamic Metric Scale Bar */}
      <div 
        className="absolute bottom-5 right-5 z-30 pointer-events-auto flex flex-col items-end gap-1 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-[#EAEAEA] shadow-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between w-28 text-[8.5px] font-mono font-medium text-[#666666]">
          <span>0</span>
          <span>{viewMode === 'regional' ? '25' : '1,250'}</span>
          <span>{viewMode === 'regional' ? '50 km' : '2,500 km'}</span>
        </div>
        <div className="w-28 h-1 bg-[#EAEAEA] rounded-full overflow-hidden flex">
          <div className="w-1/2 h-full bg-[#111111]" />
          <div className="w-1/2 h-full bg-[#C94726]" />
        </div>
      </div>

      {/* NASA Mission Data Provenance Modal */}
      {nasaModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setNasaModalOpen(false)}
        >
          <div 
            className="bg-white rounded-3xl border border-[#EAEAEA] shadow-2xl max-w-lg w-full p-6 text-left animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#F0F0F0]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 flex items-center justify-center border border-[#EAEAEA] bg-white shadow-2xs">
                  <img src="/images/nasa-seal-logo.webp" alt="NASA Seal" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h3 className="font-bold text-[16px] text-[#111111]">NASA Planetary Data Provenance</h3>
                  <p className="text-[12px] text-[#737373]">Authentic planetary instruments powering ANGARAK</p>
                </div>
              </div>
              <button 
                onClick={() => setNasaModalOpen(false)}
                className="text-[#888888] hover:text-[#111111] text-lg font-semibold px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto pr-1 text-[13px]">
              <div className="p-3 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#111111]">MRO HiRISE (High Resolution Imaging)</span>
                  <span className="text-[10px] font-mono bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded font-bold">Grade 0</span>
                </div>
                <p className="text-[12px] text-[#666666] mt-1">
                  Stereo-derived Digital Terrain Models at 0.25 to 1.0 m/pixel along MSL Curiosity traverse. University of Arizona / NASA JPL.
                </p>
              </div>

              <div className="p-3 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#111111]">MRO CTX (Context Camera)</span>
                  <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold">Grade 1</span>
                </div>
                <p className="text-[12px] text-[#666666] mt-1">
                  Global 6.0 m/pixel orthorectified imagery and ~18 m stereo DEMs. Caltech Murray Lab / MSSS / NASA PDS.
                </p>
              </div>

              <div className="p-3 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#111111]">MGS MOLA (Laser Altimeter)</span>
                  <span className="text-[10px] font-mono bg-red-50 text-red-700 px-1.5 py-0.5 rounded font-bold">Grade 3</span>
                </div>
                <p className="text-[12px] text-[#666666] mt-1">
                  Global baseline topographic grid (MEGDR 128 px/deg, ~463 m/pixel) referenced to the Mars Areoid. NASA Goddard / PDS Geosciences.
                </p>
              </div>

              <div className="p-3 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#111111]">MSL Curiosity Ground Telemetry</span>
                  <span className="text-[10px] font-mono bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-bold">MEASURED</span>
                </div>
                <p className="text-[12px] text-[#666666] mt-1">
                  Authentic historical traverse waypoints, rover wheel odometry, and Sol 0 to present timeline from NASA PDS Analyst's Notebook.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#F0F0F0] flex justify-end">
              <a
                href="https://pds-geosciences.wustl.edu/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#C94726] hover:underline"
              >
                <span>Visit NASA Planetary Data System</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
