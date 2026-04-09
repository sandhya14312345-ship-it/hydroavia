

// const imgurl = "http://localhost:3000/api/splat/point_cloud.splat";

import { useParams } from "react-router-dom";

// import { useEffect, useRef } from "react";
// import * as THREE from "three";
// import { SplatMesh } from "@sparkjsdev/spark";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

// const SPLAT_URL = "http://localhost:3000/api/splat/point_cloud.ply";
//    const plyurl=imgurl;
// export default function PlyView() {
//     const containerRef = useRef(null);
//     const controlsRef = useRef(null);

//     const panCamera = (dx, dy) => {
//         const controls = controlsRef.current;
//         if (!controls) return;

//         const camera = controls.object;

//         // camera direction vectors
//         const right = new THREE.Vector3();
//         const up = new THREE.Vector3();

//         camera.getWorldDirection(right);
//         right.cross(camera.up).normalize(); // right direction
//         up.copy(camera.up).normalize();      // up direction

//         const panSpeed = 0.02;

//         const move = new THREE.Vector3()
//             .addScaledVector(right, dx * panSpeed)
//             .addScaledVector(up, dy * panSpeed);

//         camera.position.add(move);
//         controls.target.add(move);

//         controls.update();
//     };


//     const zoomCamera = (direction) => {
//         const controls = controlsRef.current;
//         if (!controls) return;

//         const camera = controls.object;
//         const target = controls.target;

//         // Direction from camera → target
//         const dir = new THREE.Vector3()
//             .subVectors(target, camera.position)
//             .normalize();

//         const zoomSpeed = 0.2; // adjust sensitivity

//         camera.position.addScaledVector(dir, direction * zoomSpeed);

//         controls.update();
//     };

//     const rotateVertical = (angle) => {
//         const controls = controlsRef.current;
//         if (!controls) return;

//         const camera = controls.object;
//         const target = controls.target;

//         const offset = new THREE.Vector3().subVectors(camera.position, target);

//         const spherical = new THREE.Spherical().setFromVector3(offset);
//         spherical.phi += angle;

//         // prevent flip
//         spherical.phi = Math.max(0.01, Math.min(Math.PI - 0.01, spherical.phi));

//         offset.setFromSpherical(spherical);
//         camera.position.copy(target).add(offset);

//         controls.update();
//     };

//     const rotateHorizontal = (angle) => {
//         const controls = controlsRef.current;
//         if (!controls) return;

//         const camera = controls.object;
//         const target = controls.target;

//         const offset = new THREE.Vector3().subVectors(camera.position, target);

//         const spherical = new THREE.Spherical().setFromVector3(offset);
//         spherical.theta += angle;

//         offset.setFromSpherical(spherical);
//         camera.position.copy(target).add(offset);

//         controls.update();
//     };
// const takeScreenshot = () => {
//     const renderer = controlsRef.current;
//     if (!renderer) return;

//     const canvas = renderer.domElement;

//     // Convert canvas to image
//     const image = canvas.toDataURL("image/png");

//     // Download
//     const link = document.createElement("a");
//     link.href = image;
//     link.download = `splat-view-${Date.now()}.png`;
//     link.click();
// };
//     useEffect(() => {
//         if (!containerRef.current) return;

//         const container = containerRef.current;
//         const width = container.clientWidth;
//         const height = container.clientHeight;

//         /* ---------------- Scene ---------------- */
//         const scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x111111);

//         /* ---------------- Camera --------------- */
//         const camera = new THREE.PerspectiveCamera(60, width / height, 0.01, 5000);
//         camera.position.set(0, 0, 3);
//         camera.up.set(0, 1, 0);

//         /* ---------------- Renderer ------------- */
//         const renderer = new THREE.WebGLRenderer({ antialias: true });
//         renderer.setSize(width, height);
//         renderer.setPixelRatio(window.devicePixelRatio);
//         container.appendChild(renderer.domElement);

//         /* ---------------- Controls ------------- */
//         const controls = new OrbitControls(camera, renderer.domElement);
//         controlsRef.current = controls;

//         controls.enableDamping = true;
//         controls.dampingFactor = 0.07;

//         // Zoom
//         controls.enableZoom = true;
//         controls.zoomSpeed = 1.2;

//         // Full 360 rotation
//         controls.enableRotate = true;
//         controls.rotateSpeed = 0.6;
//         controls.minPolarAngle = 0;
//         controls.maxPolarAngle = Math.PI;

