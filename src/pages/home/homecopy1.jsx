import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SplatMesh } from "@sparkjsdev/spark";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

const SPLAT_URL = "http://localhost:3000/api/splat/point_cloud.splat";

export default function SparkSplatViewer() {
  const containerRef = useRef(null);
  const controlsRef = useRef(null);

  const panCamera = (dx, dy) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const camera = controls.object;

    // camera direction vectors
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();

    camera.getWorldDirection(right);
    right.cross(camera.up).normalize(); // right direction
    up.copy(camera.up).normalize();      // up direction

    const panSpeed = 0.02;

    const move = new THREE.Vector3()
      .addScaledVector(right, dx * panSpeed)
      .addScaledVector(up, dy * panSpeed);

    camera.position.add(move);
    controls.target.add(move);

    controls.update();
  };


  const zoomCamera = (direction) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const camera = controls.object;
    const target = controls.target;

    // Direction from camera → target
    const dir = new THREE.Vector3()
      .subVectors(target, camera.position)
      .normalize();

    const zoomSpeed = 0.2; // adjust sensitivity

    camera.position.addScaledVector(dir, direction * zoomSpeed);

    controls.update();
  };

  const rotateVertical = (angle) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const camera = controls.object;
    const target = controls.target;

    const offset = new THREE.Vector3().subVectors(camera.position, target);

    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.phi += angle;

    // prevent flip
    spherical.phi = Math.max(0.01, Math.min(Math.PI - 0.01, spherical.phi));

    offset.setFromSpherical(spherical);
    camera.position.copy(target).add(offset);

    controls.update();
  };

  const rotateHorizontal = (angle) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const camera = controls.object;
    const target = controls.target;

    const offset = new THREE.Vector3().subVectors(camera.position, target);

    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.theta += angle;

    offset.setFromSpherical(spherical);
    camera.position.copy(target).add(offset);

    controls.update();
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    /* ---------------- Scene ---------------- */
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    /* ---------------- Camera --------------- */
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.01, 5000);
    camera.position.set(0, 0, 3);
    camera.up.set(0, 1, 0);

    /* ---------------- Renderer ------------- */
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    /* ---------------- Controls ------------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;

    controls.enableDamping = true;
    controls.dampingFactor = 0.07;

    // Zoom
    controls.enableZoom = true;
    controls.zoomSpeed = 1.2;

    // Full 360 rotation
    controls.enableRotate = true;
    controls.rotateSpeed = 0.6;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;

    // Pan
    controls.enablePan = true;
    controls.panSpeed = 0.6;
    controls.screenSpacePanning = true;

    /* ---------------- Load Splat ------------ */
    const splat = new SplatMesh({ url: SPLAT_URL });

    splat.scale.set(1, 1, 1);      // never mirror

    splat.rotation.x = Math.PI;
    splat.rotation.y = Math.PI;


    scene.add(splat);

    splat.onLoad = () => {
      const box = new THREE.Box3().setFromObject(splat);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3()).length();

      camera.position.copy(center);
      camera.position.z += size * 1.2;

      controls.target.copy(center);
      controls.minDistance = size * 0.05;
      controls.maxDistance = size * 5;
      controls.update();
    };

    /* ---------------- Resize --------------- */
    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    /* ---------------- Render Loop ---------- */
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener("resize", onResize);
      controls.dispose();
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
  }, []);


  const actionRef = useRef(null);

const startContinuousAction = (action) => {
  if (actionRef.current) return;

  const loop = () => {
    console.log("action running");
    action();

    actionRef.current = requestAnimationFrame(loop);
  };

  actionRef.current = requestAnimationFrame(loop);
};

const stopContinuousAction = () => {
  if (actionRef.current) {
    cancelAnimationFrame(actionRef.current);
    actionRef.current = null;
  }
};

  /* ------------ Button Actions ------------ */
  const zoomIn = () => zoomCamera(1);
  const zoomOut = () => zoomCamera(-1);

  const rotateLeft = () => rotateHorizontal(0.15);
  const rotateRight = () => rotateHorizontal(-0.15);
  const rotateUp = () => rotateVertical(-0.15);
  const rotateDown = () => rotateVertical(0.15);

  const panLeft = () => panCamera(-1, 0);
  const panRight = () => panCamera(1, 0);
  const panUp = () => panCamera(0, 1);
  const panDown = () => panCamera(0, -1);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "100vh", position: "relative" }}
    >
      {/* ----------- On-Screen Controls ----------- */}
      <div style={panelStyle}>
        <button className="btn btn-primary"  onPointerDown={() => startContinuousAction(zoomIn)}
          onPointerUp={stopContinuousAction}
          onPointerLeave={stopContinuousAction}
          onPointerCancel={stopContinuousAction}>＋</button>
        <button className="btn btn-primary" onClick={zoomOut}>－</button>

        <button className="btn btn-primary" onClick={rotateUp}>↑</button>
        <div>
          <button className="btn btn-primary" onClick={rotateLeft}>←</button>
          <button className="btn btn-primary" onClick={rotateRight}>→</button>
        </div>
        <button className="btn btn-primary" onClick={rotateDown}>↓</button>

        <hr />

        <button className="btn btn-primary" onClick={panUp}>Pan ↑</button>
        <div>
          <button className="btn btn-primary" onClick={panLeft}>Pan ←</button>
          <button className="btn btn-primary" onClick={panRight}>Pan →</button>
        </div>
        <button className="btn btn-primary" onClick={panDown}>Pan ↓</button>
      </div>
    </div>
  );
}

/* ---------------- UI Style ---------------- */
const panelStyle = {
  position: "absolute",
  top: 20,
  left: 20,
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  background: "rgba(0,0,0,0.6)",
  padding: "10px",
  borderRadius: "8px",
  color: "white",
};
