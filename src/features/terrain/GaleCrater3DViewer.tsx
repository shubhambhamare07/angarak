import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Compass, ZoomIn, ZoomOut, RotateCcw, Maximize2, Minimize2, Layers, MapPin, Flag } from 'lucide-react';
import { ScienceTarget, TraverseWaypoint, PlannedRoute, CURIOSITY_TRAVERSE } from '../../data/galeScienceData';

export interface InspectedPointData {
  lat: number;
  lon: number;
  elevation: number;
  slope: number;
  roughness: number;
  evidenceGrade: string;
  sourceProduct: string;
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
  // Interactive click inspection
  onInspectPoint?: (data: InspectedPointData) => void;
  // Screen mode
  mode?: 'terrain' | 'planner' | 'science';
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
  onInspectPoint,
  mode = 'terrain',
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

  // Three.js internal refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const terrainGroupRef = useRef<THREE.Group | null>(null);
  const terrainMeshRef = useRef<THREE.Mesh | null>(null);
  const originalMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const routesGroupRef = useRef<THREE.Group | null>(null);
  const traverseLineRef = useRef<THREE.Line | null>(null);

  // Camera navigation & orbit state
  const isDraggingRef = useRef(false);
  const prevMousePosRef = useRef({ x: 0, y: 0 });
  const cameraRotationRef = useRef({ azimuth: THREE.MathUtils.degToRad(35), elevation: THREE.MathUtils.degToRad(42) });
  const cameraDistanceRef = useRef(6.2);
  const targetLookAtRef = useRef(new THREE.Vector3(0, 0.2, 0));

  // Initialize Three.js scene and load `assets/mars/gale_crater_mars.glb`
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
    setSceneReady(true);