//         // Pan
//         controls.enablePan = true;
//         controls.panSpeed = 0.6;
//         controls.screenSpacePanning = true;

//         /* ---------------- Load Splat ------------ */
//         const splat = new SplatMesh({ url: plyurl });

//         splat.scale.set(1, 1, 1);      // never mirror

//         splat.rotation.x = Math.PI;
//         splat.rotation.y = Math.PI;


//         scene.add(splat);

//         splat.onLoad = () => {
//             const box = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             const size = box.getSize(new THREE.Vector3()).length();

//             camera.position.copy(center);
//             camera.position.z += size * 1.2;

//             controls.target.copy(center);
//             controls.minDistance = size * 0.05;
//             controls.maxDistance = size * 5;
//             controls.update();
//         };

//         /* ---------------- Resize --------------- */
//         const onResize = () => {
//             const w = container.clientWidth;
//             const h = container.clientHeight;
//             camera.aspect = w / h;
//             camera.updateProjectionMatrix();
//             renderer.setSize(w, h);
//         };
//         window.addEventListener("resize", onResize);

//         /* ---------------- Render Loop ---------- */
//         const animate = () => {
//             requestAnimationFrame(animate);
//             controls.update();
//             renderer.render(scene, camera);
//         };
//         animate();

//         return () => {
//             window.removeEventListener("resize", onResize);
//             controls.dispose();
//             renderer.dispose();
//             container.removeChild(renderer.domElement);
//         };
//     }, []);


//     const actionRef = useRef(null);

//     const startContinuousAction = (action) => {
//         if (actionRef.current) return;

//         const loop = () => {
//             console.log("action running");
//             action();

//             actionRef.current = requestAnimationFrame(loop);
//         };

//         actionRef.current = requestAnimationFrame(loop);
//     };

//     const stopContinuousAction = () => {
//         if (actionRef.current) {
//             cancelAnimationFrame(actionRef.current);
//             actionRef.current = null;
//         }
//     };

//     /* ------------ Button Actions ------------ */
//     const zoomIn = () => zoomCamera(1);
//     const zoomOut = () => zoomCamera(-1);

//     const rotateLeft = () => rotateHorizontal(0.15);
//     const rotateRight = () => rotateHorizontal(-0.15);
//     const rotateUp = () => rotateVertical(-0.15);
//     const rotateDown = () => rotateVertical(0.15);

//     const panLeft = () => panCamera(-1, 0);
//     const panRight = () => panCamera(1, 0);
//     const panUp = () => panCamera(0, 1);
//     const panDown = () => panCamera(0, -1);

//     return (
//         <div
//             ref={containerRef}
//             style={{ width: "100%", height: "80vh", position: "relative" }}
//         >
//             {/* ----------- On-Screen Controls ----------- */}
//           <button className="btn btn-primary" onClick={takeScreenshot}>Sc</button>
//         </div>
//     );
// }


// import { useEffect, useRef } from "react";
// import * as THREE from "three";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
// import { SplatMesh } from "@sparkjsdev/spark";

// const plyurl = `/v1/webapi/layers/file/6953abfb4a9563a5281db3c8`

//   function PlyView() {
//     const containerRef = useRef(null);
//     const controlsRef = useRef(null);

//     const sceneRef = useRef(null);
//     const cameraRef = useRef(null);
//     const rendererRef = useRef(null);

//     /* ---------------- Screenshot ---------------- */
//     const takeScreenshot = () => {
//         const renderer = rendererRef.current;
//         const scene = sceneRef.current;
//         const camera = cameraRef.current;

//         if (!renderer || !scene || !camera) return;

//         // FORCE render before capture (IMPORTANT)
//         renderer.render(scene, camera);

//         const dataURL = renderer.domElement.toDataURL("image/png");

//         const link = document.createElement("a");
//         link.href = dataURL;
//         link.download = `splat-view-${Date.now()}.png`;
//         document.body.appendChild(link);
//         link.click();
//         document.body.removeChild(link);
//     };

//     /* ---------------- Camera Helpers ---------------- */
//     const zoomCamera = (dir) => {
//         const controls = controlsRef.current;
//         if (!controls) return;

//         const cam = controls.object;
//         const target = controls.target;

//         const direction = new THREE.Vector3()
//             .subVectors(target, cam.position)
//             .normalize();

//         cam.position.addScaledVector(direction, dir * 0.3);
//         controls.update();
//     };

//     const rotateHorizontal = (angle) => {
//         const controls = controlsRef.current;
//         if (!controls) return;

