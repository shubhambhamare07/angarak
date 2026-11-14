import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface ForegroundAstronautRover3DProps {
  className?: string;
}

export const ForegroundAstronautRover3D: React.FC<ForegroundAstronautRover3DProps> = ({ 
  className = "" 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth || 640;
    let height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Realistic Planetary Lighting (Sun from top-left, warm Mars ambient)
    const sunLight = new THREE.DirectionalLight(0xFFF6EA, 2.8);
    sunLight.position.set(-6, 9, 7);
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0xE59876, 1.4);
    scene.add(ambientLight);

    const groundBounceLight = new THREE.DirectionalLight(0xC95B32, 0.9);
    groundBounceLight.position.set(0, -5, 2);
    scene.add(groundBounceLight);

    const rimLight = new THREE.DirectionalLight(0xFFFFFF, 0.7);
    rimLight.position.set(6, 4, -5);
    scene.add(rimLight);

    const gltfLoader = new GLTFLoader();

    // Helper: Contact shadow disk under objects
    const createShadow = (x: number, z: number, rx: number, rz: number, opacity = 0.55) => {
      const shadowGeo = new THREE.PlaneGeometry(rx * 2, rz * 2);
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d')!;
      const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, `rgba(40, 15, 8, ${opacity})`);
      grad.addColorStop(0.5, `rgba(40, 15, 8, ${opacity * 0.4})`);
      grad.addColorStop(1, 'rgba(40, 15, 8, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);

      const shadowTex = new THREE.CanvasTexture(canvas);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      });
      const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.set(x, -0.84, z);
      scene.add(shadowMesh);
      return shadowMesh;
    };

    // 1. Load Astronaut Model (`assets/astronaut/astronaut_by_jungle_jim.glb`)
    let astronautModel: THREE.Group | null = null;
    gltfLoader.load(
      '/models/astronaut.glb',
      (gltf) => {
        astronautModel = gltf.scene;
        // Compute bounding box to set exact height and feet level
        const box = new THREE.Box3().setFromObject(astronautModel);
        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);

        // Target height ~ 1.7 units
        const scale = 1.7 / (size.y || 1);
        astronautModel.scale.set(scale, scale, scale);

        // Center on X/Z and place feet at Y = -0.85
        astronautModel.position.set(
          -1.45 - (center.x * scale),
          -0.85 - (box.min.y * scale),
          0.3 - (center.z * scale)
        );

        // Turn astronaut to face toward the Mars globe in center-left (~45 deg)
        astronautModel.rotation.y = Math.PI * 0.32;

        astronautModel.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              mat.roughness = 0.65;
              mat.metalness = 0.15;
            }
          }
        });

        scene.add(astronautModel);
        createShadow(-1.45, 0.3, 0.65, 0.55, 0.65);
        setLoaded(true);
      },
      undefined,
      (err) => {
        console.warn('Could not load astronaut 3D model:', err);
      }
    );

    // 2. Load Curiosity Rover Model (`assets/rover/24584_Curiosity_static.glb`)
    let roverModel: THREE.Group | null = null;
    gltfLoader.load(
      '/models/curiosity-rover.glb',
      (gltf) => {
        roverModel = gltf.scene;
        const box = new THREE.Box3().setFromObject(roverModel);
        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);

        // Target length ~ 1.95 units
        const maxHoriz = Math.max(size.x, size.z) || 1;
        const scale = 1.95 / maxHoriz;
        roverModel.scale.set(scale, scale, scale);

        // Position to the right of astronaut at X ≈ 1.25, feet on ground at Y = -0.85
        roverModel.position.set(
          1.25 - (center.x * scale),
          -0.85 - (box.min.y * scale),
          -0.15 - (center.z * scale)
        );

        // Angle rover naturally toward the landscape
        roverModel.rotation.y = -Math.PI * 0.22;

        roverModel.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              mat.roughness = 0.7;
              mat.metalness = 0.2;
            }
          }
        });

        scene.add(roverModel);
        createShadow(1.25, -0.15, 1.15, 0.95, 0.6);
        setLoaded(true);
      },
      undefined,
      (err) => {
        console.warn('Could not load Curiosity rover 3D model:', err);
      }
    );

    // Render loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 640;
      height = container.clientHeight || 320;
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
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`relative pointer-events-none select-none ${className}`}
      aria-label="3D Astronaut and Curiosity Rover on Martian terrain"
    />
  );
};