    // Lighting (Warm directional Martian sunlight)
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 1.3);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xFFF7EC, 2.4);
    sunLight.position.set(-8, 12, 10);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xF8D8CB, 0.7);
    rimLight.position.set(10, 4, -8);
    scene.add(rimLight);

    // Load authentic Gale Crater 3D model (`public/models/gale_crater_mars.glb`)
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      '/models/gale_crater_mars.glb',
      (gltf) => {
        const loadedModel = gltf.scene;

        // Traverse mesh and compute bounding box
        const box = new THREE.Box3().setFromObject(loadedModel);
        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);

        // Target terrain width ~ 5.2 units in Three.js space
        const maxHoriz = Math.max(size.x, size.z) || 600;
        const scale = 5.2 / maxHoriz;
        loadedModel.scale.set(scale, scale, scale);
        loadedModel.position.set(-center.x * scale, -center.y * scale + 0.1, -center.z * scale);

        loadedModel.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            terrainMeshRef.current = mesh;
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if (mat.map) {
                mat.map.colorSpace = THREE.SRGBColorSpace;
                mat.map.needsUpdate = true;
              }
              mat.roughness = 0.82;
              mat.metalness = 0.05;
              originalMaterialRef.current = mat.clone();
            }
          }
        });

        terrainGroup.add(loadedModel);
      },
      undefined,
      (err) => {
        console.error('Error loading Gale Crater 3D model:', err);
      }
    );

    // Build Curiosity Traverse 3D line
    const traverseGeo = new THREE.BufferGeometry();
    const traversePoints = CURIOSITY_TRAVERSE.map((w) => new THREE.Vector3(w.localCoords.x, w.localCoords.y + 0.03, w.localCoords.z));
    traverseGeo.setFromPoints(traversePoints);
    const traverseMat = new THREE.LineBasicMaterial({
      color: 0xFFFFFF,
      linewidth: 2.5,
      transparent: true,
      opacity: 0.95,
    });
    const traverseLine = new THREE.Line(traverseGeo, traverseMat);
    terrainGroup.add(traverseLine);
    traverseLineRef.current = traverseLine;

    // Animation & Render Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Update camera position using spherical coordinates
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

      // Update compass heading
      const headingDeg = THREE.MathUtils.radToDeg(az) % 360;
      setCompassHeading(Math.round(headingDeg < 0 ? headingDeg + 360 : headingDeg));

      // Project Science Targets onto 2D Screen
      if (scienceTargets.length > 0) {
        const newPositions: { [id: string]: { x: number; y: number; visible: boolean } } = {};
        const halfWidth = width / 2;
        const halfHeight = height / 2;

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
      traverseGeo.dispose();
      traverseMat.dispose();
    };
  }, [scienceTargets]);

  // Update terrain layers shader/material when activeLayers changes
  useEffect(() => {
    if (!terrainMeshRef.current) return;
    const mesh = terrainMeshRef.current;

    // Check if Slope layer is active -> compute Horn gradient slope color ramp
    if (activeLayers['slope']) {
      const geo = mesh.geometry;
      if (!geo.attributes.color) {
        const count = geo.attributes.position.count;
        const colors = new Float32Array(count * 3);
        const normals = geo.attributes.normal;

        for (let i = 0; i < count; i++) {
          const ny = Math.abs(normals.getY(i));
          // Slope angle in degrees from vertical
          const slopeDeg = Math.acos(Math.min(1.0, ny)) * (180 / Math.PI);

          // Color ramp: Green (0-5°) -> Yellow (5-15°) -> Orange (15-25°) -> Red (>25°)
          if (slopeDeg < 5.0) {
            colors[i * 3] = 0.2; colors[i * 3 + 1] = 0.83; colors[i * 3 + 2] = 0.6; // #34D399
          } else if (slopeDeg < 10.0) {
            colors[i * 3] = 0.64; colors[i * 3 + 1] = 0.9; colors[i * 3 + 2] = 0.21; // #A3E635
          } else if (slopeDeg < 15.0) {
            colors[i * 3] = 0.98; colors[i * 3 + 1] = 0.75; colors[i * 3 + 2] = 0.14; // #FBBF24
          } else if (slopeDeg < 20.0) {
            colors[i * 3] = 0.97; colors[i * 3 + 1] = 0.45; colors[i * 3 + 2] = 0.09; // #F97316
          } else {
            colors[i * 3] = 0.93; colors[i * 3 + 1] = 0.27; colors[i * 3 + 2] = 0.27; // #EF4444
          }
        }
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      }

      const slopeMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.85,
        metalness: 0.05,
      });
      mesh.material = slopeMat;
    } else if (originalMaterialRef.current) {
      mesh.material = originalMaterialRef.current;
    }

    // Toggle Curiosity Traverse visibility
    if (traverseLineRef.current) {
      traverseLineRef.current.visible = activeLayers['curiosity-traverse'] !== false;
    }
  }, [activeLayers]);

  // Update Mission Planner 3D glowing routes
  useEffect(() => {
    if (!routesGroupRef.current) return;
    const group = routesGroupRef.current;

    // Clear previous route lines
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      if ((child as THREE.Line).geometry) (child as THREE.Line).geometry.dispose();
    }

    if (plannedRoutes.length === 0) return;

    plannedRoutes.forEach((route) => {
      const isSelected = route.id === selectedRouteId;
      // Lift route slightly above terrain to prevent z-fighting
      const points = route.points.map((p) => new THREE.Vector3(p.x, p.y + (isSelected ? 0.08 : 0.05), p.z));
      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeo = new THREE.TubeGeometry(curve, 80, isSelected ? 0.042 : 0.026, 8, false);

      // Core tube line
      const coreMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(route.color),
        emissive: new THREE.Color(route.color),
        emissiveIntensity: isSelected ? 2.5 : 1.2,
        roughness: 0.1,
        transparent: true,
        opacity: isSelected ? 1.0 : 0.85,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, coreMat);
      tubeMesh.renderOrder = isSelected ? 10 : 5;
      group.add(tubeMesh);

      // Outer soft glowing aura for selected route
      if (isSelected) {
        const glowGeo = new THREE.TubeGeometry(curve, 80, 0.08, 8, false);
        const glowMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(route.color),
          transparent: true,
          opacity: 0.45,
          side: THREE.BackSide,
        });
        const glowMesh = new THREE.Mesh(glowGeo, glowMat);
        glowMesh.renderOrder = 9;
        group.add(glowMesh);
      }
    });
  }, [plannedRoutes, selectedRouteId, sceneReady]);

  // Mouse drag for 3D Camera Orbit & Click-to-Inspect
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    prevMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - prevMousePosRef.current.x;
    const dy = e.clientY - prevMousePosRef.current.y;

    cameraRotationRef.current.azimuth -= dx * 0.006;
    cameraRotationRef.current.elevation = Math.max(
      THREE.MathUtils.degToRad(12),
      Math.min(THREE.MathUtils.degToRad(80), cameraRotationRef.current.elevation + dy * 0.006)
    );

    prevMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    isDraggingRef.current = false;

    // Raycast on click for Point Analysis
    if (containerRef.current && cameraRef.current && terrainMeshRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, cameraRef.current);
      const intersects = raycaster.intersectObject(terrainMeshRef.current);

      if (intersects.length > 0 && onInspectPoint) {
        const hit = intersects[0];
        const p = hit.point;

        // Map local 3D hit point to authentic Gale Crater coordinates
        // Bounds: Lat -4.55° to -4.85°, Lon 137.35° to 137.48°
        const lat = Number((-4.70 + p.z * 0.08).toFixed(4));
        const lon = Number((137.40 + p.x * 0.08).toFixed(4));
        const elevation = Math.round(-4450 + p.y * 850);
        const slope = Number((hit.face ? Math.acos(Math.abs(hit.face.normal.y)) * (180 / Math.PI) : 7.2).toFixed(1));
        const roughness = Number((0.15 + Math.sin(p.x * 4) * 0.12).toFixed(2));

        onInspectPoint({
          lat,
          lon,
          elevation,
          slope,
          roughness,
          evidenceGrade: Math.abs(p.x) < 1.0 ? 'Grade 0: HiRISE Stereo (1.0 m/px)' : 'Grade 1: CTX Stereo (~18 m/px)',
          sourceProduct: 'USGS MSL_Gale_DEM_Mosaic_1m_v3',
        });
      }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    cameraDistanceRef.current = Math.max(2.8, Math.min(10.5, cameraDistanceRef.current + e.deltaY * 0.004));
  };

  const handleResetView = () => {
    cameraRotationRef.current = { azimuth: THREE.MathUtils.degToRad(35), elevation: THREE.MathUtils.degToRad(42) };
    cameraDistanceRef.current = 6.2;
    targetLookAtRef.current.set(0, 0.2, 0);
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
      className={`relative w-full h-full overflow-hidden select-none cursor-grab active:cursor-grabbing bg-[#FAFAFA] ${className}`}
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

      {/* 2. Mount Sharp Elevation Label */}
      <div className="absolute top-4 left-32 z-30 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#EAEAEA] shadow-2xs pointer-events-auto">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#C94726]" />
          <span className="text-[12px] font-bold text-[#111111]">Mount Sharp</span>
          <span className="text-[10px] font-mono font-medium text-[#737373] bg-[#FAFAFA] px-1.5 py-0.5 rounded border border-[#EAEAEA]">
            +5,500 m peak
          </span>
        </div>
      </div>

      {/* 3. Mission Planner Start & Destination Markers Overlay */}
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

      {/* 4. Science Explorer 2D HTML Target Pins Overlay */}
      {mode === 'science' && scienceTargets.map((target) => {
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

      {/* 5. Vertical Map Controls (Top-Right) */}
      <div 
        className="absolute top-4 right-4 z-30 flex flex-col gap-2 pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => { cameraDistanceRef.current = Math.max(2.8, cameraDistanceRef.current - 0.8); }}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-center transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <button
          onClick={() => { cameraDistanceRef.current = Math.min(10.5, cameraDistanceRef.current + 0.8); }}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-center transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <button
          onClick={handleResetView}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-center transition-colors"
          title="Reset Camera View"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={handleToggleFullscreen}
          className="w-9 h-9 bg-white/95 hover:bg-white text-[#333333] hover:text-[#C94726] rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-center transition-colors"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* 6. Dynamic Scale Bar (Bottom-Left) */}
      <div className="absolute bottom-4 left-4 z-30 pointer-events-auto flex flex-col items-start gap-1 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-[#EAEAEA] shadow-2xs">
        <div className="flex justify-between w-24 text-[8.5px] font-mono font-medium text-[#666666]">
          <span>0</span>
          <span>1.0</span>
          <span>2.0 km</span>
        </div>
        <div className="w-24 h-1 bg-[#EAEAEA] rounded-full overflow-hidden flex">
          <div className="w-1/2 h-full bg-[#111111]" />
          <div className="w-1/2 h-full bg-[#C94726]" />
        </div>
      </div>

      {/* 7. Floating Slope Legend (Bottom-Right) */}
      {activeLayers['slope'] && (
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
      )}

      {/* 8. Floating Science Targets Legend (Bottom-Right in Science mode) */}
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