//         const cam = controls.object;
//         const target = controls.target;

//         const offset = new THREE.Vector3().subVectors(cam.position, target);
//         const spherical = new THREE.Spherical().setFromVector3(offset);

//         spherical.theta += angle;

//         offset.setFromSpherical(spherical);
//         cam.position.copy(target).add(offset);
//         controls.update();
//     };

//     const rotateVertical = (angle) => {
//         const controls = controlsRef.current;
//         if (!controls) return;

//         const cam = controls.object;
//         const target = controls.target;

//         const offset = new THREE.Vector3().subVectors(cam.position, target);
//         const spherical = new THREE.Spherical().setFromVector3(offset);

//         spherical.phi = Math.max(0.05, Math.min(Math.PI - 0.05, spherical.phi + angle));

//         offset.setFromSpherical(spherical);
//         cam.position.copy(target).add(offset);
//         controls.update();
//     };

//     /* ---------------- Three Init ---------------- */
//     useEffect(() => {
//         if (!containerRef.current) return;

//         const container = containerRef.current;
//         const width = container.clientWidth;
//         const height = container.clientHeight;

//         /* Scene */
//         const scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x111111);

//         /* Camera */
//         const camera = new THREE.PerspectiveCamera(60, width / height, 0.01, 5000);
//         camera.position.set(0, 0, 3);

//         /* Renderer */
//         const renderer = new THREE.WebGLRenderer({
//             antialias: true,
//             preserveDrawingBuffer: true,
//             alpha: true
//         });

//         renderer.setSize(width, height);
//         renderer.setPixelRatio(window.devicePixelRatio);
//         container.appendChild(renderer.domElement);

//         /* Controls */
//         const controls = new OrbitControls(camera, renderer.domElement);
//         controls.enableDamping = true;
//         controls.dampingFactor = 0.08;
//         controls.rotateSpeed = 0.6;
//         controls.zoomSpeed = 1.2;
//         controls.panSpeed = 0.6;

//         /* Store refs */
//         sceneRef.current = scene;
//         cameraRef.current = camera;
//         rendererRef.current = renderer;
//         controlsRef.current = controls;

//         /* Load SPLAT */
//         const splat = new SplatMesh({ url: plyurl });
//         splat.scale.set(1, 1, 1);
//         splat.rotation.x = Math.PI;
//         splat.rotation.y = Math.PI;
//         scene.add(splat);

//         splat.onLoad = () => {
//             const box = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             const size = box.getSize(new THREE.Vector3()).length();

//             camera.position.copy(center);
//             camera.position.z += size * 1.2;
//             controls.target.copy(center);

//             controls.minDistance = size * 0.05;
//             controls.maxDistance = size * 5;
//             controls.update();
//         };

//         /* Resize */
//         const onResize = () => {
//             const w = container.clientWidth;
//             const h = container.clientHeight;
//             camera.aspect = w / h;
//             camera.updateProjectionMatrix();
//             renderer.setSize(w, h);
//         };
//         window.addEventListener("resize", onResize);

//         /* Render Loop */
//         const animate = () => {
//             requestAnimationFrame(animate);
//             controls.update();
//             renderer.render(scene, camera);
//         };
//         animate();

//         return () => {
//             window.removeEventListener("resize", onResize);
//             controls.dispose();
//             renderer.dispose();
//             container.removeChild(renderer.domElement);
//         };
//     }, []);

//     return (
//         <div
//             ref={containerRef}
//             style={{ width: "100%", height: "80vh", position: "relative" }}
//         >
//             {/* Screenshot Button */}
//             <button
//                 onClick={takeScreenshot}
//                 style={{
//                     position: "absolute",
//                     top: 12,
//                     right: 12,
//                     zIndex: 10,
//                     padding: "8px 12px",
//                     background: "#000",
//                     color: "#fff",
//                     border: "1px solid #444",
//                     borderRadius: "6px",
//                     cursor: "pointer"
//                 }}
//             >
//                  Screenshot
//             </button>
//         </div>
//     );
// }

// import { useEffect, useRef } from "react";
// import * as THREE from "three";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
// import { SplatMesh } from "@sparkjsdev/spark";
// import { PLYLoader } from "three/examples/jsm/loaders/PLYLoader";

// const plyurl = `/v1/webapi/layers/file/6953abfb4a9563a5281db3c8`;

