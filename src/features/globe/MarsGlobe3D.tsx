import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface MarsGlobe3DProps {
  onSelectGaleCrater?: () => void;
  className?: string;
}

export const MarsGlobe3D: React.FC<MarsGlobe3DProps> = ({ 
  onSelectGaleCrater,
  className = "" 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Screen coordinate state for the 2D HTML Gale Crater callout
  const [galeMarker, setGaleMarker] = useState<{
    visible: boolean;
    x: number;
    y: number;
  }>({ visible: false, x: 0, y: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth || 600;
    let height = container.clientHeight || 600;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 1000);
    camera.position.set(0, 0, 7.8);

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Group holding Mars globe
    const marsPivot = new THREE.Group();
    // Tilt Mars axis ~25.19 degrees
    marsPivot.rotation.z = THREE.MathUtils.degToRad(-12);
    marsPivot.rotation.x = THREE.MathUtils.degToRad(8);
    scene.add(marsPivot);

    const marsRadius = 2.68;

    // Load authentic NASA 3D Mars Globe model (`assets/mars/24881_Mars_1_6792.glb`)
    let marsModel: THREE.Group | null = null;
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      '/models/mars-globe.glb',
      (gltf) => {
        marsModel = gltf.scene;

        // Traverse mesh and ensure proper color space and materials
        marsModel.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if (mat.map) {
                mat.map.colorSpace = THREE.SRGBColorSpace;
                mat.map.needsUpdate = true;
              }
              if (mat.normalMap) {
                mat.normalScale = new THREE.Vector2(1.4, 1.4);
                mat.normalMap.needsUpdate = true;
              }
              mat.roughness = 0.85;
              mat.metalness = 0.04;
              mat.needsUpdate = true;
            }
          }
        });

        // Compute bounding box to scale precisely to marsRadius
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
        console.error('Error loading NASA Mars GLB:', err);
      }
    );

    // Thin Orbital Ellipse behind/around Mars (as shown in reference image)
    const orbitCurve = new THREE.EllipseCurve(
      0, 0,             // ax, aY
      4.1, 1.85,        // xRadius, yRadius
      0, 2 * Math.PI,   // aStartAngle, aEndAngle
      false,            // aClockwise
      0                 // aRotation
    );
    const orbitPoints = orbitCurve.getPoints(140);
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0xCCCCCC,
      transparent: true,
      opacity: 0.65,
      linewidth: 1.5,
    });
    const orbitLine = new THREE.Line(orbitGeo, orbitMat);
    orbitLine.rotation.x = THREE.MathUtils.degToRad(68);
    orbitLine.rotation.z = THREE.MathUtils.degToRad(-24);
    orbitLine.position.set(0.1, 0, 0);
    scene.add(orbitLine);

    // Gale Crater 3D Coordinate Point on Mars Surface
    // lat = -5.40°, lon = 137.80°
    const phi = THREE.MathUtils.degToRad(-5.4);
    const theta = THREE.MathUtils.degToRad(137.8 - 180);
    const galeLocalPos = new THREE.Vector3(
      marsRadius * Math.cos(phi) * Math.sin(theta),
      marsRadius * Math.sin(phi),
      marsRadius * Math.cos(phi) * Math.cos(theta)
    );

    // Lighting (Warm planetary directional sunlight and ambient)
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 1.35);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xFFF6EA, 2.4);
    sunLight.position.set(8, 5, 10);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xF8D7C9, 0.7);
    fillLight.position.set(-10, -3, -4);
    scene.add(fillLight);

    // Drag Interaction State
    let isDragging = false;
    let prevMousePos = { x: 0, y: 0 };
    let lastInteractionTime = Date.now();
    let userRotY = 0;
    let userRotX = 0;

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMousePos = { x: e.clientX, y: e.clientY };
      lastInteractionTime = Date.now();
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMousePos.x;
      const deltaY = e.clientY - prevMousePos.y;

      userRotY += deltaX * 0.005;
      userRotX = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, userRotX + deltaY * 0.005));

      marsPivot.rotation.y = userRotY;
      marsPivot.rotation.x = THREE.MathUtils.degToRad(8) + userRotX;

      prevMousePos = { x: e.clientX, y: e.clientY };
      lastInteractionTime = Date.now();
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    // Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Slow, continuous axial rotation (~120s per revolution)
      // Pauses when user interacts, smoothly resumes after 3.5s of inactivity
      if (!isDragging && Date.now() - lastInteractionTime > 3500) {
        marsPivot.rotation.y += 0.0012;
        userRotY = marsPivot.rotation.y;
      }

      // Compute Gale Crater 2D Screen Position
      const galeWorldPos = galeLocalPos.clone().applyMatrix4(marsPivot.matrixWorld);

      // Check if Gale Crater is on the visible front hemisphere
      const normal = galeWorldPos.clone().normalize();
      const toCamera = camera.position.clone().sub(galeWorldPos).normalize();
      const isFacing = normal.dot(toCamera) > 0.05;

      // Project to 2D screen coordinates
      const screenPos = galeWorldPos.clone().project(camera);
      const halfWidth = width / 2;
      const halfHeight = height / 2;
      const screenX = screenPos.x * halfWidth + halfWidth;
      const screenY = -(screenPos.y * halfHeight) + halfHeight;

      setGaleMarker({
        visible: isFacing && screenPos.z < 1,
        x: screenX,
        y: screenY,
      });

      renderer.render(scene, camera);
    };

    animate();

    // Window Resize Handler
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 600;
      height = container.clientHeight || 600;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      domElement.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      orbitGeo.dispose();
      orbitMat.dispose();
    };
  }, []);

  const handleGaleClick = () => {
    if (onSelectGaleCrater) {
      onSelectGaleCrater();
    } else {
      navigate('/explore');
    }
  };

  return (
    <div 
      ref={containerRef} 
      className={`relative w-full h-full cursor-grab active:cursor-grabbing select-none ${className}`}
      aria-label="3D Interactive Mars Planetary Globe"
    >
      {/* Geographically Anchored Gale Crater Marker Overlay */}
      {galeMarker.visible && (
        <div
          style={{
            position: 'absolute',
            left: `${galeMarker.x}px`,
            top: `${galeMarker.y}px`,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'auto',
          }}
          className="z-30 group cursor-pointer"
          onClick={handleGaleClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') handleGaleClick(); }}
          aria-label="Gale Crater: Curiosity Rover and Mount Sharp"
        >
          {/* Target Center with Pulsing Concentric Rings */}
          <div className="relative flex flex-col items-center">
            
            <div className="relative w-8 h-8 flex items-center justify-center">
              <span className="absolute w-8 h-8 rounded-full bg-[#C94726]/25 animate-ping pointer-events-none" />
              <span className="absolute w-5 h-5 rounded-full border-2 border-[#C94726] bg-white/90 shadow-sm" />
              <span className="relative w-2.5 h-2.5 rounded-full bg-[#C94726]" />
            </div>

            {/* Thin Leader Line */}
            <div className="w-[1px] h-5 bg-[#C94726]/80" />

            {/* White Floating Information Card */}
            <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[#EAEAEA] shadow-md flex items-center gap-2 -mt-0.5 transition-all duration-200 group-hover:scale-105 group-hover:border-[#C94726]">
              <span className="w-2 h-2 rounded-full bg-[#C94726]" />
              <div className="flex flex-col text-left">
                <span className="text-[12px] font-bold text-[#111111] leading-tight whitespace-nowrap">
                  Gale Crater
                </span>
                <span className="text-[9.5px] font-medium text-[#737373] leading-tight whitespace-nowrap">
                  Curiosity Rover • Mount Sharp
                </span>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
