import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { 
  Compass, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Maximize2, 
  Minimize2, 
  Layers, 
  MapPin, 
  Flag,
  Mountain,
  FlaskConical,
  Eye,
  Camera,
  Navigation,
  Footprints,
  Radio,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { ScienceTarget, TraverseWaypoint, PlannedRoute, CURIOSITY_TRAVERSE } from '../../data/galeScienceData';
import { sampleTerrain, localCoordsToLatLon } from '../planner/routingEngine';

export interface InspectedPointData {
  lat: number;
  lon: number;
  elevation: number;
  slope: number;
  roughness: number;
  evidenceGrade: string;
  sourceProduct: string;
  x?: number;
  y?: number;
  z?: number;
}

export interface MissionTelemetryData {
  lat: number;
  lon: number;
  elevationM: number;
  slopeDeg: number;
  roughness: number;
  evidenceGrade: string;
  distanceWalked: number;
  heading: number;
  isMoving: boolean;
  isSprinting: boolean;
  nearestTarget: ScienceTarget | null;
  astronautCoords: { x: number; y: number; z: number };
}

interface GaleCrater3DViewerProps {
  // Active layer states
  activeLayers?: Record<string, boolean>;
  layerOpacity?: Record<string, number>;
  // Science targets overlay
  scienceTargets?: ScienceTarget[];
  selectedTarget?: ScienceTarget | null;
  onSelectTarget?: (target: ScienceTarget) => void;
  // Mission Planner routes overlay
  plannedRoutes?: PlannedRoute[];
  selectedRouteId?: 'route-a' | 'route-b' | 'route-c';
  onSelectRouteId?: (id: 'route-a' | 'route-b' | 'route-c') => void;
  startPoint?: { name: string; x: number; y: number; z: number } | null;
  destPoint?: { name: string; x: number; y: number; z: number } | null;
  hoveredPoint?: { x: number; y: number; z: number } | null;
  pickMode?: 'start' | 'dest' | null;
  // Interactive click inspection
  onInspectPoint?: (data: InspectedPointData) => void;
  // Screen mode
  mode?: 'terrain' | 'planner' | 'science' | 'replay' | 'mission';
  // Hovered waypoint from Elevation Profile
  hoveredWaypoint?: TraverseWaypoint | null;
  // Replay mode props
  currentWaypoint?: TraverseWaypoint | null;
  replayProgress?: number; // 0.0 to 1.0
  isPlaying?: boolean;
  onSelectWaypoint?: (waypoint: TraverseWaypoint) => void;
  showWaypoints?: boolean;
  showObservations?: boolean;
  cameraFollowRover?: boolean;
  // Mission mode props
  missionRoute?: PlannedRoute | null;
  missionProgress?: number; // 0.0 to 1.0
  onMissionProgressChange?: (progress: number) => void;
  viewMode?: 'third-person' | 'first-person' | 'follow-route';
  explorationMode?: 'route' | 'free';
  isMissionPlaying?: boolean;
  showRouteOverlay?: boolean;
  showEvidenceOverlay?: boolean;
  onTargetClick?: (targetName: string) => void;
  onMissionTelemetryUpdate?: (data: MissionTelemetryData) => void;
  targetDestination?: { name: string; x: number; y: number; z: number } | null;
  className?: string;
}

export const GaleCrater3DViewer: React.FC<GaleCrater3DViewerProps> = ({
  activeLayers = { 'slope': true, 'curiosity-traverse': true },
  layerOpacity = {},
  scienceTargets = [],
  selectedTarget = null,
  onSelectTarget,
  plannedRoutes = [],
  selectedRouteId = 'route-c',
  onSelectRouteId,
  startPoint = null,
  destPoint = null,
  hoveredPoint = null,
  pickMode = null,
  onInspectPoint,
  mode = 'terrain',
  hoveredWaypoint = null,
  currentWaypoint = null,
  replayProgress = 0.635,
  isPlaying = false,
  onSelectWaypoint,
  showWaypoints = true,
  showObservations = true,
  cameraFollowRover = true,
  missionRoute = null,
  missionProgress = 0.53,
  onMissionProgressChange,
  viewMode = 'third-person',
  explorationMode = 'route',
  isMissionPlaying = false,
  showRouteOverlay = true,
  showEvidenceOverlay = true,
  onTargetClick,
  onMissionTelemetryUpdate,
  targetDestination = null,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [compassHeading, setCompassHeading] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);

  // Markers screen projection state
  const [screenTargetPositions, setScreenTargetPositions] = useState<{
    [id: string]: { x: number; y: number; visible: boolean };
  }>({});

  // Hovered elevation profile waypoint screen position
  const [screenHoveredPos, setScreenHoveredPos] = useState<{ x: number; y: number; visible: boolean } | null>(null);

  // Inspected click marker position in 3D and 2D screen
  const [inspectedPos, setInspectedPos] = useState<THREE.Vector3 | null>(null);
  const [screenInspectedPos, setScreenInspectedPos] = useState<{ x: number; y: number; visible: boolean } | null>(null);

  // Replay Callouts screen positions state
  const [replayBadgePositions, setReplayBadgePositions] = useState<{
    rocknest: { x: number; y: number; visible: boolean };
    rover: { x: number; y: number; visible: boolean };
    pahrump: { x: number; y: number; visible: boolean };
    mountSharp: { x: number; y: number; visible: boolean };
  }>({
    rocknest: { x: 0, y: 0, visible: false },
    rover: { x: 0, y: 0, visible: false },
    pahrump: { x: 0, y: 0, visible: false },
    mountSharp: { x: 0, y: 0, visible: false },
  });

  // Astronaut Character Controller State & Refs
  const astronautPosRef = useRef<{ x: number; z: number }>({ x: 0.48, z: 0.68 });
  const astronautHeadingRef = useRef<number>(0);
  const distanceWalkedRef = useRef<number>(0);
  const walkCycleRef = useRef<number>(0);
  const keysDownRef = useRef<{ [key: string]: boolean }>({});
  const lastTelemetryTimeRef = useRef<number>(0);
  const [nearbyTarget, setNearbyTarget] = useState<ScienceTarget | null>(null);
  const nearbyTargetRef = useRef<ScienceTarget | null>(null);
  const lastProximityTimeRef = useRef<number>(0);
  const onTargetClickRef = useRef(onTargetClick);
  useEffect(() => { onTargetClickRef.current = onTargetClick; }, [onTargetClick]);

  const isUserWalkingRef = useRef<boolean>(false);
  const explorationModeRef = useRef(explorationMode);
  useEffect(() => {
    explorationModeRef.current = explorationMode;
    if (explorationMode === 'route') {
      isUserWalkingRef.current = false;
    }
  }, [explorationMode]);

  // Synchronized refs for fresh access inside animation loop
  const isMissionPlayingRef = useRef(isMissionPlaying);
  useEffect(() => { 
    isMissionPlayingRef.current = isMissionPlaying;
    if (isMissionPlaying) {
      isUserWalkingRef.current = false;
    }
  }, [isMissionPlaying]);

  const missionProgressRef = useRef(missionProgress);
  useEffect(() => { missionProgressRef.current = missionProgress; }, [missionProgress]);

  const currentProgressRef = useRef(missionProgress);

  const missionRouteRef = useRef(missionRoute);
  useEffect(() => { missionRouteRef.current = missionRoute; }, [missionRoute]);

  const viewModeRef = useRef(viewMode);
  useEffect(() => { viewModeRef.current = viewMode; }, [viewMode]);

  const modeRef = useRef(mode);
  useEffect(() => { modeRef.current = mode; }, [mode]);

  const isPlayingRef = useRef(isPlaying);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);

  const replayProgressRef = useRef(replayProgress);
  useEffect(() => { replayProgressRef.current = replayProgress; }, [replayProgress]);

  const cameraFollowRoverRef = useRef(cameraFollowRover);
  useEffect(() => { cameraFollowRoverRef.current = cameraFollowRover; }, [cameraFollowRover]);

  const currentRoverHeadingRef = useRef<number>(0);

  // Sync initial astronaut position from route if present (only when not manually exploring)
  useEffect(() => {
    if (mode === 'mission' && missionRoute?.points && missionRoute.points.length > 0) {
      if (!isUserWalkingRef.current || explorationMode === 'route') {
        const idx = Math.max(0, Math.min(missionRoute.points.length - 1, Math.floor(missionProgress * (missionRoute.points.length - 1))));
        const p = missionRoute.points[idx] || missionRoute.points[0];
        astronautPosRef.current = { x: p.x, z: p.z };
        currentAstronautPosRef.current.set(p.x, p.y + 0.045, p.z);
      }
    }
  }, [mode, missionRoute, explorationMode]);

  // Window Keyboard Listeners for WASD Character Controller (Mission mode) - bound once
  useEffect(() => {
    if (mode !== 'mission') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      const code = e.code;
      const key = e.key ? e.key.toLowerCase() : '';
      keysDownRef.current[code] = true;
      if (key) keysDownRef.current[key] = true;

      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(code) ||
          ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(key)) {
        e.preventDefault();
      }
      if ((code === 'KeyE' || key === 'e') && nearbyTargetRef.current) {
        onTargetClickRef.current?.(nearbyTargetRef.current.name);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      const key = e.key ? e.key.toLowerCase() : '';
      keysDownRef.current[code] = false;
      if (key) keysDownRef.current[key] = false;
    };
    const onBlur = () => {
      keysDownRef.current = {};
      isDraggingRef.current = false;
    };
    const onWindowMouseUp = () => {
      isDraggingRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('mouseup', onWindowMouseUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('mouseup', onWindowMouseUp);
    };
  }, [mode]);

  // Three.js internal refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const terrainGroupRef = useRef<THREE.Group | null>(null);
  const terrainMeshRef = useRef<THREE.Mesh | null>(null);
  const terrainMeshesRef = useRef<THREE.Mesh[]>([]);
  const originalMaterialsRef = useRef<Map<THREE.Mesh, THREE.MeshStandardMaterial>>(new Map());
  const routesGroupRef = useRef<THREE.Group | null>(null);
  const traverseGroupRef = useRef<THREE.Group | null>(null);
  const roverGroupRef = useRef<THREE.Group | null>(null);
  const astronautGroupRef = useRef<THREE.Group | null>(null);

  // Camera navigation & orbit state
  const isDraggingRef = useRef(false);
  const prevMousePosRef = useRef({ x: 0, y: 0 });
  const dragStartPosRef = useRef({ x: 0, y: 0 });
  const cameraRotationRef = useRef({ 
    azimuth: mode === 'mission' ? THREE.MathUtils.degToRad(32) : mode === 'replay' ? THREE.MathUtils.degToRad(36) : THREE.MathUtils.degToRad(35), 
    elevation: mode === 'mission' ? THREE.MathUtils.degToRad(26) : mode === 'replay' ? THREE.MathUtils.degToRad(34) : THREE.MathUtils.degToRad(42) 
  });
  const cameraDistanceRef = useRef(mode === 'mission' ? 2.4 : mode === 'replay' ? 4.9 : 6.2);
  const targetLookAtRef = useRef(
    mode === 'mission' 
      ? new THREE.Vector3(0.4, 0.1, 0.5) 
      : mode === 'replay' 
      ? new THREE.Vector3(0.1, 0.15, 0.1) 
      : new THREE.Vector3(0, 0.2, 0)
  );

  // Current interpolated rover / astronaut 3D positions
  const currentRoverPosRef = useRef<THREE.Vector3>(new THREE.Vector3(-0.9, -0.01, -0.6));
  const currentAstronautPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0.48, 0.12, 0.68));

  // Refs for projection in animation loop
  const hoveredWaypointRef = useRef<TraverseWaypoint | null>(null);
  useEffect(() => {
    hoveredWaypointRef.current = hoveredWaypoint;
  }, [hoveredWaypoint]);

  const inspectedPosRef = useRef<THREE.Vector3 | null>(null);
  useEffect(() => {
    inspectedPosRef.current = inspectedPos;
  }, [inspectedPos]);

  // Initialize Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth || 800;
    let height = container.clientHeight || 550;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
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

    // Terrain parent group
    const terrainGroup = new THREE.Group();
    scene.add(terrainGroup);
    terrainGroupRef.current = terrainGroup;

    // Group for dynamic mission routes
    const routesGroup = new THREE.Group();
    terrainGroup.add(routesGroup);
    routesGroupRef.current = routesGroup;

    // Group for 3D Rover
    const roverGroup = new THREE.Group();
    terrainGroup.add(roverGroup);
    roverGroupRef.current = roverGroup;

    // Group for 3D Astronaut
    const astronautGroup = new THREE.Group();
    terrainGroup.add(astronautGroup);
    astronautGroupRef.current = astronautGroup;

    // Lighting (Warm directional Martian sunlight)
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 1.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xFFF7EC, 2.5);
    sunLight.position.set(-8, 12, 10);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xF8D8CB, 0.75);
    rimLight.position.set(10, 4, -8);
    scene.add(rimLight);

    const gltfLoader = new GLTFLoader();

    // 1. Load authentic Gale Crater 3D model
    gltfLoader.load(
      '/models/gale_crater_mars.glb',
      (gltf) => {
        const loadedModel = gltf.scene;
        const box = new THREE.Box3().setFromObject(loadedModel);
        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);

        const maxHoriz = Math.max(size.x, size.z) || 600;
        const scale = 5.2 / maxHoriz;
        loadedModel.scale.set(scale, scale, scale);
        loadedModel.position.set(-center.x * scale, -center.y * scale + 0.1, -center.z * scale);

        terrainMeshesRef.current = [];
        originalMaterialsRef.current.clear();

        loadedModel.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            terrainMeshesRef.current.push(mesh);
            if (!terrainMeshRef.current) {
              terrainMeshRef.current = mesh;
            }
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if (mat.map) {
                mat.map.colorSpace = THREE.SRGBColorSpace;
                mat.map.needsUpdate = true;
              }
              mat.roughness = 0.82;
              mat.metalness = 0.05;
              originalMaterialsRef.current.set(mesh, mat.clone());
            }
          }
        });

        terrainGroup.add(loadedModel);
        (window as any).__terrainMeshes = terrainMeshesRef.current;
        (window as any).__originalMaterials = originalMaterialsRef.current;
        setSceneReady(true);
      },
      undefined,
      (err) => console.error('Error loading Gale Crater 3D model:', err)
    );

    // 2. Load authentic Curiosity Rover 3D model (for Replay mode)
    gltfLoader.load(
      '/models/curiosity-rover.glb',
      (gltf) => {
        const rover = gltf.scene;
        const box = new THREE.Box3().setFromObject(rover);
        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const roverScale = 0.22 / maxDim;
        rover.scale.set(roverScale, roverScale, roverScale);
        rover.position.set(-center.x * roverScale, -box.min.y * roverScale, -center.z * roverScale);
        roverGroup.add(rover);
      },
      undefined,
      (err) => console.error('Error loading Curiosity Rover model:', err)
    );

    // 3. Load authentic Astronaut 3D model (for Mission mode)
    gltfLoader.load(
      '/models/astronaut.glb',
      (gltf) => {
        const astro = gltf.scene;
        const box = new THREE.Box3().setFromObject(astro);
        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const astroScale = 0.20 / maxDim;
        astro.scale.set(astroScale, astroScale, astroScale);
        astro.position.set(-center.x * astroScale, -box.min.y * astroScale, -center.z * astroScale);
        astronautGroup.add(astro);
      },
      undefined,
      (err) => console.error('Error loading Astronaut model:', err)
    );

    // 4. Build Curiosity Traverse 3D tube and waypoint markers
    const traverseGroup = new THREE.Group();
    terrainGroup.add(traverseGroup);
    traverseGroupRef.current = traverseGroup;

    const traversePoints = CURIOSITY_TRAVERSE.map(
      (w) => new THREE.Vector3(w.localCoords.x, w.localCoords.y + 0.045, w.localCoords.z)
    );
    const traverseCurve = new THREE.CatmullRomCurve3(traversePoints);
    const tubeGeo = new THREE.TubeGeometry(traverseCurve, 100, 0.02, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      emissive: 0xFDDC22,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    });
    const traverseTube = new THREE.Mesh(tubeGeo, tubeMat);
    traverseGroup.add(traverseTube);

    // Waypoint highlight spheres along traverse
    const waypointGeo = new THREE.SphereGeometry(0.036, 12, 12);
    const waypointMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      emissive: 0xFDDC22,
      emissiveIntensity: 1.0,
      roughness: 0.1,
    });
    traversePoints.forEach((pt) => {
      const dot = new THREE.Mesh(waypointGeo, waypointMat);
      dot.position.copy(pt);
      traverseGroup.add(dot);
    });

    // Animation & Render Loop
    let animationFrameId: number;
    const verticalRaycaster = new THREE.Raycaster();
    const downVector = new THREE.Vector3(0, -1, 0);
    const heightCache = new Map<string, number>();

    const getGroundHeight = (x: number, z: number): number => {
      const key = `${Math.round(x * 80)},${Math.round(z * 80)}`;
      const cached = heightCache.get(key);
      if (cached !== undefined) return cached;

      let h = sampleTerrain(x, z).y;
      if (terrainMeshesRef.current && terrainMeshesRef.current.length > 0) {
        verticalRaycaster.set(new THREE.Vector3(x, 4.0, z), downVector);
        const hits = verticalRaycaster.intersectObjects(terrainMeshesRef.current, false);
        if (hits.length > 0) {
          h = hits[0].point.y;
        }
      }
      if (heightCache.size > 2500) heightCache.clear();
      heightCache.set(key, h);
      return h;
    };

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // 1. Rover Replay Camera: Follow rover from behind like a 3rd-person vehicle game
      if (modeRef.current === 'replay' && (isPlayingRef.current || cameraFollowRoverRef.current)) {
        const rx = currentRoverPosRef.current.x;
        const ry = currentRoverPosRef.current.y;
        const rz = currentRoverPosRef.current.z;
        const rh = currentRoverHeadingRef.current;

        const chaseDist = 0.44;
        const chaseHeight = 0.11;
        const camAz = rh + Math.PI + (cameraRotationRef.current.azimuth * 0.4);
        const camEl = Math.max(0.12, Math.min(0.75, THREE.MathUtils.degToRad(16) + (cameraRotationRef.current.elevation - THREE.MathUtils.degToRad(34)) * 0.4));

        const chaseX = rx + Math.sin(camAz) * chaseDist * Math.cos(camEl);
        const chaseZ = rz + Math.cos(camAz) * chaseDist * Math.cos(camEl);
        const chaseY = ry + chaseHeight + chaseDist * Math.sin(camEl);

        const lookAheadX = rx + Math.sin(rh) * 0.65;
        const lookAheadZ = rz + Math.cos(rh) * 0.65;
        const lookAheadY = ry + 0.08;

        camera.position.lerp(new THREE.Vector3(chaseX, Math.max(ry + 0.03, chaseY), chaseZ), 0.12);
        targetLookAtRef.current.lerp(new THREE.Vector3(lookAheadX, lookAheadY, lookAheadZ), 0.15);
        camera.lookAt(targetLookAtRef.current);
      } else if (modeRef.current === 'mission') {
        // 2. Astronaut Mission Mode: Character controller & follow/first-person camera
        const isW = !!keysDownRef.current['KeyW'] || !!keysDownRef.current['w'] || !!keysDownRef.current['ArrowUp'];
        const isS = !!keysDownRef.current['KeyS'] || !!keysDownRef.current['s'] || !!keysDownRef.current['ArrowDown'];
        const isA = !!keysDownRef.current['KeyA'] || !!keysDownRef.current['a'] || !!keysDownRef.current['ArrowLeft'];
        const isD = !!keysDownRef.current['KeyD'] || !!keysDownRef.current['d'] || !!keysDownRef.current['ArrowRight'];
        const isShift = !!keysDownRef.current['ShiftLeft'] || !!keysDownRef.current['ShiftRight'] || !!keysDownRef.current['shift'];
        const isManual = isW || isS || isA || isD;

        let ax = astronautPosRef.current.x;
        let az = astronautPosRef.current.z;

        if (isManual) {
          isUserWalkingRef.current = true;
          const azCam = cameraRotationRef.current.azimuth;
          const fwdX = -Math.sin(azCam);
          const fwdZ = -Math.cos(azCam);
          const rightX = Math.cos(azCam);
          const rightZ = -Math.sin(azCam);

          let moveX = 0;
          let moveZ = 0;
          if (isW) { moveX += fwdX; moveZ += fwdZ; }
          if (isS) { moveX -= fwdX; moveZ -= fwdZ; }
          if (isD) { moveX += rightX; moveZ += rightZ; }
          if (isA) { moveX -= rightX; moveZ -= rightZ; }

          const len = Math.hypot(moveX, moveZ);
          if (len > 0.001) {
            moveX /= len;
            moveZ /= len;
            const speed = isShift ? 0.018 : 0.009;
            ax = Math.max(-3.5, Math.min(3.5, ax + moveX * speed));
            az = Math.max(-3.5, Math.min(3.5, az + moveZ * speed));
            astronautPosRef.current.x = ax;
            astronautPosRef.current.z = az;
            astronautHeadingRef.current = Math.atan2(moveX, moveZ);
            distanceWalkedRef.current += speed * 7.45;
          }
        } else if (isMissionPlayingRef.current && missionRouteRef.current?.points && missionRouteRef.current.points.length > 1) {
          isUserWalkingRef.current = false;
          const points = missionRouteRef.current.points;
          const numPoints = points.length;

          // If mission is playing, advance progress smoothly
          missionProgressRef.current = Math.min(1.0, missionProgressRef.current + 0.0004);
          if (missionProgressRef.current >= 1.0) {
            missionProgressRef.current = 1.0;
          }
          onMissionProgressChange?.(missionProgressRef.current);

          const progressIdx = Math.max(0, Math.min(numPoints - 1, missionProgressRef.current * (numPoints - 1)));
          const i = Math.floor(progressIdx);
          const nextI = Math.min(numPoints - 1, i + 1);
          const alpha = progressIdx - i;
          const p1 = points[i];
          const p2 = points[nextI];
          ax = p1.x * (1 - alpha) + p2.x * alpha;
          az = p1.z * (1 - alpha) + p2.z * alpha;
          astronautPosRef.current.x = ax;
          astronautPosRef.current.z = az;
          const dx = p2.x - p1.x;
          const dz = p2.z - p1.z;
          if (Math.abs(dx) > 0.0001 || Math.abs(dz) > 0.0001) {
            astronautHeadingRef.current = Math.atan2(dx, dz);
          }
        } else {
          // Free standing / idle at current position — zero snapping back
          ax = astronautPosRef.current.x;
          az = astronautPosRef.current.z;
        }

        const isMoving = isManual || isMissionPlayingRef.current;
        if (isMoving) {
          walkCycleRef.current += (isShift ? 0.24 : 0.14);
        }

        const footstepBob = isMoving ? Math.abs(Math.sin(walkCycleRef.current)) * 0.005 : 0;
        const hipRoll = isMoving ? Math.sin(walkCycleRef.current) * 0.035 : 0;
        const torsoPitch = isMoving ? 0.025 : 0;

        const groundY = getGroundHeight(ax, az);
        const ay = groundY + footstepBob;

        if (astronautGroupRef.current) {
          astronautGroupRef.current.visible = (viewModeRef.current !== 'first-person');
          astronautGroupRef.current.position.set(ax, ay, az);
          astronautGroupRef.current.rotation.set(torsoPitch, astronautHeadingRef.current, hipRoll);
        }
        currentAstronautPosRef.current.set(ax, ay, az);

        // Camera Positioning in Mission Mode
        if (viewModeRef.current === 'first-person') {
          // 1. Inside Helmet True First-Person Eye View
          const eyeY = ay + 0.145; // eye level inside helmet
          const eyeX = ax + Math.sin(astronautHeadingRef.current) * 0.02;
          const eyeZ = az + Math.cos(astronautHeadingRef.current) * 0.02;
          
          camera.position.set(eyeX, eyeY, eyeZ);
          
          const lookYaw = astronautHeadingRef.current + cameraRotationRef.current.azimuth;
          const lookPitch = Math.max(-1.1, Math.min(1.1, cameraRotationRef.current.elevation));
          const targetX = eyeX + Math.sin(lookYaw) * 3.0 * Math.cos(lookPitch);
          const targetY = eyeY + Math.sin(lookPitch) * 3.0;
          const targetZ = eyeZ + Math.cos(lookYaw) * 3.0 * Math.cos(lookPitch);
          
          camera.lookAt(targetX, targetY, targetZ);
        } else if (viewModeRef.current === 'third-person') {
          // 2. Third-Person Game Follow Camera Behind Astronaut
          const followDist = Math.max(0.65, Math.min(2.0, cameraDistanceRef.current * 0.45));
          const camAz = astronautHeadingRef.current + Math.PI + cameraRotationRef.current.azimuth;
          const camEl = Math.max(0.12, Math.min(1.2, cameraRotationRef.current.elevation));
          
          const targetCamX = ax + Math.sin(camAz) * followDist * Math.cos(camEl);
          const targetCamZ = az + Math.cos(camAz) * followDist * Math.cos(camEl);
          const targetCamY = ay + 0.16 + followDist * Math.sin(camEl);
          
          const lookAtTarget = new THREE.Vector3(
            ax + Math.sin(astronautHeadingRef.current) * 0.25,
            ay + 0.11,
            az + Math.cos(astronautHeadingRef.current) * 0.25
          );
          
          camera.position.lerp(new THREE.Vector3(targetCamX, Math.max(groundY + 0.04, targetCamY), targetCamZ), 0.12);
          targetLookAtRef.current.lerp(lookAtTarget, 0.15);
          camera.lookAt(targetLookAtRef.current);
        } else {
          // 3. Follow Route (Elevated overhead perspective)
          const followDist = 2.0;
          const camAz = astronautHeadingRef.current + Math.PI + cameraRotationRef.current.azimuth;
          const targetCamX = ax + Math.sin(camAz) * followDist * 0.85;
          const targetCamZ = az + Math.cos(camAz) * followDist * 0.85;
          const targetCamY = ay + 1.1;
          camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), 0.08);
          targetLookAtRef.current.lerp(new THREE.Vector3(ax, ay + 0.1, az), 0.1);
          camera.lookAt(targetLookAtRef.current);
        }

        // Proximity detection to science targets (throttled to 150ms and only setState on change)
        const now = performance.now();
        const sample = sampleTerrain(ax, az);
        if (now - lastProximityTimeRef.current > 150) {
          lastProximityTimeRef.current = now;
          let nearestCandidate: ScienceTarget | null = null;
          let minDist = Infinity;
          for (let ti = 0; ti < scienceTargets.length; ti++) {
            const t = scienceTargets[ti];
            const d = Math.hypot(t.localCoords.x - ax, t.localCoords.z - az);
            if (d < minDist) {
              minDist = d;
              nearestCandidate = t;
            }
          }
          const nextTarget: ScienceTarget | null = minDist < 0.35 ? nearestCandidate : null;
          const prevName = nearbyTargetRef.current ? nearbyTargetRef.current.name : null;
          const nextName = nextTarget ? nextTarget.name : null;
          if (prevName !== nextName) {
            nearbyTargetRef.current = nextTarget;
            setNearbyTarget(nextTarget);
          }
        }
        const activeNearestTarget = nearbyTargetRef.current;
        if (now - lastTelemetryTimeRef.current > 100) {
          lastTelemetryTimeRef.current = now;
          const { lat, lon } = localCoordsToLatLon(ax, az);
          onMissionTelemetryUpdate?.({
            lat,
            lon,
            elevationM: sample.elevationM,
            slopeDeg: sample.slopeDeg,
            roughness: sample.roughness,
            evidenceGrade: sample.evidenceGrade,
            distanceWalked: Number((distanceWalkedRef.current || (missionProgressRef.current * (missionRouteRef.current?.distanceKm || 12.9))).toFixed(2)),
            heading: Math.round(THREE.MathUtils.radToDeg(astronautHeadingRef.current) + 360) % 360,
            isMoving,
            isSprinting: isShift,
            nearestTarget: activeNearestTarget,
            astronautCoords: { x: ax, y: ay, z: az },
          });
        }
      } else {
        // 3. Standard orbital camera for other modes
        const az = cameraRotationRef.current.azimuth;
        const el = cameraRotationRef.current.elevation;
        const dist = cameraDistanceRef.current;
        const lookAt = targetLookAtRef.current;

        camera.position.set(
          lookAt.x + dist * Math.cos(el) * Math.sin(az),
          lookAt.y + dist * Math.sin(el),
          lookAt.z + dist * Math.cos(el) * Math.cos(az)
        );
        camera.lookAt(lookAt);
      }

      // Compass heading
      const camAzimuth = cameraRotationRef.current.azimuth;
      const headingDeg = modeRef.current === 'mission' && viewModeRef.current === 'first-person'
        ? (THREE.MathUtils.radToDeg(astronautHeadingRef.current + camAzimuth) % 360)
        : (THREE.MathUtils.radToDeg(camAzimuth) % 360);
      setCompassHeading(Math.round(headingDeg < 0 ? headingDeg + 360 : headingDeg));

      const halfWidth = width / 2;
      const halfHeight = height / 2;

      // Project Science Targets onto 2D Screen (science mode or terrain mode with active layer)
      if ((mode === 'science' || mode === 'terrain') && scienceTargets.length > 0) {
        const newPositions: { [id: string]: { x: number; y: number; visible: boolean } } = {};
        scienceTargets.forEach((target) => {
          const worldPos = new THREE.Vector3(
            target.localCoords.x,
            target.localCoords.y + 0.08,
            target.localCoords.z
          ).applyMatrix4(terrainGroup.matrixWorld);

          const screenVec = worldPos.clone().project(camera);
          newPositions[target.id] = {
            x: screenVec.x * halfWidth + halfWidth,
            y: -(screenVec.y * halfHeight) + halfHeight,
            visible: screenVec.z < 1.0,
          };
        });
        setScreenTargetPositions(newPositions);
      }

      // Project Hovered Waypoint onto 2D Screen
      if (hoveredWaypointRef.current) {
        const wp = hoveredWaypointRef.current;
        const worldPos = new THREE.Vector3(
          wp.localCoords.x,
          wp.localCoords.y + 0.12,
          wp.localCoords.z
        ).applyMatrix4(terrainGroup.matrixWorld);
        const screenVec = worldPos.clone().project(camera);
        setScreenHoveredPos({
          x: screenVec.x * halfWidth + halfWidth,
          y: -(screenVec.y * halfHeight) + halfHeight,
          visible: screenVec.z < 1.0,
        });
      } else {
        setScreenHoveredPos(null);
      }

      // Project Inspected Click Position onto 2D Screen
      if (inspectedPosRef.current) {
        const worldPos = inspectedPosRef.current.clone().applyMatrix4(terrainGroup.matrixWorld);
        const screenVec = worldPos.clone().project(camera);
        setScreenInspectedPos({
          x: screenVec.x * halfWidth + halfWidth,
          y: -(screenVec.y * halfHeight) + halfHeight,
          visible: screenVec.z < 1.0,
        });
      } else {
        setScreenInspectedPos(null);
      }

      // Project Replay Mode Callout Badges onto 2D Screen
      if (mode === 'replay') {
        const toScreen = (v: THREE.Vector3) => {
          const world = v.clone().applyMatrix4(terrainGroup.matrixWorld);
          const screenVec = world.project(camera);
          return {
            x: screenVec.x * halfWidth + halfWidth,
            y: -(screenVec.y * halfHeight) + halfHeight,
            visible: screenVec.z < 1.0,
          };
        };

        setReplayBadgePositions({
          rocknest: toScreen(new THREE.Vector3(-1.8, 0.04, -1.4)),
          rover: toScreen(currentRoverPosRef.current.clone().add(new THREE.Vector3(0, 0.08, 0))),
          pahrump: toScreen(new THREE.Vector3(-0.9, 0.07, -0.6)),
          mountSharp: toScreen(new THREE.Vector3(0.0, 0.35, 0.0)),
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 800;
      height = container.clientHeight || 550;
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
      if (traverseGroupRef.current) {
        traverseGroupRef.current.traverse((child) => {
          if ((child as THREE.Mesh).geometry) (child as THREE.Mesh).geometry.dispose();
        });
      }
    };
  }, []);

  // Update Rover visibility, position, and terrain-aligned slope orientation in Replay mode
  useEffect(() => {
    if (!roverGroupRef.current) return;
    const group = roverGroupRef.current;
    
    if (mode !== 'replay') {
      group.visible = false;
      return;
    }
    group.visible = true;

    const numWaypoints = CURIOSITY_TRAVERSE.length;
    if (numWaypoints < 2) return;

    const progressIdx = Math.max(0, Math.min(numWaypoints - 1, replayProgress * (numWaypoints - 1)));
    const i = Math.floor(progressIdx);
    const nextI = Math.min(numWaypoints - 1, i + 1);
    const alpha = progressIdx - i;

    const p1 = CURIOSITY_TRAVERSE[i].localCoords;
    const p2 = CURIOSITY_TRAVERSE[nextI].localCoords;

    const rx = p1.x * (1 - alpha) + p2.x * alpha;
    const rz = p1.z * (1 - alpha) + p2.z * alpha;

    // Sample authentic ground height and slope normal
    const s0 = sampleTerrain(rx, rz);
    const ry = s0.y + 0.005;

    const delta = 0.02;
    const sx = sampleTerrain(rx + delta, rz);
    const sz = sampleTerrain(rx, rz + delta);
    const normal = new THREE.Vector3(
      -(sx.y - s0.y) / delta,
      1.0,
      -(sz.y - s0.y) / delta
    ).normalize();

    group.position.set(rx, ry, rz);
    currentRoverPosRef.current.set(rx, ry, rz);

    const dx = p2.x - p1.x;
    const dz = p2.z - p1.z;
    if (Math.abs(dx) > 0.0001 || Math.abs(dz) > 0.0001) {
      currentRoverHeadingRef.current = Math.atan2(dx, dz);
    }
    const travelDir = new THREE.Vector3(dx, 0, dz);
    if (travelDir.lengthSq() > 0.00001) {
      travelDir.normalize();
      const forward = travelDir.clone().sub(normal.clone().multiplyScalar(travelDir.dot(normal))).normalize();
      const right = new THREE.Vector3().crossVectors(forward, normal).normalize();
      const up = new THREE.Vector3().crossVectors(normal, right).normalize();
      const orientMatrix = new THREE.Matrix4();
      orientMatrix.makeBasis(right, up, forward);
      group.quaternion.setFromRotationMatrix(orientMatrix);
    }
  }, [mode, replayProgress]);

  // Adjust camera initialization when viewMode changes in Mission mode
  useEffect(() => {
    if (mode !== 'mission') return;
    if (viewMode === 'third-person') {
      cameraRotationRef.current.azimuth = 0;
      cameraRotationRef.current.elevation = THREE.MathUtils.degToRad(18);
      cameraDistanceRef.current = 1.35;
    } else if (viewMode === 'first-person') {
      cameraRotationRef.current.azimuth = 0;
      cameraRotationRef.current.elevation = 0;
      cameraDistanceRef.current = 0.01;
    } else if (viewMode === 'follow-route') {
      cameraRotationRef.current.azimuth = 0;
      cameraRotationRef.current.elevation = THREE.MathUtils.degToRad(35);
      cameraDistanceRef.current = 2.4;
    }
  }, [mode, viewMode]);

  // Update terrain layers shader/material when activeLayers or layerOpacity changes
  useEffect(() => {
    if (terrainMeshesRef.current.length === 0) return;

    const opImg = activeLayers['surface-imagery'] !== false ? (layerOpacity['surface-imagery'] ?? 100) / 100 : 0;
    const opDem = activeLayers['elevation-dem'] ? (layerOpacity['elevation-dem'] ?? 80) / 100 : 0;
    const opSlope = activeLayers['slope'] ? (layerOpacity['slope'] ?? 85) / 100 : 0;
    const opRough = activeLayers['roughness'] ? (layerOpacity['roughness'] ?? 65) / 100 : 0;
    const opEvid = activeLayers['evidence-mask'] ? (layerOpacity['evidence-mask'] ?? 75) / 100 : 0;
    const opHill = activeLayers['hillshade'] ? (layerOpacity['hillshade'] ?? 70) / 100 : 0;

    const hasFalseColor = opDem > 0 || opSlope > 0 || opRough > 0 || opEvid > 0;

    terrainMeshesRef.current.forEach((mesh) => {
      const geo = mesh.geometry;
      const pos = geo.attributes.position;
      const normal = geo.attributes.normal;
      if (!pos || !normal) return;

      const count = pos.count;

      if (!geo.attributes.color) {
        geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
      }

      const colorAttr = geo.attributes.color;
      const colors = colorAttr.array as Float32Array;

      // Update vertex colors
      for (let i = 0; i < count; i++) {
        const px = pos.getX(i);
        const py = pos.getY(i);
        const pz = pos.getZ(i);
        const nx = normal.getX(i);
        const ny = normal.getY(i);
        const nz = normal.getZ(i);

        // Base color
        let r = opImg > 0 ? 0.74 : 0.88;
        let g = opImg > 0 ? 0.48 : 0.88;
        let b = opImg > 0 ? 0.36 : 0.88;

        // 1. Elevation DEM Hypsometric ramp (-4,525m to +1,000m MOLA datum)
        if (opDem > 0) {
          const tDem = Math.min(1.0, Math.max(0.0, (py - (-9.52)) / 64.04));
          let rD = 0.12, gD = 0.23, bD = 0.54;
          if (tDem < 0.15) {
            const s = tDem / 0.15;
            rD = 0.12 * (1 - s) + 0.02 * s;
            gD = 0.23 * (1 - s) + 0.71 * s;
            bD = 0.54 * (1 - s) + 0.83 * s;
          } else if (tDem < 0.38) {
            const s = (tDem - 0.15) / 0.23;
            rD = 0.02 * (1 - s) + 0.45 * s;
            gD = 0.71 * (1 - s) + 0.82 * s;
            bD = 0.83 * (1 - s) + 0.15 * s;
          } else if (tDem < 0.68) {
            const s = (tDem - 0.38) / 0.30;
            rD = 0.45 * (1 - s) + 0.88 * s;
            gD = 0.82 * (1 - s) + 0.35 * s;
            bD = 0.15 * (1 - s) + 0.12 * s;
          } else {
            const s = (tDem - 0.68) / 0.32;
            rD = 0.88 * (1 - s) + 0.98 * s;
            gD = 0.35 * (1 - s) + 0.98 * s;
            bD = 0.12 * (1 - s) + 0.98 * s;
          }
          r = r * (1 - opDem) + rD * opDem;
          g = g * (1 - opDem) + gD * opDem;
          b = b * (1 - opDem) + bD * opDem;
        }

        // 2. Slope Map (Horn 3x3 finite difference bins)
        if (opSlope > 0) {
          const nyAbs = Math.min(1.0, Math.abs(ny));
          const slopeDeg = Math.acos(nyAbs) * (180 / Math.PI);
          let rS = 0.2, gS = 0.83, bS = 0.6; // #34D399 (0-5 deg)
          if (slopeDeg >= 20.0) {
            rS = 0.93; gS = 0.27; bS = 0.27; // #EF4444 (>20 deg)
          } else if (slopeDeg >= 15.0) {
            rS = 0.97; gS = 0.45; bS = 0.09; // #F97316 (15-20 deg)
          } else if (slopeDeg >= 10.0) {
            rS = 0.98; gS = 0.75; bS = 0.14; // #FBBF24 (10-15 deg)
          } else if (slopeDeg >= 5.0) {
            rS = 0.64; gS = 0.90; bS = 0.21; // #A3E635 (5-10 deg)
          }
          r = r * (1 - opSlope) + rS * opSlope;
          g = g * (1 - opSlope) + gS * opSlope;
          b = b * (1 - opSlope) + bS * opSlope;
        }

        // 3. Terrain Roughness (detrended RMS height)
        if (opRough > 0) {
          const rough = 1.0 - Math.min(1.0, Math.abs(ny));
          let rR = 0.22, gR = 0.74, bR = 0.97; // Smooth #38BDF8
          if (rough >= 0.25) {
            rR = 0.96; gR = 0.25; bR = 0.37; // Hazard #F43F5E
          } else if (rough >= 0.16) {
            rR = 0.91; gR = 0.47; bR = 0.98; // Rough #E879F9
          } else if (rough >= 0.08) {
            rR = 0.51; gR = 0.55; bR = 0.97; // Moderate #818CF8
          }
          r = r * (1 - opRough) + rR * opRough;
          g = g * (1 - opRough) + gR * opRough;
          b = b * (1 - opRough) + bR * opRough;
        }

        // 4. Terrain Evidence Mask (Categorical spatial reliability)
        if (opEvid > 0) {
          const dx = (px - 300) / 300;
          const dz = (pz - 300) / 300;
          const dTraverse = Math.sqrt((dx + 0.25) * (dx + 0.25) + (dz + 0.25) * (dz + 0.25));
          const distCenter = Math.sqrt(dx * dx + dz * dz);

          let rE = 0.49, gE = 0.23, bE = 0.93; // Grade 3: MOLA (#7C3AED)
          if (dTraverse < 0.32) {
            rE = 0.06; gE = 0.72; bE = 0.50; // Grade 0: HiRISE (#10B981)
          } else if (distCenter < 0.62) {
            rE = 0.15; gE = 0.39; bE = 0.92; // Grade 1: CTX (#2563EB)
          } else if (distCenter < 0.88) {
            rE = 0.96; gE = 0.62; bE = 0.04; // Grade 2: HRSC (#F59E0B)
          }
          r = r * (1 - opEvid) + rE * opEvid;
          g = g * (1 - opEvid) + gE * opEvid;
          b = b * (1 - opEvid) + bE * opEvid;
        }

        // 5. Analytical Hillshade (Azimuth 315°, Altitude 45°)
        if (opHill > 0) {
          const dotSun = Math.max(0.08, (-0.5 * nx + 0.7071 * ny - 0.5 * nz) / 1.0);
          const shade = 0.25 + 0.75 * dotSun;
          const hillFactor = (1 - opHill) + opHill * shade;
          r *= hillFactor;
          g *= hillFactor;
          b *= hillFactor;
        }

        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
      }

      colorAttr.needsUpdate = true;

      // Material update
      const origMat = originalMaterialsRef.current.get(mesh);
      if (hasFalseColor || opHill > 0 || opImg === 0) {
        mesh.material = new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.85,
          metalness: 0.05,
        });
      } else if (origMat) {
        mesh.material = origMat;
      }
    });

    if (traverseGroupRef.current) {
      traverseGroupRef.current.visible = (mode === 'replay') || (activeLayers['curiosity-traverse'] !== false);
    }
  }, [activeLayers, layerOpacity, mode, sceneReady]);

  // Update Mission Planner / Mission Mode 3D glowing routes & markers
  useEffect(() => {
    if (!routesGroupRef.current) return;
    const group = routesGroupRef.current;

    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      if ((child as any).geometry) (child as any).geometry.dispose();
    }

    const routesToRender = mode === 'mission' && missionRoute ? [missionRoute] : plannedRoutes;

    routesToRender.forEach((route) => {
      if (!route.points || route.points.length < 2) return;
      const isSelected = mode === 'mission' || route.id === selectedRouteId;
      const points = route.points.map((p) => new THREE.Vector3(p.x, p.y + (isSelected ? 0.06 : 0.035), p.z));
      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeo = new THREE.TubeGeometry(curve, 100, isSelected ? 0.038 : 0.022, 8, false);

      const coreMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(route.color || '#E44E20'),
        emissive: new THREE.Color(route.color || '#E44E20'),
        emissiveIntensity: isSelected ? 2.8 : 1.1,
        roughness: 0.1,
        transparent: true,
        opacity: isSelected ? 1.0 : 0.5,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, coreMat);
      tubeMesh.renderOrder = isSelected ? 12 : 5;
      group.add(tubeMesh);

      if (isSelected) {
        const glowGeo = new THREE.TubeGeometry(curve, 100, 0.075, 8, false);
        const glowMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(route.color || '#E44E20'),
          transparent: true,
          opacity: 0.4,
          side: THREE.BackSide,
        });
        const glowMesh = new THREE.Mesh(glowGeo, glowMat);
        glowMesh.renderOrder = 10;
        group.add(glowMesh);
      }
    });

    // 3D Start Marker (Emerald green)
    if (startPoint) {
      const startMarkerGroup = new THREE.Group();
      startMarkerGroup.position.set(startPoint.x, startPoint.y, startPoint.z);

      const sphereGeo = new THREE.SphereGeometry(0.045, 16, 16);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: 0x10B981,
        emissive: 0x10B981,
        emissiveIntensity: 3.0,
        roughness: 0.1,
      });
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      sphere.position.y = 0.08;
      startMarkerGroup.add(sphere);

      const ringGeo = new THREE.RingGeometry(0.05, 0.085, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x10B981,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.02;
      startMarkerGroup.add(ring);

      const stemGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.08, 8);
      const stemMat = new THREE.MeshBasicMaterial({ color: 0x10B981 });
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.y = 0.04;
      startMarkerGroup.add(stem);

      startMarkerGroup.renderOrder = 16;
      group.add(startMarkerGroup);
    }

    // 3D Destination Marker (Terracotta)
    if (destPoint) {
      const destMarkerGroup = new THREE.Group();
      destMarkerGroup.position.set(destPoint.x, destPoint.y, destPoint.z);

      const sphereGeo = new THREE.SphereGeometry(0.045, 16, 16);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: 0xE44E20,
        emissive: 0xE44E20,
        emissiveIntensity: 3.0,
        roughness: 0.1,
      });
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      sphere.position.y = 0.08;
      destMarkerGroup.add(sphere);

      const ringGeo = new THREE.RingGeometry(0.05, 0.085, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xE44E20,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.02;
      destMarkerGroup.add(ring);

      const stemGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.08, 8);
      const stemMat = new THREE.MeshBasicMaterial({ color: 0xE44E20 });
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.y = 0.04;
      destMarkerGroup.add(stem);

      destMarkerGroup.renderOrder = 16;
      group.add(destMarkerGroup);
    }

    // 3D Hovered Point Marker (Synchronized from Elevation Profile or inspection)
    if (hoveredPoint) {
      const hoverGroup = new THREE.Group();
      hoverGroup.position.set(hoveredPoint.x, hoveredPoint.y, hoveredPoint.z);

      const beaconGeo = new THREE.SphereGeometry(0.038, 16, 16);
      const beaconMat = new THREE.MeshStandardMaterial({
        color: 0xF59E0B,
        emissive: 0xF59E0B,
        emissiveIntensity: 3.5,
        roughness: 0.1,
      });
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.y = 0.07;
      hoverGroup.add(beacon);

      const beamGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.22, 8);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xF59E0B,
        transparent: true,
        opacity: 0.75,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.y = 0.14;
      hoverGroup.add(beam);

      hoverGroup.renderOrder = 20;
      group.add(hoverGroup);
    }
  }, [plannedRoutes, selectedRouteId, startPoint, destPoint, hoveredPoint, missionRoute, mode, sceneReady]);

  // Mouse drag for 3D Camera Orbit & Click-to-Inspect
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    prevMousePosRef.current = { x: e.clientX, y: e.clientY };
    dragStartPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - prevMousePosRef.current.x;
    const dy = e.clientY - prevMousePosRef.current.y;

    cameraRotationRef.current.azimuth -= dx * 0.006;
    const minEl = viewMode === 'first-person' ? -THREE.MathUtils.degToRad(55) : THREE.MathUtils.degToRad(8);
    const maxEl = viewMode === 'first-person' ? THREE.MathUtils.degToRad(55) : THREE.MathUtils.degToRad(80);
    cameraRotationRef.current.elevation = Math.max(
      minEl,
      Math.min(maxEl, cameraRotationRef.current.elevation + dy * 0.006)
    );

    prevMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    isDraggingRef.current = false;

    // Ignore clicks if the user was orbiting the camera
    const dragDistance = Math.hypot(
      e.clientX - dragStartPosRef.current.x,
      e.clientY - dragStartPosRef.current.y
    );
    if (dragDistance > 6) return;

    if (containerRef.current && cameraRef.current && terrainMeshesRef.current.length > 0) {
      const rect = containerRef.current.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, cameraRef.current);
      const intersects = raycaster.intersectObjects(terrainMeshesRef.current, true);

      if (intersects.length > 0 && onInspectPoint) {
        const hit = intersects[0];
        const p = hit.point;

        // Save inspected position for 3D marker
        setInspectedPos(new THREE.Vector3(p.x, p.y + 0.03, p.z));

        // Gale Crater is centered at -4.60° N, 137.40° E (IAU 2000 areocentric frame)
        const lat = Number((-4.60 - p.z * 0.28).toFixed(4));
        const lon = Number((137.40 + p.x * 0.28).toFixed(4));

        // Model elevation mapping (-4,525m basin floor to +1,000m Mount Sharp summit)
        const tElev = Math.min(1.0, Math.max(0.0, (p.y - (-0.27)) / 0.55));
        const elevation = Math.round(-4525 + tElev * 5525);

        // Face normal in world space for slope calculation
        let slope = 7.2;
        let ny = 0.98;
        if (hit.face) {
          const worldNormal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize();
          ny = Math.min(1.0, Math.abs(worldNormal.y));
          slope = Number((Math.acos(ny) * (180 / Math.PI)).toFixed(1));
        }

        const roughness = Number((0.08 + (1 - ny) * 0.42).toFixed(2));

        // Evidence Grade calculation based on distance to Curiosity traverse corridor
        const distTraverse = Math.sqrt(Math.pow(p.x + 0.5, 2) + Math.pow(p.z + 0.4, 2));
        let evidenceGrade = 'Grade 0: HiRISE Stereo (1.0 m/px)';
        let sourceProduct = 'USGS MSL_Gale_DEM_Mosaic_1m_v3';

        if (distTraverse < 0.6) {
          evidenceGrade = 'Grade 0: HiRISE Stereo (1.0 m/px)';
          sourceProduct = 'USGS MSL_Gale_DEM_Mosaic_1m_v3';
        } else if (distTraverse < 1.6) {
          evidenceGrade = 'Grade 1: CTX Stereo (~18 m/px)';
          sourceProduct = 'MRO_CTX_Gale_Mosaic_6m';
        } else if (distTraverse < 2.5) {
          evidenceGrade = 'Grade 2: HRSC Stereo (~25 m/px)';
          sourceProduct = 'MEX_HRSC_Gale_DTM_12m';
        } else {
          evidenceGrade = 'Grade 3: MOLA Altimetry (~463 m/px)';
          sourceProduct = 'MGS_MOLA_128ppd_Global_DEM';
        }

        onInspectPoint({
          lat,
          lon,
          elevation,
          slope,
          roughness,
          evidenceGrade,
          sourceProduct,
          x: p.x,
          y: p.y,
          z: p.z,
        });
      }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    cameraDistanceRef.current = Math.max(1.2, Math.min(10.5, cameraDistanceRef.current + e.deltaY * 0.004));
  };

  const handleResetView = () => {
    if (mode === 'mission') {
      cameraRotationRef.current = { azimuth: THREE.MathUtils.degToRad(32), elevation: THREE.MathUtils.degToRad(26) };
      cameraDistanceRef.current = 2.4;
      targetLookAtRef.current.set(0.4, 0.1, 0.5);
    } else if (mode === 'replay') {
      cameraRotationRef.current = { azimuth: THREE.MathUtils.degToRad(36), elevation: THREE.MathUtils.degToRad(34) };
      cameraDistanceRef.current = 4.9;
      targetLookAtRef.current.set(0.1, 0.15, 0.1);
    } else {
      cameraRotationRef.current = { azimuth: THREE.MathUtils.degToRad(35), elevation: THREE.MathUtils.degToRad(42) };
      cameraDistanceRef.current = 6.2;
      targetLookAtRef.current.set(0, 0.2, 0);
    }
  };

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none ${pickMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'} bg-[#FAFAFA] ${className}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      role="region"
      aria-label="3D Gale Crater Terrain Viewport"
    >
      {/* 1. Orientation Compass in Top-Left */}
      <div className="absolute top-4 left-4 z-30 flex items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#EAEAEA] shadow-2xs">
        <div 
          className="w-5 h-5 rounded-full border border-[#EAEAEA] flex items-center justify-center transition-transform duration-200"
          style={{ transform: `rotate(${-compassHeading}deg)` }}
        >
          <span className="text-[9px] font-black text-[#C94726]">N</span>
        </div>
        <span className="font-mono text-[11px] font-bold text-[#111111]">
          {compassHeading}°
        </span>
      </div>

      {/* 2. Mount Sharp Elevation Label (Shown in non-replay modes) */}
      {mode !== 'replay' && (
        <div className="absolute top-4 left-32 z-30 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#EAEAEA] shadow-2xs pointer-events-auto">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#C94726]" />
            <span className="text-[12px] font-bold text-[#111111]">Mount Sharp</span>
            <span className="text-[10px] font-mono font-medium text-[#737373] bg-[#FAFAFA] px-1.5 py-0.5 rounded border border-[#EAEAEA]">
              +5,500 m peak
            </span>
          </div>
        </div>
      )}

      {/* 3. Replay Mode Floating 3D/2D Badges */}
      {mode === 'replay' && (
        <>
          {/* Rocknest Badge */}
          {replayBadgePositions.rocknest.visible && (
            <div 
              className="absolute pointer-events-none z-30 transition-transform duration-100 flex flex-col items-center"
              style={{ left: `${replayBadgePositions.rocknest.x}px`, top: `${replayBadgePositions.rocknest.y}px`, transform: 'translate(-50%, -100%)' }}
            >
              <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#EAEAEA] shadow-md flex items-center gap-2">
                <FlaskConical className="w-3.5 h-3.5 text-[#C94726]" />
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#111111] leading-tight">Rocknest</span>
                  <span className="text-[9px] font-mono text-[#737373]">Sol 53</span>
                </div>
              </div>
              <div className="w-[1px] h-3 bg-[#C94726]" />
              <div className="w-2 h-2 rounded-full border border-white bg-[#C94726] shadow-xs" />
            </div>
          )}

          {/* Active Rover Position Pulsating Marker */}
          {replayBadgePositions.rover.visible && (
            <div 
              className="absolute pointer-events-none z-30 transition-transform duration-100 flex items-center justify-center"
              style={{ left: `${replayBadgePositions.rover.x}px`, top: `${replayBadgePositions.rover.y}px`, transform: 'translate(-50%, -50%)' }}
            >
              <span className="absolute w-9 h-9 rounded-full bg-[#C94726]/30 animate-ping" />
              <div className="w-7 h-7 rounded-full bg-[#C94726] border-2 border-white shadow-lg flex items-center justify-center text-white">
                <Navigation className="w-3.5 h-3.5 rotate-45" />
              </div>
            </div>
          )}

          {/* Pahrump Hills Badge */}
          {replayBadgePositions.pahrump.visible && (
            <div 
              className="absolute pointer-events-none z-30 transition-transform duration-100 flex flex-col items-center"
              style={{ left: `${replayBadgePositions.pahrump.x}px`, top: `${replayBadgePositions.pahrump.y}px`, transform: 'translate(-50%, -100%)' }}
            >
              <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#EAEAEA] shadow-md flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-[#C94726]" />
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#111111] leading-tight">Pahrump Hills</span>
                  <span className="text-[9px] font-mono text-[#737373]">Sol 2798</span>
                </div>
              </div>
              <div className="w-[1px] h-3 bg-[#C94726]" />
              <div className="w-2 h-2 rounded-full border border-white bg-[#C94726] shadow-xs" />
            </div>
          )}

          {/* Mount Sharp Peak Badge */}
          {replayBadgePositions.mountSharp.visible && (
            <div 
              className="absolute pointer-events-none z-30 transition-transform duration-100 flex flex-col items-center"
              style={{ left: `${replayBadgePositions.mountSharp.x}px`, top: `${replayBadgePositions.mountSharp.y}px`, transform: 'translate(-50%, -100%)' }}
            >
              <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#EAEAEA] shadow-md flex items-center gap-2">
                <Mountain className="w-3.5 h-3.5 text-[#C94726]" />
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#111111] leading-tight">Mount Sharp</span>
                  <span className="text-[9px] font-mono text-[#737373]">~ 5,500 m (rel.)</span>
                </div>
              </div>
              <div className="w-[1px] h-3 bg-[#C94726]" />
              <div className="w-2 h-2 rounded-full border border-white bg-[#C94726] shadow-xs" />
            </div>
          )}
        </>
      )}

      {/* 4. Mission Planner Start & Destination Markers Overlay */}
      {mode === 'planner' && startPoint && (
        <div className="absolute top-16 left-4 z-30 flex flex-col gap-2">
          <div className="flex items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#EAEAEA] shadow-2xs">
            <span className="w-2.5 h-2.5 rounded-full bg-[#35A853]" />
            <span className="text-[11.5px] font-semibold text-[#111111]">Start: {startPoint.name}</span>
          </div>
          {destPoint && (
            <div className="flex items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#EAEAEA] shadow-2xs">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E44E20]" />
              <span className="text-[11.5px] font-semibold text-[#111111]">Target: {destPoint.name}</span>
            </div>
          )}
        </div>
      )}

      {/* 5. Science Targets 2D Pins Overlay (in Science mode or Terrain mode with science-targets active) */}
      {(mode === 'science' || (mode === 'terrain' && activeLayers['science-targets'])) && scienceTargets.map((target) => {
        const pos = screenTargetPositions[target.id];
        if (!pos || !pos.visible) return null;

        const isSelected = selectedTarget?.id === target.id;
        const color = target.type === 'drill' ? '#F07824' 
          : target.type === 'geological' ? '#4285F4' 
          : target.type === 'stratigraphic' ? '#A142E8'
          : target.type === 'sedimentary' ? '#34A853' : '#0D9488';

        return (
          <div
            key={target.id}
            style={{
              position: 'absolute',
              left: `${pos.x}px`,
              top: `${pos.y}px`,
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'auto',
              zIndex: isSelected ? 35 : 20,
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (onSelectTarget) onSelectTarget(target);
              if (onInspectPoint) {
                onInspectPoint({
                  lat: target.lat,
                  lon: target.lon,
                  elevation: target.elevation,
                  slope: target.sol > 1500 ? 11.2 : 4.8,
                  roughness: 0.19,
                  evidenceGrade: 'Grade 0: HiRISE Stereo (1.0 m/px)',
                  sourceProduct: `NASA MSL PDS (${target.name} Sol ${target.sol})`,
                });
              }
            }}
            className="group cursor-pointer"
          >
            {isSelected ? (
              <div className="relative flex flex-col items-center">
                <div className="relative w-7 h-7 flex items-center justify-center">
                  <span className="absolute w-7 h-7 rounded-full bg-[#C94726]/25 animate-ping" />
                  <span className="absolute w-4 h-4 rounded-full border-2 border-[#C94726] bg-white shadow-sm" />
                  <span className="relative w-2 h-2 rounded-full bg-[#C94726]" />
                </div>
                <div className="w-[1px] h-3.5 bg-[#C94726]" />
                <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full border border-[#EAEAEA] shadow-sm flex items-center gap-1.5 -mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-[11px] font-bold text-[#111111] whitespace-nowrap">
                    {target.name}
                  </span>
                  <span className="text-[9px] font-mono text-[#737373]">Sol {target.sol}</span>
                </div>
              </div>
            ) : (
              <div 
                className="w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm transition-transform duration-200 group-hover:scale-125"
                style={{ backgroundColor: color }}
                title={`${target.name} (Sol ${target.sol})`}
              />
            )}
          </div>
        );
      })}

      {/* Inspected Point 3D-to-2D Marker Overlay */}
      {inspectedPos && screenInspectedPos && screenInspectedPos.visible && (
        <div
          style={{
            position: 'absolute',
            left: `${screenInspectedPos.x}px`,
            top: `${screenInspectedPos.y}px`,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            zIndex: 38,
          }}
          className="flex items-center justify-center"
        >
          <span className="absolute w-8 h-8 rounded-full bg-[#D94B24]/30 animate-ping" />
          <div className="w-5 h-5 rounded-full border-2 border-white bg-[#D94B24] shadow-lg flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
          </div>
        </div>
      )}

      {/* Hovered Waypoint 3D-to-2D Callout Overlay */}
      {hoveredWaypoint && screenHoveredPos && screenHoveredPos.visible && (
        <div
          style={{
            position: 'absolute',
            left: `${screenHoveredPos.x}px`,
            top: `${screenHoveredPos.y}px`,
            transform: 'translate(-50%, -100%)',
            pointerEvents: 'none',
            zIndex: 42,
          }}
          className="flex flex-col items-center"
        >
          <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#D94B24] shadow-lg flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#D94B24] animate-ping" />
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-[#111111] leading-tight">
                Sol {hoveredWaypoint.sol}: {hoveredWaypoint.name}
              </span>
              <span className="text-[9px] font-mono text-[#737373]">
                {hoveredWaypoint.elevation} m · {hoveredWaypoint.distanceKm} km
              </span>
            </div>
          </div>
          <div className="w-[1px] h-3 bg-[#D94B24]" />
          <div className="w-2.5 h-2.5 rounded-full border-2 border-white bg-[#D94B24] shadow-xs" />
        </div>
      )}

      {/* 5.5 Astronaut First-Person Helmet Visor HUD Overlay */}
      {mode === 'mission' && viewMode === 'first-person' && (
        <div className="absolute inset-0 pointer-events-none z-25 overflow-hidden flex flex-col justify-between">
          {/* Curved Visor Frame Border Vignette */}
          <div className="absolute inset-0 pointer-events-none border-[18px] border-black/40 rounded-[48px] shadow-[inset_0_0_80px_rgba(0,0,0,0.85)]">
            <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-gradient-to-br from-amber-400/10 via-transparent to-transparent blur-2xl pointer-events-none" />
            <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-gradient-to-tl from-amber-500/10 via-transparent to-transparent blur-2xl pointer-events-none" />
          </div>

          {/* Top Visor Header Readouts */}
          <div className="relative w-full pt-16 px-6 flex items-start justify-between pointer-events-none">
            {/* Left Tactical Readout with Compass */}
            <div className="flex items-center gap-2">
              <div className="flex flex-col gap-0.5 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-white font-mono text-[9.5px]">
                <span className="text-[#34D399] font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse" />
                  EVA SUIT // HUD V4.2
                </span>
                <span className="text-white/70">INTEGRITY: 100% NOMINAL</span>
              </div>

              <div className="flex items-center gap-2 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/25 text-white font-mono shadow-md">
                <span className="text-[9px] text-[#C94726] font-bold">BEARING</span>
                <span className="text-[12px] font-black text-white px-1.5 py-0.5 rounded bg-white/10 border border-white/20">
                  {compassHeading}° {compassHeading < 22 || compassHeading >= 337 ? 'N' : compassHeading < 67 ? 'NE' : compassHeading < 112 ? 'E' : compassHeading < 157 ? 'SE' : compassHeading < 202 ? 'S' : compassHeading < 247 ? 'SW' : compassHeading < 292 ? 'W' : 'NW'}
                </span>
              </div>
            </div>

            {/* Right Location Readout */}
            <div className="flex flex-col gap-0.5 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-white font-mono text-[9.5px] text-right">
              <span className="text-[#38BDF8] font-bold">GALE CRATER // MT. SHARP</span>
              <span className="text-white/70">RAD: 0.21 mSv/d • ATM: 610 Pa</span>
            </div>
          </div>

          {/* Center Martian Holographic Targeting Reticle */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-dashed border-[#C94726]/40 animate-[spin_60s_linear_infinite]" />
              <div className="w-16 h-16 border-t-2 border-b-2 border-[#38BDF8]/70 flex items-center justify-center">
                <div className="w-8 h-8 border-l-2 border-r-2 border-[#38BDF8]/70 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#C94726]" />
                </div>
              </div>
              <div className="absolute -bottom-6 bg-black/75 px-2 py-0.5 rounded text-[9px] font-mono text-white/90 border border-white/20">
                RANGEFINDER: TERRAIN SURFACE
              </div>
            </div>
          </div>

          {/* Bottom Visor Status Banner */}
          <div className="relative w-full pb-3 px-8 flex items-center justify-center pointer-events-none">
            <div className="bg-black/80 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 text-white font-mono text-[10px] flex items-center gap-2 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-[#C94726] animate-pulse" />
              <span className="text-white font-bold">ASTRONAUT FIRST-PERSON HELMET POV</span>
              <span className="text-white/40">•</span>
              <span className="text-white/80">DRAG MOUSE TO LOOK AROUND</span>
              <span className="text-white/40">•</span>
              <span className="text-white/80">[W][A][S][D] TO WALK</span>
            </div>
          </div>
        </div>
      )}

      {/* 6. Mission Mode Floating HUD Overlays */}
      {mode === 'mission' && (
        <>
          {/* Nearby Science Target Alert Prompt (Top-Center below layers bar) */}
          {nearbyTarget && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-auto animate-bounce">
              <button
                onClick={() => onTargetClick?.(nearbyTarget.name)}
                className="bg-[#C94726] hover:bg-[#B33B1D] text-white px-4 py-2 rounded-2xl shadow-xl border border-white/30 flex items-center gap-2 text-[12px] font-bold cursor-pointer transition-transform active:scale-95"
              >
                <Camera className="w-4 h-4 text-white" />
                <span>Nearby: <strong>{nearbyTarget.name}</strong> — Press [E] or Click to Collect Sample</span>
              </button>
            </div>
          )}

          {/* Distance Progress HUD (Bottom-Left) */}
          <div className="absolute bottom-4 left-4 z-30 pointer-events-auto bg-black/75 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15 text-white shadow-xl flex flex-col gap-1 w-56">
            <span className="text-[10px] text-white/70 uppercase tracking-wider font-bold font-mono">Distance</span>
            <div className="flex items-baseline justify-between">
              <span className="text-[14px] font-extrabold font-mono text-white">
                {(missionProgress * 12.9).toFixed(1)} km <span className="text-white/60 text-[11px] font-normal">/ 12.9 km</span>
              </span>
            </div>
            <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden mt-1">
              <div 
                className="h-full bg-[#E44E20] rounded-full transition-all duration-300 shadow-sm" 
                style={{ width: `${Math.round(missionProgress * 100)}%` }} 
              />
            </div>
          </div>

          {/* WASD Character Controller Guide Pill (Bottom-Center) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center">
            <div className="bg-black/80 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/20 text-white shadow-xl flex items-center gap-2 text-[10.5px] font-mono">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-white/20 text-white font-bold text-[9.5px] border border-white/30">W</kbd>
                <kbd className="px-1 py-0.5 rounded bg-white/20 text-white font-bold text-[9.5px] border border-white/30">A</kbd>
                <kbd className="px-1 py-0.5 rounded bg-white/20 text-white font-bold text-[9.5px] border border-white/30">S</kbd>
                <kbd className="px-1 py-0.5 rounded bg-white/20 text-white font-bold text-[9.5px] border border-white/30">D</kbd>
                <span className="text-white/80 ml-0.5">Move</span>
              </span>
              <span className="text-white/30">•</span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-white/20 text-white font-bold text-[9.5px] border border-white/30">Shift</kbd>
                <span className="text-white/80">Sprint</span>
              </span>
              <span className="text-white/30">•</span>
              <span className="text-white/80">Drag Orbit</span>
              <span className="text-white/30">•</span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-[#C94726] text-white font-bold text-[9.5px] border border-white/30">E</kbd>
                <span className="text-white/80">Sample</span>
              </span>
            </div>
          </div>

          {/* Mini-Map Inset HUD (Bottom-Right) - Strictly absolute positioned */}
          <div className="absolute bottom-4 right-4 z-30 pointer-events-auto w-40 h-24 rounded-2xl overflow-hidden border border-white/25 shadow-2xl bg-black/60 backdrop-blur-md">
            <img 
              src="/images/gale-crater-aerial.png" 
              alt="Gale Crater Map Inset" 
              className="w-full h-full object-cover opacity-80" 
            />
            {/* Simulated route line in mini-map */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <path 
                d="M 24 72 Q 70 48 130 24" 
                fill="none" 
                stroke="#FFFFFF" 
                strokeWidth="2.5" 
                strokeDasharray="3 3" 
              />
              {/* Dynamic current position dot */}
              <circle 
                cx={24 + (130 - 24) * missionProgress} 
                cy={72 + (24 - 72) * missionProgress} 
                r="4.5" 
                fill="#E44E20" 
                stroke="#FFFFFF" 
                strokeWidth="2" 
              />
            </svg>
            <div className="absolute top-1.5 left-2 bg-black/75 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold text-white tracking-wider">
              RADAR
            </div>
          </div>
        </>
      )}

      {/* 7. Vertical Map Controls (Top-Right) */}
      <div 
        className="absolute top-4 right-4 z-30 flex flex-col gap-2 pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => { cameraDistanceRef.current = Math.max(1.2, cameraDistanceRef.current - 0.8); }}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-center transition-colors cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <button
          onClick={() => { cameraDistanceRef.current = Math.min(10.5, cameraDistanceRef.current + 0.8); }}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-center transition-colors cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <button
          onClick={handleResetView}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-center transition-colors cursor-pointer"
          title="Reset Camera View"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={handleToggleFullscreen}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-center transition-colors cursor-pointer"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* 8. Dynamic Scale Bar (Bottom-Left in non-mission modes) */}
      {mode !== 'mission' && (
        <div className="absolute bottom-4 left-4 z-30 pointer-events-auto flex flex-col items-start gap-1 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-[#EAEAEA] shadow-2xs">
          <div className="flex justify-between w-28 text-[8.5px] font-mono font-medium text-[#666666]">
            <span>0</span>
            <span>1.25</span>
            <span>2.5</span>
            <span>5.0 km</span>
          </div>
          <div className="w-28 h-1 bg-[#EAEAEA] rounded-full overflow-hidden flex">
            <div className="w-1/4 h-full bg-[#111111]" />
            <div className="w-1/4 h-full bg-[#C94726]" />
            <div className="w-1/4 h-full bg-[#111111]" />
            <div className="w-1/4 h-full bg-[#C94726]" />
          </div>
        </div>
      )}

      {/* 9. Floating Scientific Legend (Bottom-Right in non-mission/replay modes) */}
      {mode !== 'mission' && mode !== 'replay' && (
        <>
          {activeLayers['slope'] ? (
            <div className="absolute bottom-4 right-4 z-30 pointer-events-auto bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-[#EAEAEA] shadow-2xs flex flex-col gap-1.5 text-[10px]">
              <span className="font-bold text-[#111111] uppercase tracking-wider text-[9px]">Slope (degrees)</span>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-2.5 rounded-xs bg-[#34D399]" />
                <span className="text-[#666666]">0–5°</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#A3E635] ml-1" />
                <span className="text-[#666666]">5–10°</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#FBBF24] ml-1" />
                <span className="text-[#666666]">10–15°</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#F97316] ml-1" />
                <span className="text-[#666666]">15–20°</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#EF4444] ml-1" />
                <span className="text-[#666666]">&gt;20°</span>
              </div>
            </div>
          ) : activeLayers['elevation-dem'] ? (
            <div className="absolute bottom-4 right-4 z-30 pointer-events-auto bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-[#EAEAEA] shadow-2xs flex flex-col gap-1.5 text-[10px]">
              <span className="font-bold text-[#111111] uppercase tracking-wider text-[9px]">Elevation (MOLA Datum)</span>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-2.5 rounded-xs bg-[#1E3A8A]" />
                <span className="text-[#666666]">-4,525m</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#06B6D4] ml-1" />
                <span className="text-[#666666]">-3,700m</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#10B981] ml-1" />
                <span className="text-[#666666]">-2,300m</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#F59E0B] ml-1" />
                <span className="text-[#666666]">-700m</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#C94726] ml-1" />
                <span className="text-[#666666]">+1,000m</span>
              </div>
            </div>
          ) : activeLayers['evidence-mask'] ? (
            <div className="absolute bottom-4 right-4 z-30 pointer-events-auto bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-[#EAEAEA] shadow-2xs flex flex-col gap-1.5 text-[10px]">
              <span className="font-bold text-[#111111] uppercase tracking-wider text-[9px]">Terrain Evidence Mask</span>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-2.5 rounded-xs bg-[#10B981]" />
                <span className="text-[#666666]">G0 (HiRISE 1m)</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#2563EB] ml-1" />
                <span className="text-[#666666]">G1 (CTX 6m)</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#F59E0B] ml-1" />
                <span className="text-[#666666]">G2 (HRSC 12m)</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#7C3AED] ml-1" />
                <span className="text-[#666666]">G3 (MOLA)</span>
              </div>
            </div>
          ) : activeLayers['roughness'] ? (
            <div className="absolute bottom-4 right-4 z-30 pointer-events-auto bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-[#EAEAEA] shadow-2xs flex flex-col gap-1.5 text-[10px]">
              <span className="font-bold text-[#111111] uppercase tracking-wider text-[9px]">Roughness (RMS)</span>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-2.5 rounded-xs bg-[#38BDF8]" />
                <span className="text-[#666666]">Smooth (&lt;0.08)</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#818CF8] ml-1" />
                <span className="text-[#666666]">Moderate</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#E879F9] ml-1" />
                <span className="text-[#666666]">Rough</span>
                <span className="w-3 h-2.5 rounded-xs bg-[#F43F5E] ml-1" />
                <span className="text-[#666666]">Hazard (&gt;0.25)</span>
              </div>
            </div>
          ) : activeLayers['science-targets'] ? (
            <div className="absolute bottom-4 right-4 z-30 pointer-events-auto bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center gap-3 text-[10.5px]">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F07824]" />
                <span className="text-[#333333] font-medium">Drill Site</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
                <span className="text-[#333333] font-medium">Geological</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#A142E8]" />
                <span className="text-[#333333] font-medium">Stratigraphy</span>
              </div>
            </div>
          ) : null}
        </>
      )}

      {/* 10. Floating Science Targets Legend (Bottom-Right in Science mode) */}
      {mode === 'science' && (
        <div className="absolute bottom-4 right-4 z-30 pointer-events-auto bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center gap-3 text-[10.5px]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#F07824]" />
            <span className="text-[#333333] font-medium">Drill Site</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
            <span className="text-[#333333] font-medium">Geological</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#A142E8]" />
            <span className="text-[#333333] font-medium">Stratigraphy</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-0.5 bg-white border border-[#999999]" />
            <span className="text-[#333333] font-medium">Traverse</span>
          </div>
        </div>
      )}
    </div>
  );
};
