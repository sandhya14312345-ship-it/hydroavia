


// import { useEffect, useRef } from "react";
// import * as THREE from "three";
// import { SplatMesh } from "@sparkjsdev/spark"; // only SplatMesh

// export default function SparkSplatViewer() {
//   const containerRef = useRef(null);
//   const viewerRef = useRef(null);

//   useEffect(() => {
//     if (!containerRef.current) return;
//     if (viewerRef.current) return;

//     const scene = new THREE.Scene();
//     const camera = new THREE.PerspectiveCamera(
//       60,
//       containerRef.current.clientWidth / containerRef.current.clientHeight,
//       0.1,
//       1000
//     );
//     camera.position.set(0, 0, 3);

//     const renderer = new THREE.WebGLRenderer();
//     renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
//     containerRef.current.appendChild(renderer.domElement);

//     const animate = () => {
//       renderer.render(scene, camera);
//       requestAnimationFrame(animate);
//     };

//     // SplatMesh loads internally on creation
//     const splat = new SplatMesh({
//       url: "http://localhost:3000/api/splat/ploy_cloud.ply",
//     });

//     scene.add(splat);

//     animate();

//     viewerRef.current = { renderer, scene };

//     return () => {
//       renderer.dispose();
//     };
//   }, []);

//   return <div ref={containerRef} style={{ width: "50vw", height: "50vh" }} />;
// }

// const url="http://localhost:3000/api/splat/point_cloud.ply"
const imgurl="http://localhost:3000/api/splat/point_cloud.splat"
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SplatMesh } from "@sparkjsdev/spark";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

export default function SparkSplatViewer() {
  const containerRef = useRef(null);
  const viewerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (viewerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    // Camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.01, 5000);
    camera.position.set(0, 0, 10);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // Load splat
    const splat = new SplatMesh({
      url: imgurl,
    });

    scene.add(splat);

    // 🔥 Auto-fit camera once splat is ready
    splat.onLoad = () => {
      const box = new THREE.Box3().setFromObject(splat);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3()).length();

      camera.position.copy(center);
      camera.position.z += size * 0.8;

      controls.target.copy(center);
      controls.update();
    };

    // Render loop
    const animate = () => {
      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    viewerRef.current = { renderer, scene };

    return () => {
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "100%" }}
    />
  );
}


// const url="http://localhost:3000/api/splat/point_cloud.ply"

// import { useEffect, useRef } from "react";
// import * as THREE from "three";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
// import { PLYLoader } from "three/examples/jsm/loaders/PLYLoader.js";



// export default function PlyViewer() {
//   const containerRef = useRef(null);
//   const sceneRef = useRef(null);
//   const rendererRef = useRef(null);
//   const controlsRef = useRef(null);

//   useEffect(() => {
//     if (!containerRef.current) return;

//     // Scene and Camera
//     const scene = new THREE.Scene();
//     scene.background = new THREE.Color(0x111111);

//     const camera = new THREE.PerspectiveCamera(
//       60,
//       containerRef.current.clientWidth / containerRef.current.clientHeight,
//       0.1,
//       1000
//     );
//     camera.position.set(0, 0, 3);

//     // Renderer
//     const renderer = new THREE.WebGLRenderer({ antialias: true });
//     renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
//     containerRef.current.appendChild(renderer.domElement);

//     // OrbitControls
//     const controls = new OrbitControls(camera, renderer.domElement);
//     controls.enableDamping = true;
//     controls.dampingFactor = 0.05;

//     // Lights
//     const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
//     scene.add(ambientLight);

//     const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
//     directionalLight.position.set(5, 5, 5);
//     scene.add(directionalLight);

//     // Load PLY
//     const loader = new PLYLoader();
//     loader.load(
//       url,
//       (geometry) => {
//         geometry.computeVertexNormals();

//         const material = new THREE.MeshStandardMaterial({
//           color: 0x156289,
//           flatShading: true,
//           side: THREE.DoubleSide,
//         });

//         const mesh = new THREE.Mesh(geometry, material);
//         mesh.scale.multiplyScalar(0.01); // scale down if large
//         scene.add(mesh);
//       },
//       (xhr) => {
//         console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
//       },
//       (error) => {
//         console.error("Error loading PLY:", error);
//       }
//     );

//     // Animation loop
//     const animate = () => {
//       requestAnimationFrame(animate);
//       controls.update();
//       renderer.render(scene, camera);
//     };
//     animate();

//     // Save refs for cleanup
//     sceneRef.current = scene;
//     rendererRef.current = renderer;
//     controlsRef.current = controls;

//     // Handle resize
//     const handleResize = () => {
//       if (!containerRef.current) return;
//       camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
//       camera.updateProjectionMatrix();
//       renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
//     };
//     window.addEventListener("resize", handleResize);

//     // Cleanup
//     return () => {
//       window.removeEventListener("resize", handleResize);
//       controls.dispose();
//       renderer.dispose();
//       sceneRef.current = null;
//       rendererRef.current = null;
//       controlsRef.current = null;
//       containerRef.current.removeChild(renderer.domElement);
//     };
//   }, [url]);

//   return <div ref={containerRef} style={{ width: "70vw", height: "70vh" }} />;
// }
