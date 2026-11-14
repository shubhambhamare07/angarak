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

  // Screen coordinate state for the 2D HTML Gale Crater tooltip
  const [galeMarker, setGaleMarker] = useState<{
    visible: boolean;
    x: number;
    y: number;
  }>({ visible: false, x: 0, y: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Dimensions
    let width = container.clientWidth || 600;
    let height = container.clientHeight || 600;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    camera.position.set(0, 0, 7.5);

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Group holding Mars globe
    const marsPivot = new THREE.Group();
    // Tilt Mars axis ~25.19 degrees
    marsPivot.rotation.z = THREE.MathUtils.degToRad(-12);
    marsPivot.rotation.x = THREE.MathUtils.degToRad(8);
    scene.add(marsPivot);

    const marsRadius = 2.65;

    // Create high-resolution procedural Mars texture as instant baseline
    const createMarsTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 2048;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d')!;

      // Base Mars ochre gradient
      const grad = ctx.createLinearGradient(0, 0, 0, 1024);
      grad.addColorStop(0, '#E88B69'); // North polar hood tone
      grad.addColorStop(0.2, '#D76C43');
      grad.addColorStop(0.5, '#BD5228'); // Equatorial deserts
      grad.addColorStop(0.8, '#9E3C1B');
      grad.addColorStop(1, '#E88B69'); // South polar
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 2048, 1024);

      // Darker albedo features (Syrtis Major, Sinus Meridiani, Mare Erythraeum)
      ctx.fillStyle = '#612111';
      ctx.beginPath();
      // Syrtis Major
      ctx.ellipse(1350, 480, 160, 190, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Valles Marineris canyon network
      ctx.strokeStyle = '#4A150A';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(480, 560);
      ctx.bezierCurveTo(620, 580, 780, 550, 920, 530);
      ctx.stroke();

      // Mare Tyrrhenum / Cimmerium belt
      ctx.fillStyle = 'rgba(85, 28, 14, 0.55)';
      ctx.beginPath();
      ctx.ellipse(1500, 680, 320, 120, -0.15, 0, Math.PI * 2);
      ctx.ellipse(900, 680, 240, 90, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Impact Craters & High-frequency regolith noise
      for (let i = 0; i < 400; i++) {
        const x = Math.random() * 2048;
        const y = Math.random() * 1024;
        const r = Math.random() * 24 + 3;
        ctx.fillStyle = Math.random() > 0.4 ? 'rgba(70, 20, 8, 0.3)' : 'rgba(235, 150, 115, 0.25)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        // Crater rim
        ctx.strokeStyle = 'rgba(245, 175, 140, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Gale Crater highlight spot on texture (lat -5.4, lon 137.8)
      // lon 137.8° -> x = (137.8/360)*2048 ≈ 784
      // lat -5.4° -> y = ((90 - (-5.4))/180)*1024 ≈ 542
      ctx.fillStyle = 'rgba(227, 107, 69, 0.85)';
      ctx.beginPath();
      ctx.arc(784, 542, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      return new THREE.CanvasTexture(canvas);
    };

    const marsTexture = createMarsTexture();

    // Mars Mesh
    const sphereGeo = new THREE.SphereGeometry(marsRadius, 96, 96);
    const marsMat = new THREE.MeshStandardMaterial({
      map: marsTexture,
      roughness: 0.88,
      metalness: 0.05,
    });
    const marsMesh = new THREE.Mesh(sphereGeo, marsMat);
    marsPivot.add(marsMesh);

    // Attempt to load GLTF 3D Mars model if available, smoothly applying its material/geometry
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      '/models/mars-globe.glb',
      (gltf) => {
        const loadedModel = gltf.scene;
        // Compute bounding sphere to scale precisely to marsRadius
        const box = new THREE.Box3().setFromObject(loadedModel);
        const sphere = new THREE.Sphere();
        box.getBoundingSphere(sphere);
        if (sphere.radius > 0) {
          const scale = marsRadius / sphere.radius;
          loadedModel.scale.set(scale, scale, scale);
          loadedModel.position.set(-sphere.center.x * scale, -sphere.center.y * scale, -sphere.center.z * scale);
        }
        // Replace or blend with loaded detailed NASA mesh
        marsPivot.remove(marsMesh);
        marsPivot.add(loadedModel);
      },
      undefined,
      (err) => {
        // High-res procedural mesh remains active smoothly
        console.debug('Using high-definition procedural Mars globe baseline');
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
    const orbitPoints = orbitCurve.getPoints(120);
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0xEAEAEA,
      transparent: true,
      opacity: 0.75,
      linewidth: 1.5,
    });
    const orbitLine = new THREE.Line(orbitGeo, orbitMat);
    orbitLine.rotation.x = THREE.MathUtils.degToRad(68);
    orbitLine.rotation.z = THREE.MathUtils.degToRad(-24);
    orbitLine.position.set(0.1, 0, 0);
    scene.add(orbitLine);

    // Secondary subtle circular outer guide
    const outerGuideCurve = new THREE.EllipseCurve(0, 0, 4.4, 4.4, 0, 2 * Math.PI, false, 0);
    const outerGuideGeo = new THREE.BufferGeometry().setFromPoints(outerGuideCurve.getPoints(140));
    const outerGuideMat = new THREE.LineDashedMaterial({
      color: 0xE0E0E0,
      dashSize: 0.15,
      gapSize: 0.35,
      transparent: true,
      opacity: 0.35,
    });
    const outerGuideLine = new THREE.Line(outerGuideGeo, outerGuideMat);
    outerGuideLine.computeLineDistances();
    outerGuideLine.rotation.x = THREE.MathUtils.degToRad(65);
    outerGuideLine.rotation.z = THREE.MathUtils.degToRad(-20);
    scene.add(outerGuideLine);

    // Subtle atmospheric rim sprite/glow
    const atmosphereGeo = new THREE.SphereGeometry(marsRadius * 1.018, 64, 64);
    const atmosphereMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.2);
          gl_FragColor = vec4(0.92, 0.55, 0.35, 0.45) * intensity;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeo, atmosphereMat);
    scene.add(atmosphereMesh);

    // Lighting setup matching reference (warm light from upper-left, soft ambient)
    const sunLight = new THREE.DirectionalLight(0xFFF2E6, 2.2);
    sunLight.position.set(-6, 3.5, 5);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xE36B45, 0.85);
    rimLight.position.set(4, -2, -3);
    scene.add(rimLight);

    const ambientLight = new THREE.AmbientLight(0x40251C, 0.95);
    scene.add(ambientLight);

    // Gale Crater Geodetic Coordinates
    // Latitude: -5.40°, Longitude: 137.80° East
    const galeLatRad = THREE.MathUtils.degToRad(-5.4);
    const galeLonRad = THREE.MathUtils.degToRad(137.8);

    // 3D marker object attached to rotating Mars surface
    const galeAnchor = new THREE.Object3D();
    // Position on sphere
    const xPos = marsRadius * Math.cos(galeLatRad) * Math.cos(galeLonRad);
    const yPos = marsRadius * Math.sin(galeLatRad);
    const zPos = marsRadius * Math.cos(galeLatRad) * Math.sin(galeLonRad);
    galeAnchor.position.set(xPos, yPos, zPos);
    marsPivot.add(galeAnchor);

    // Small 3D glowing dot on Gale Crater
    const dotGeo = new THREE.SphereGeometry(0.06, 16, 16);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xE36B45 });
    const dotMesh = new THREE.Mesh(dotGeo, dotMat);
    galeAnchor.add(dotMesh);

    // Interactive mouse rotation variables
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let autoRotationSpeed = 0.0018; // Slow, elegant rotation (120s per cycle)

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      marsPivot.rotation.y += deltaX * 0.005;
      marsPivot.rotation.x += deltaY * 0.003;
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Touch support for mobile/tablets
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        prevMouseX = e.touches[0].clientX;
        prevMouseY = e.touches[0].clientY;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - prevMouseX;
      const deltaY = e.touches[0].clientY - prevMouseY;
      prevMouseX = e.touches[0].clientX;
      prevMouseY = e.touches[0].clientY;
      marsPivot.rotation.y += deltaX * 0.005;
      marsPivot.rotation.x += deltaY * 0.003;
    };
    const onTouchEnd = () => {
      isDragging = false;
    };

    domElement.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    // Handle container resize
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;
    const tempVec = new THREE.Vector3();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Continuous slow axial rotation
      if (!isDragging) {
        marsPivot.rotation.y += autoRotationSpeed;
      }

      // Project Gale Crater anchor to screen space for the 2D tooltip
      galeAnchor.getWorldPosition(tempVec);
      
      // Compute dot product with camera direction to determine visibility on front hemisphere
      const cameraDir = camera.position.clone().sub(tempVec).normalize();
      const normalDir = tempVec.clone().normalize();
      const isFacing = normalDir.dot(cameraDir) > 0.05;

      // Project 3D coordinate to normalized device coordinates (-1 to +1)
      tempVec.project(camera);

      // Map to container pixel coordinates
      const screenX = (tempVec.x * 0.5 + 0.5) * width;
      const screenY = (-(tempVec.y * 0.5) + 0.5) * height;

      setGaleMarker({
        visible: isFacing && tempVec.z < 1.0,
        x: screenX,
        y: screenY,
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      domElement.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', handleResize);

      if (container.contains(domElement)) {
        container.removeChild(domElement);
      }
      renderer.dispose();
      sphereGeo.dispose();
      marsMat.dispose();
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
      className={`relative w-full h-full select-none cursor-grab active:cursor-grabbing ${className}`}
      aria-label="3D Interactive Mars Globe"
    >
      {/* Geographically Anchored Gale Crater Pin & Tooltip */}
      {galeMarker.visible && (
        <div
          style={{
            position: 'absolute',
            left: `${galeMarker.x}px`,
            top: `${galeMarker.y}px`,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'auto',
          }}
          className="z-20 transition-opacity duration-300"
        >
          {/* Pulsing Target Dot on Mars surface */}
          <div className="relative flex items-center justify-center">
            <span className="w-5 h-5 rounded-full bg-[#E36B45]/30 animate-ping absolute" />
            <span className="w-3.5 h-3.5 rounded-full bg-[#C94726] border-2 border-white shadow-md relative z-10" />
            
            {/* Callout Card & Leader Line */}
            <div 
              onClick={handleGaleClick}
              className="absolute left-6 -top-14 group cursor-pointer bg-white/95 hover:bg-white backdrop-blur-md border border-[#EAEAEA] rounded-[14px] py-2 px-3.5 shadow-[0_8px_25px_rgba(0,0,0,0.12)] flex items-center gap-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg w-[190px]"
            >
              {/* Mountain / Crater Icon */}
              <div className="w-7 h-7 rounded-lg bg-[#FAF0EC] flex items-center justify-center flex-shrink-0 text-[#C94726]">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2">
                  <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
                </svg>
              </div>

              {/* Text Information */}
              <div className="text-left flex-1 min-w-0">
                <span className="block font-sans font-bold text-[13px] text-[#111111] leading-tight group-hover:text-[#C94726] transition-colors">
                  Gale Crater
                </span>
                <span className="block font-sans text-[11px] text-[#737373] leading-tight truncate mt-0.5">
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

