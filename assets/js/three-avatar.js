/**
 * 3D Cybernetic Geometric Avatar (Three.js)
 * Immersive interactive 3D hero avatar that tracks mouse movements with smooth inertia.
 * Features:
 * - Multi-layered wireframe cybernetic core with glowing energy crystal
 * - Concentric gyroscopic orbital rings (cyan #00F0FF & violet #c084fc)
 * - Orbiting floating particle cloud
 * - Smooth mouse lerp / damping reaction
 * - Rendered over transparent canvas preserving the background video sequence
 */

(function () {
  'use strict';

  function initCyberAvatar() {
    const container = document.getElementById('hero-3d-avatar-container');
    if (!container || typeof THREE === 'undefined') return;

    // Dimensions
    let width = container.clientWidth || 340;
    let height = container.clientHeight || 340;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 7.5;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Group for mouse-reactive tilt
    const avatarGroup = new THREE.Group();
    scene.add(avatarGroup);

    // 1. Inner Energy Core (Octahedron crystal)
    const coreGeo = new THREE.OctahedronGeometry(1.1, 0);
    const coreMat = new THREE.MeshPhongMaterial({
      color: 0x00F0FF,
      emissive: 0x0077aa,
      specular: 0xffffff,
      shininess: 100,
      flatShading: true,
      transparent: true,
      opacity: 0.85
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    avatarGroup.add(coreMesh);

    // 2. Outer Cybernetic Wireframe Shell (Icosahedron)
    const shellGeo = new THREE.IcosahedronGeometry(1.8, 1);
    const shellMat = new THREE.MeshBasicMaterial({
      color: 0x38BDF8,
      wireframe: true,
      transparent: true,
      opacity: 0.4
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    avatarGroup.add(shellMesh);

    // Vertex points on outer shell
    const pointsMat = new THREE.PointsMaterial({
      color: 0xc084fc,
      size: 0.08,
      transparent: true,
      opacity: 0.9
    });
    const shellPoints = new THREE.Points(shellGeo, pointsMat);
    avatarGroup.add(shellPoints);

    // 3. Concentric Gyroscopic Orbital Rings
    // Ring 1 (Cyan)
    const ringGeo1 = new THREE.TorusGeometry(2.35, 0.022, 16, 100);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x00F0FF,
      transparent: true,
      opacity: 0.75
    });
    const ringMesh1 = new THREE.Mesh(ringGeo1, ringMat1);
    ringMesh1.rotation.x = Math.PI / 3;
    avatarGroup.add(ringMesh1);

    // Ring 2 (Purple / Violet #c084fc)
    const ringGeo2 = new THREE.TorusGeometry(2.65, 0.02, 16, 100);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.65
    });
    const ringMesh2 = new THREE.Mesh(ringGeo2, ringMat2);
    ringMesh2.rotation.y = Math.PI / 4;
    ringMesh2.rotation.x = -Math.PI / 6;
    avatarGroup.add(ringMesh2);

    // Ring 3 (Outer subtle azure orbit)
    const ringGeo3 = new THREE.TorusGeometry(3.0, 0.015, 16, 100);
    const ringMat3 = new THREE.MeshBasicMaterial({
      color: 0x38BDF8,
      transparent: true,
      opacity: 0.4
    });
    const ringMesh3 = new THREE.Mesh(ringGeo3, ringMat3);
    ringMesh3.rotation.z = Math.PI / 5;
    avatarGroup.add(ringMesh3);

    // 4. Floating Particle Cloud
    const particleCount = 140;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 2.0 + Math.random() * 1.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = radius * Math.cos(phi);
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const cloudMat = new THREE.PointsMaterial({
      color: 0xc084fc,
      size: 0.05,
      transparent: true,
      opacity: 0.65
    });
    const particleCloud = new THREE.Points(particleGeo, cloudMat);
    avatarGroup.add(particleCloud);

    // 5. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const cyanPointLight = new THREE.PointLight(0x00F0FF, 2.2, 50);
    cyanPointLight.position.set(4, 4, 4);
    scene.add(cyanPointLight);

    const purplePointLight = new THREE.PointLight(0xc084fc, 2.0, 50);
    purplePointLight.position.set(-4, -3, 3);
    scene.add(purplePointLight);

    // Mouse Tracking with Smooth Inertia
    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;

    function onMouseMove(event) {
      const rect = container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const deltaX = (event.clientX - centerX) / (window.innerWidth * 0.5);
      const deltaY = (event.clientY - centerY) / (window.innerHeight * 0.5);

      targetRotY = deltaX * 0.9;
      targetRotX = deltaY * 0.7;
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    // Handle Resize
    function onResize() {
      if (!container) return;
      width = container.clientWidth || 340;
      height = container.clientHeight || 340;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }
    window.addEventListener('resize', onResize);

    // Animation Loop
    let clock = new THREE.Clock();
    let animId;

    function animate() {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Autonomous continuous rotation
      coreMesh.rotation.y = elapsed * 0.45;
      coreMesh.rotation.x = elapsed * 0.3;

      shellMesh.rotation.y = -elapsed * 0.25;
      shellMesh.rotation.z = elapsed * 0.15;

      ringMesh1.rotation.z = elapsed * 0.5;
      ringMesh2.rotation.y = elapsed * 0.4;
      ringMesh3.rotation.x = -elapsed * 0.35;

      particleCloud.rotation.y = elapsed * 0.12;

      // Smooth lerp toward mouse position
      currentRotX += (targetRotX - currentRotX) * 0.05;
      currentRotY += (targetRotY - currentRotY) * 0.05;

      avatarGroup.rotation.x = currentRotX;
      avatarGroup.rotation.y = currentRotY;

      // Subtle breathing scale oscillation
      const pulse = 1 + Math.sin(elapsed * 2.2) * 0.035;
      coreMesh.scale.set(pulse, pulse, pulse);

      renderer.render(scene, camera);
    }

    animate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCyberAvatar);
  } else {
    initCyberAvatar();
  }
})();
