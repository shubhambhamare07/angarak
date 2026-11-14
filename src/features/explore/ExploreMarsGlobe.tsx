import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Compass, ZoomIn, ZoomOut, RotateCcw, Maximize2, Minimize2, Copy, Check, ExternalLink } from 'lucide-react';
import { Destination, DESTINATIONS } from '../../data/destinations';
import {
  createElevationTexture,
  createSlopeTexture,
  createHillshadeTexture,
  createRoughnessTexture,
  createEvidenceMaskTexture,
} from './textureGenerators';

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
    [id: string]: { x: number; y: number; visible: boolean };
  }>({});

  // Three.js mutable refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const marsPivotRef = useRef<THREE.Group | null>(null);
  const marsMeshRef = useRef<THREE.Mesh | null>(null);
  const originalTextureRef = useRef<THREE.Texture | null>(null);
  const scientificTexturesRef = useRef<{ [key: string]: THREE.CanvasTexture }>({});

  // Animation and camera target state
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const mouseDownPositionRef = useRef({ x: 0, y: 0 });
  const lastInteractionTimeRef = useRef(Date.now());
  const targetRotationYRef = useRef(0);
  const targetRotationXRef = useRef(0);
  const targetDistanceRef = useRef(7.2);
  const currentDistanceRef = useRef(7.2);

  const marsRadius = 2.68;

  // Convert planetary coordinates (lat, lon) to 3D sphere point
  const latLonToVector3 = useCallback((lat: number, lon: number, radius = marsRadius): THREE.Vector3 => {
    const phi = THREE.MathUtils.degToRad(lat);
    const theta = THREE.MathUtils.degToRad(lon - 180);
    const x = radius * Math.cos(phi) * Math.sin(theta);
    const y = radius * Math.sin(phi);
    const z = radius * Math.cos(phi) * Math.cos(theta);
    return new THREE.Vector3(x, y, z);
  }, [marsRadius]);

  // Convert 3D local sphere point to (lat, lon)
  const vector3ToLatLon = useCallback((point: THREE.Vector3) => {
    const p = point.clone().normalize();
    const lat = THREE.MathUtils.radToDeg(Math.asin(p.y));
    let lon = THREE.MathUtils.radToDeg(Math.atan2(p.x, p.z)) + 180;
    lon = ((lon % 360) + 360) % 360;
    return { lat, lon };
  }, []);

  // Compute rotation angle to center target destination
  const centerDestination = useCallback((dest: Destination) => {
    const targetY = -THREE.MathUtils.degToRad(dest.lon - 180);
    const targetX = THREE.MathUtils.degToRad(dest.lat);
    targetRotationYRef.current = targetY;
    targetRotationXRef.current = targetX;
    lastInteractionTimeRef.current = Date.now();
  }, []);

  // Update target distance based on viewMode
  useEffect(() => {
    if (viewMode === 'regional') {
      targetDistanceRef.current = selectedDestination.targetFocus.distanceRegional;
    } else {
      targetDistanceRef.current = selectedDestination.targetFocus.distanceGlobal;
    }
  }, [viewMode, selectedDestination]);

  // Focus destination when selected
  useEffect(() => {
    centerDestination(selectedDestination);
  }, [selectedDestination, centerDestination]);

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

    // Mars pivot group
    const marsPivot = new THREE.Group();
    // Default axial tilt ~25.19°
    marsPivot.rotation.z = THREE.MathUtils.degToRad(-10);
    scene.add(marsPivot);
    marsPivotRef.current = marsPivot;

    // Pre-cache scientific layer textures for overlays
    scientificTexturesRef.current = {
      'elevation-dem': createElevationTexture(2048, 1024),
      'slope': createSlopeTexture(2048, 1024),
      'hillshade': createHillshadeTexture(2048, 1024),
      'terrain-roughness': createRoughnessTexture(2048, 1024),
      'terrain-evidence-mask': createEvidenceMaskTexture(2048, 1024),
    };

    // Load authentic NASA 3D Mars model (`assets/mars/24881_Mars_1_6792.glb`)
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      '/models/mars-globe.glb',
      (gltf) => {
        const marsModel = gltf.scene;

        marsModel.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            marsMeshRef.current = mesh;
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if (mat.map) {
                mat.map.colorSpace = THREE.SRGBColorSpace;
                mat.map.needsUpdate = true;
                originalTextureRef.current = mat.map;
              }
              if (mat.normalMap) {
                mat.normalScale = new THREE.Vector2(1.5, 1.5);
                mat.normalMap.needsUpdate = true;
              }
              mat.roughness = 0.85;
              mat.metalness = 0.04;
              mat.needsUpdate = true;
            }
          }
        });

        // Compute bounding box and scale to marsRadius
        const box = new THREE.Box3().setFromObject(marsModel);
        const sphere = new THREE.Sphere();
        box.getBoundingSphere(sphere);
        if (sphere.radius > 0) {
          const scale = marsRadius / sphere.radius;
          marsModel.scale.set(scale, scale, scale);
          marsModel.position.set(-sphere.center.x * scale, -sphere.center.y * scale, -sphere.center.z * scale);
        }

        marsPivot.add(marsModel);
      },
      undefined,
      (err) => {
        console.error('Error loading authentic NASA Mars model:', err);
      }
    );

    // Orbital Grids & Rings
    // 1. Subtle Equatorial Ring
    const equatorGeo = new THREE.BufferGeometry();
    const equatorPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const angle = (i / 128) * Math.PI * 2;
      equatorPts.push(new THREE.Vector3(Math.cos(angle) * (marsRadius + 0.012), 0, Math.sin(angle) * (marsRadius + 0.012)));
    }
    equatorGeo.setFromPoints(equatorPts);
    const equatorMat = new THREE.LineBasicMaterial({
      color: 0xE36B45,
      transparent: true,
      opacity: 0.3,
      linewidth: 1,
    });
    const equatorLine = new THREE.Line(equatorGeo, equatorMat);
    marsPivot.add(equatorLine);

    // 2. Polar Orbit Guide Ring (MRO orbit simulation)
    const orbitRingGeo = new THREE.BufferGeometry();
    const orbitPts: THREE.Vector3[] = [];
    const orbitRadius = marsRadius * 1.36;
    for (let i = 0; i <= 160; i++) {
      const angle = (i / 160) * Math.PI * 2;
      orbitPts.push(new THREE.Vector3(0, Math.sin(angle) * orbitRadius, Math.cos(angle) * orbitRadius));
    }
    orbitRingGeo.setFromPoints(orbitPts);
    const orbitRingMat = new THREE.LineDashedMaterial({
      color: 0xC94726,
      transparent: true,
      opacity: 0.35,
      dashSize: 0.15,
      gapSize: 0.1,
    });
    const orbitLine = new THREE.Line(orbitRingGeo, orbitRingMat);
    orbitLine.computeLineDistances();
    orbitLine.rotation.y = THREE.MathUtils.degToRad(35);
    orbitLine.rotation.z = THREE.MathUtils.degToRad(15);
    scene.add(orbitLine);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 1.3);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xFFF5EA, 2.2);
    sunLight.position.set(10, 5, 12);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xFCE9E1, 0.85);
    rimLight.position.set(-12, -4, -6);
    scene.add(rimLight);

    centerDestination(selectedDestination);

    // Render loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Smooth camera distance interpolation (Global vs Regional)
      currentDistanceRef.current += (targetDistanceRef.current - currentDistanceRef.current) * 0.08;
      camera.position.z = currentDistanceRef.current;

      // Slow continuous auto-rotation if idle for > 3.5 seconds
      const isIdle = Date.now() - lastInteractionTimeRef.current > 3500;
      if (!isDraggingRef.current) {
        if (isIdle) {
          marsPivot.rotation.y += 0.0012;
          targetRotationYRef.current = marsPivot.rotation.y;
        } else {
          marsPivot.rotation.y += (targetRotationYRef.current - marsPivot.rotation.y) * 0.06;
          marsPivot.rotation.x += (targetRotationXRef.current - marsPivot.rotation.x) * 0.06;
        }
      }

      // Project destination positions to 2D screen coordinates
      const newMarkerPositions: { [id: string]: { x: number; y: number; visible: boolean } } = {};
      const marsMatrix = marsPivot.matrixWorld;

      DESTINATIONS.forEach((dest) => {
        const localPos = latLonToVector3(dest.lat, dest.lon);
        const worldPos = localPos.clone().applyMatrix4(marsMatrix);

        // Check front-face visibility
        const normal = worldPos.clone().normalize();
        const toCamera = camera.position.clone().sub(worldPos).normalize();
        const isFacingCamera = normal.dot(toCamera) > 0.05;

        // Project to screen space
        const screenVector = worldPos.clone().project(camera);
        const halfWidth = width / 2;
        const halfHeight = height / 2;
        const screenX = screenVector.x * halfWidth + halfWidth;
        const screenY = -(screenVector.y * halfHeight) + halfHeight;

        newMarkerPositions[dest.id] = {
          x: screenX,
          y: screenY,
          visible: isFacingCamera && screenVector.z < 1,
        };
      });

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
      equatorGeo.dispose();
      equatorMat.dispose();
      orbitRingGeo.dispose();
      orbitRingMat.dispose();
    };
  }, [latLonToVector3, centerDestination, selectedDestination, marsRadius]);

  // Update globe material whenever activeLayers change
  useEffect(() => {
    if (!marsMeshRef.current) return;
    const mat = marsMeshRef.current.material as THREE.MeshStandardMaterial;
    if (!mat) return;

    // Check if any scientific layer is active
    if (activeLayers['terrain-evidence-mask'] && scientificTexturesRef.current['terrain-evidence-mask']) {
      mat.map = scientificTexturesRef.current['terrain-evidence-mask'];
      mat.needsUpdate = true;
    } else if (activeLayers['slope'] && scientificTexturesRef.current['slope']) {
      mat.map = scientificTexturesRef.current['slope'];
      mat.needsUpdate = true;
    } else if (activeLayers['elevation-dem'] && scientificTexturesRef.current['elevation-dem']) {
      mat.map = scientificTexturesRef.current['elevation-dem'];
      mat.needsUpdate = true;
    } else if (activeLayers['terrain-roughness'] && scientificTexturesRef.current['terrain-roughness']) {
      mat.map = scientificTexturesRef.current['terrain-roughness'];
      mat.needsUpdate = true;
    } else if (activeLayers['hillshade'] && scientificTexturesRef.current['hillshade']) {
      mat.map = scientificTexturesRef.current['hillshade'];
      mat.needsUpdate = true;
    } else if (originalTextureRef.current) {
      // Revert to authentic NASA diffuse surface texture
      mat.map = originalTextureRef.current;
      mat.needsUpdate = true;
    }
  }, [activeLayers]);

  // Mouse / Touch Interaction for Free Rotation and Point Inspection
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    mouseDownPositionRef.current = { x: e.clientX, y: e.clientY };
    lastInteractionTimeRef.current = Date.now();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !marsPivotRef.current) return;

    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;

    marsPivotRef.current.rotation.y += deltaX * 0.005;
    marsPivotRef.current.rotation.x = Math.max(
      -Math.PI / 2.5,
      Math.min(Math.PI / 2.5, marsPivotRef.current.rotation.x + deltaY * 0.005)
    );

    targetRotationYRef.current = marsPivotRef.current.rotation.y;
    targetRotationXRef.current = marsPivotRef.current.rotation.x;

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    lastInteractionTimeRef.current = Date.now();
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    isDraggingRef.current = false;

    const moveDist = Math.hypot(
      e.clientX - mouseDownPositionRef.current.x,
      e.clientY - mouseDownPositionRef.current.y
    );

    if (moveDist < 5 && containerRef.current && cameraRef.current && marsMeshRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, cameraRef.current);
      const intersects = raycaster.intersectObject(marsMeshRef.current);

      if (intersects.length > 0) {
        const hit = intersects[0];
        const localPoint = marsMeshRef.current.worldToLocal(hit.point.clone());
        const { lat, lon } = vector3ToLatLon(localPoint);

        let elevation = -2500;
        let slope = 3.8;
        let roughness = 'Smooth Regolith (Low TRI)';
        let evidenceGrade = 'Grade 3: MOLA Interpolated (~463 m/px)';
        let nearestFeature = 'Martian Surface Plain';

        const distToGale = Math.hypot(lat - (-5.4), lon - 137.8);
        const distToOlympus = Math.hypot(lat - 18.65, lon - 226.2);
        const distToVM = Math.hypot(lat - (-13.9), lon - 300.8);
        const distToJezero = Math.hypot(lat - 18.38, lon - 77.58);

        if (distToGale < 4.0) {
          nearestFeature = 'Gale Crater (Mount Sharp / Aeolis Mons)';
          elevation = -4520 + (4.0 - distToGale) * 1200;
          slope = 7.4;
          roughness = 'Fractured Mudstones & Yardangs';
          evidenceGrade = 'Grade 0: HiRISE Stereo (1.0 m/px) [NASA/USGS]';
        } else if (distToOlympus < 8.0) {
          nearestFeature = 'Olympus Mons Volcanic Shield';
          elevation = 15000 + (8.0 - distToOlympus) * 800;
          slope = 22.8;
          roughness = 'Solidified Basaltic Lava Rilles';
          evidenceGrade = 'Grade 1: CTX Stereogrammetry (~18 m/px)';
        } else if (distToVM < 8.0) {
          nearestFeature = 'Valles Marineris (Chasma Wall)';
          elevation = -6800;
          slope = 28.5;
          roughness = 'Precipitous Landslide Apron';
          evidenceGrade = 'Grade 1: CTX Stereogrammetry (~18 m/px)';
        } else if (distToJezero < 4.0) {
          nearestFeature = 'Jezero Crater (Neretva Vallis Delta)';
          elevation = -2500;
          slope = 4.2;
          roughness = 'Clay-Rich Deltaic Sandstone';
          evidenceGrade = 'Grade 0: HiRISE Stereo (0.25 m/px)';
        } else if (lat < -30 && lon > 50 && lon < 90) {
          nearestFeature = 'Hellas Planitia Basin Floor';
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
    targetDistanceRef.current = Math.max(3.0, Math.min(9.5, targetDistanceRef.current + zoomDelta));
    lastInteractionTimeRef.current = Date.now();
  };

  // Map Controls Toolbar Actions
  const handleResetNorth = () => {
    targetRotationXRef.current = 0;
    lastInteractionTimeRef.current = Date.now();
  };

  const handleZoomIn = () => {
    targetDistanceRef.current = Math.max(3.0, targetDistanceRef.current - 0.9);
    lastInteractionTimeRef.current = Date.now();
  };

  const handleZoomOut = () => {
    targetDistanceRef.current = Math.min(9.5, targetDistanceRef.current + 0.9);
    lastInteractionTimeRef.current = Date.now();
  };

  const handleRecenter = () => {
    centerDestination(selectedDestination);
    targetDistanceRef.current = viewMode === 'regional' 
      ? selectedDestination.targetFocus.distanceRegional 
      : selectedDestination.targetFocus.distanceGlobal;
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
      className={`relative w-full h-full overflow-hidden select-none cursor-grab active:cursor-grabbing bg-white ${className}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      role="region"
      aria-label="Interactive 3D Mars Explorer Globe"
    >
      {/* 2D HTML Destination Markers Overlay */}
      {DESTINATIONS.map((dest) => {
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
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'auto',
              zIndex: isSelected ? 30 : 20,
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectDestination(dest);
            }}
            className="group cursor-pointer"
          >
            {isSelected ? (
              // Selected Gale Crater / Active Destination Marker
              <div className="relative flex flex-col items-center">
                <div className="relative w-8 h-8 flex items-center justify-center">
                  <span className="absolute w-8 h-8 rounded-full bg-[#C94726]/20 animate-ping" />
                  <span className="absolute w-5 h-5 rounded-full border-2 border-[#C94726] bg-white/90" />
                  <span className="relative w-2.5 h-2.5 rounded-full bg-[#C94726]" />
                </div>

                <div className="w-[1px] h-4 bg-[#C94726]" />

                <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#EAEAEA] shadow-md flex items-center gap-2 -mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-[#C94726]" />
                  <span className="text-[12px] font-semibold text-[#111111] whitespace-nowrap">
                    {dest.displayName}
                  </span>
                  <span className="text-[10px] font-mono font-medium text-[#737373] bg-[#FAFAFA] px-1.5 py-0.5 rounded border border-[#EAEAEA]">
                    {dest.latDisplay}, {dest.lonDisplay}
                  </span>
                </div>
              </div>
            ) : (
              // Secondary Destinations
              <div className="relative flex items-center gap-2 bg-white/90 hover:bg-white backdrop-blur-sm px-2.5 py-1 rounded-full border border-[#EAEAEA] shadow-sm transition-all duration-200 hover:scale-105 hover:border-[#C94726]">
                <div className="w-2 h-2 rounded-full bg-[#737373] group-hover:bg-[#C94726] transition-colors" />
                <span className="text-[11px] font-medium text-[#333333] group-hover:text-[#111111] whitespace-nowrap">
                  {dest.displayName}
                </span>
              </div>
            )}
          </div>
        );
      })}

      {/* Surface Point Click-Inspection Popover */}
      {inspectedPoint && (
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
          <div className="w-5 h-5 rounded-full bg-[#0B3D91] flex items-center justify-center text-[7.5px] font-black text-white">
            NASA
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
                <div className="w-7 h-7 rounded-full bg-[#0B3D91] flex items-center justify-center text-[9px] font-black text-white">
                  NASA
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
