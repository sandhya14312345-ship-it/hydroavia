

const imgurl = "http://localhost:3000/api/splat/point_cloud.splat";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SplatMesh } from "@sparkjsdev/spark";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

export default function SparkSplatViewer() {
  const containerRef = useRef(null);
  const viewerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || viewerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    // Camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.01, 5000);
    camera.position.set(0, 0, 3);
    camera.up.set(0, 1, 0); // 🔑 important

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // 🔓 FULL 360 ROTATION
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;
    controls.enablePan = true;
    controls.enableZoom = true;

    // Load splat
    const splat = new SplatMesh({
      url: imgurl,
    });

    // ❌ DO NOT MIRROR
    splat.scale.set(1, 1, 1);

    // ✅ Fix reversed view (safe)
    splat.rotation.x = Math.PI;

    splat.rotation.y = Math.PI;
// splat.rotation. = Math.PI;

    scene.add(splat);

    // Auto-fit camera
    splat.onLoad = () => {
      const box = new THREE.Box3().setFromObject(splat);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3()).length();

      camera.position.copy(center);
      camera.position.z += size * 1.2;

      controls.target.copy(center);
      controls.update();
    };

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    viewerRef.current = { renderer };

    return () => {
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "90%" }}
    />
  );
}