// export default function PlyView() {
//     const containerRef = useRef(null);
//     const cameraRef = useRef(null);
//     const rendererRef = useRef(null);
//     const sceneRef = useRef(null);
//     const controlsRef = useRef(null);

//     const splatRef = useRef(null);
//     const pointPositionsRef = useRef(null); // 👈 real points

//     /* ---------------- Click picking ---------------- */
//     const onClick = (event) => {
//         const camera = cameraRef.current;
//         const renderer = rendererRef.current;
//         const points = pointPositionsRef.current;

//         if (!camera || !renderer || !points) return;

//         const rect = renderer.domElement.getBoundingClientRect();

//         const mouse = new THREE.Vector2(
//             ((event.clientX - rect.left) / rect.width) * 2 - 1,
//             -((event.clientY - rect.top) / rect.height) * 2 + 1
//         );

//         const raycaster = new THREE.Raycaster();
//         raycaster.setFromCamera(mouse, camera);

//         let closest = null;
//         let minDist = Infinity;

//         const temp = new THREE.Vector3();

//         for (let i = 0; i < points.count; i++) {
//             temp.set(
//                 points.getX(i),
//                 points.getY(i),
//                 points.getZ(i)
//             );

//             const dist = raycaster.ray.distanceToPoint(temp);

//             if (dist < minDist) {
//                 minDist = dist;
//                 closest = temp.clone();
//             }
//         }

//         if (closest) {
//             console.log("✅ Picked point:", closest);
//             addMarker(closest);
//         }
//     };

//     /* ---------------- Marker ---------------- */
//     const addMarker = (pos) => {
//         const scene = sceneRef.current;
//         if (!scene) return;

//         const m = new THREE.Mesh(
//             new THREE.SphereGeometry(0.01, 12, 12),
//             new THREE.MeshBasicMaterial({ color: 0xff0000 })
//         );
//         m.position.copy(pos);
//         scene.add(m);
//     };

//     /* ---------------- Init ---------------- */
//     useEffect(() => {
//         const container = containerRef.current;
//         if (!container) return;

//         const width = container.clientWidth;
//         const height = container.clientHeight;

//         const scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x111111);

//         const camera = new THREE.PerspectiveCamera(60, width / height, 0.01, 5000);
//         camera.position.set(0, 0, 3);

//         const renderer = new THREE.WebGLRenderer({ antialias: true });
//         renderer.setSize(width, height);
//         container.appendChild(renderer.domElement);

//         const controls = new OrbitControls(camera, renderer.domElement);
//         controls.enableDamping = true;

//         sceneRef.current = scene;
//         cameraRef.current = camera;
//         rendererRef.current = renderer;
//         controlsRef.current = controls;

//         /* 🔥 SparkJS SPLAT (render only) */
//         const splat = new SplatMesh({ url: plyurl });
//         splat.rotation.x = Math.PI;
//         splat.rotation.y = Math.PI;
//         scene.add(splat);
//         splatRef.current = splat;

//         splat.onLoad = () => {
//             const box = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             const size = box.getSize(new THREE.Vector3()).length();

//             camera.position.copy(center);
//             camera.position.z += size * 1.2;
//             controls.target.copy(center);
//             controls.update();
//         };

//         /* 🔥 Load SAME PLY for point access */
//         const plyLoader = new PLYLoader();
//         plyLoader.load(plyurl, (geometry) => {
//             pointPositionsRef.current = geometry.attributes.position;
//             console.log("📦 PLY points loaded:", geometry.attributes.position.count);
//         });

//         renderer.domElement.addEventListener("click", onClick);

//         const animate = () => {
//             requestAnimationFrame(animate);
//             controls.update();
//             renderer.render(scene, camera);
//         };
//         animate();

//         return () => {
//             renderer.domElement.removeEventListener("click", onClick);
//             controls.dispose();
//             renderer.dispose();
//             container.removeChild(renderer.domElement);
//         };
//     }, []);

//     return (
//         <div
//             ref={containerRef}
//             style={{ width: "100%", height: "80vh" }}
//         />
//     );
// }


// export default PlyView;


// import { callfun } from "../../superspl/dist/index.js"

function About() {

   
 const { projectID } = useParams();
 
console.log("ghjk")
   return (
      <>
<div></div>
         <iframe
            // src="https://superspl.at/editor"
            src={`/superspl/dist/index.html?plyfile=${projectID}`}
            style={{ width: "100%", height: "85vh", border: "none" }}
            title="SuperSplat Editor"
         /> 

      </>
   );
}

export default About;