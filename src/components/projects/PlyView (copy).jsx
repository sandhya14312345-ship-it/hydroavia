import { useEffect, forwardRef, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { SplatMesh } from "@sparkjsdev/spark";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { IconButton, Tooltip, Whisper } from "rsuite";
import PauseOutline from "@rsuite/icons/PauseOutline";
import Location from "@rsuite/icons/Location";
import Plus from "@rsuite/icons/Plus";
import Minus from "@rsuite/icons/Minus";
import { MdCameraAlt } from "react-icons/md";


// export default function PlyView({ plyurl }) {
//     const containerRef = useRef(null);
//     const controlsRef = useRef(null);

//     const sceneRef = useRef(null);
//     const cameraRef = useRef(null);
//     const rendererRef = useRef(null);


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

//         /* Store refs */
//         sceneRef.current = scene;
//         cameraRef.current = camera;
//         rendererRef.current = renderer;
//         controlsRef.current = controls;

//         /* ---------------- Load Splat ------------ */
//         const splat = new SplatMesh({ url: "/v1/webapi/layers/file/" + plyurl });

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

// const panLeft = () => panCamera(-1, 0);
// const panRight = () => panCamera(1, 0);
//     const panUp = () => panCamera(0, 1);
//     const panDown = () => panCamera(0, -1);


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


//     return (
//         <>
//             <div
//                 ref={containerRef}
//                 style={{ width: "100%", height: "80vh", position: "relative" }}
//             >

//             </div>

//             {/* <div className="icon-wrapper">
//                 <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
//                     <IconButton circle icon={<MdCameraAlt />} className="map-icon" onClick={takeScreenshot} />
//                 </Whisper>
//                 <Whisper speaker={<Tooltip>Pause</Tooltip>} placement="left">
//                     <IconButton circle icon={<PauseOutline />} className="map-icon" />
//                 </Whisper>

//                 <Whisper speaker={<Tooltip>Locate</Tooltip>} placement="left">
//                     <IconButton circle icon={<Location />} className="map-icon" />
//                 </Whisper>

//                 <Whisper speaker={<Tooltip>Zoom In</Tooltip>} placement="left">
//                     <IconButton circle icon={<Plus />} className="map-icon" onClick={zoomIn} />
//                 </Whisper>

//                 <Whisper speaker={<Tooltip>Zoom Out</Tooltip>} placement="left">
//                     <IconButton circle icon={<Minus />} className="map-icon" onClick={zoomOut}/>
//                 </Whisper>

//             </div> */}

//         </>
//     );
// }

// import { forwardRef, useImperativeHandle, useRef } from "react";

// const PlyView = forwardRef((props, ref) => {




//     const containerRef = useRef(null);
//     const controlsRef = useRef(null);

//     const sceneRef = useRef(null);
//     const cameraRef = useRef(null);
//     const rendererRef = useRef(null);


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

//     useEffect(() => {
//         if (!containerRef.current) return;

//         const container = containerRef.current;
//         const width = container.clientWidth;
//         const height = container.clientHeight;

//         /* ---------------- Scene ---------------- */
//         const scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x111111);

//         //         /* ---------------- Camera --------------- */
//         const camera = new THREE.PerspectiveCamera(60, width / height, 0.01, 5000);
//         camera.position.set(0, 0, 3);
//         camera.up.set(0, 1, 0);

//         /* ---------------- Renderer ------------- */
//         const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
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

//         //         /* Store refs */
//         sceneRef.current = scene;
//         cameraRef.current = camera;
//         rendererRef.current = renderer;
//         controlsRef.current = controls;

//         /* ---------------- Load Splat ------------ */
//         const splat = new SplatMesh({ url: "/v1/webapi/layers/file/" + props.plyurl });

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
//         // window.addEventListener("resize", onResize);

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


//     useImperativeHandle(ref, () => ({
//         zoomIn,
//         zoomOut,
//         getCanvas: () => {
//             rendererRef.current.render(
//                 sceneRef.current,
//                 cameraRef.current
//             );
//             return rendererRef.current.domElement;
//         }
//     }));

//     return (
//         <>
//             <div
//                 ref={containerRef}
//                 style={{ width: "100%", height: "80vh", position: "relative" }}
//             >

//             </div>

//             {/* <div className="icon-wrapper">
//                 <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
//                     <IconButton circle icon={<MdCameraAlt />} className="map-icon" onClick={takeScreenshot} />
//                 </Whisper>
//                 <Whisper speaker={<Tooltip>Pause</Tooltip>} placement="left">
//                     <IconButton circle icon={<PauseOutline />} className="map-icon" />
//                 </Whisper>

//                 <Whisper speaker={<Tooltip>Locate</Tooltip>} placement="left">
//                     <IconButton circle icon={<Location />} className="map-icon" />
//                 </Whisper>

//                 <Whisper speaker={<Tooltip>Zoom In</Tooltip>} placement="left">
//                     <IconButton circle icon={<Plus />} className="map-icon" onClick={zoomIn} />
//                 </Whisper>

//                 <Whisper speaker={<Tooltip>Zoom Out</Tooltip>} placement="left">
//                     <IconButton circle icon={<Minus />} className="map-icon" onClick={zoomOut}/>
//                 </Whisper>

//             </div> */}

//         </>
//     );
// });


















const PlyView = forwardRef(({ plyurl, onViewChange, height = "80vh", isFullView, rotateEnabled = true }, ref) => {
    const containerRef = useRef(null);

    const sceneRef = useRef(null);
    const cameraRef = useRef(null);
    const rendererRef = useRef(null);
    const controlsRef = useRef(null);
    const syncingRef = useRef(false);
    const initialViewRef = useRef(null);
    const rotateEnabledRef = useRef(rotateEnabled); // useRef for rotateEnabled to avoid reinitializing

    /* ---------- Resize Handler ---------- */
    const resizeRenderer = () => {
        const container = containerRef.current;
        const camera = cameraRef.current;
        const renderer = rendererRef.current;

        if (!container || !camera || !renderer) return;

        const width = container.clientWidth;
        const height = container.clientHeight;

        if (width === 0 || height === 0) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
    };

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

    /* ---------- Expose API ---------- */
    useImperativeHandle(ref, () => ({
        zoomIn: () => {
            const controls = controlsRef.current;
            if (!controls) return;

            const camera = controls.object;
            const dir = new THREE.Vector3()
                .subVectors(controls.target, camera.position)
                .normalize();

            camera.position.addScaledVector(dir, 0.3);
            controls.update();
        },

        zoomOut: () => {
            const controls = controlsRef.current;
            if (!controls) return;

            const camera = controls.object;
            const dir = new THREE.Vector3()
                .subVectors(controls.target, camera.position)
                .normalize();

            camera.position.addScaledVector(dir, -0.3);
            controls.update();
        },
        getView: () => {
            const camera = cameraRef.current;
            const controls = controlsRef.current;
            if (!camera || !controls) return null;

            return {
                position: camera.position.clone(),
                target: controls.target.clone()
            };
        },
        resetView: () => {
            const initial = initialViewRef.current;
            console.log(initial)
            if (!initial) return;

            cameraRef.current.position.copy(initial.position);
            controlsRef.current.target.copy(initial.target);
            controlsRef.current.update();
        },
        setView: ({ position, target }) => {
            const camera = cameraRef.current;
            const controls = controlsRef.current;
            if (!camera || !controls) return;

            syncingRef.current = true;
            camera.position.copy(position);
            controls.target.copy(target);
            controls.update();
            syncingRef.current = false;
        },
        panLeft: () => panCamera(-1, 0),
        panRight: () => panCamera(1, 0),

        getCanvas: () => {
            rendererRef.current.render(
                sceneRef.current,
                cameraRef.current
            );
            return rendererRef.current.domElement;
        },

        forceResize: resizeRenderer
    }));

    /* ---------- Init ---------- */
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x111111);
        sceneRef.current = scene;

        const camera = new THREE.PerspectiveCamera(60, 1, 0.01, 5000);
        camera.position.set(0, 0, 3);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            preserveDrawingBuffer: true
        });
        renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.enableRotate = rotateEnabled;  // Initially set rotation based on prop
        controlsRef.current = controls;

        controls.addEventListener("change", () => {
            if (!syncingRef.current && onViewChange) {
                onViewChange();
            }
        });

        const splat = new SplatMesh({
            url: `/v1/webapi/layers/file/${plyurl}`
        });
        splat.rotation.x = Math.PI;
        splat.rotation.y = Math.PI;
        scene.add(splat);
        initialViewRef.current = {
            position: cameraRef.current.position.clone(),
            target: controlsRef.current.target.clone()
        }

        splat.onLoad = () => {
            const box = new THREE.Box3().setFromObject(splat);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3()).length();

            camera.position.copy(center);
            camera.position.z += size * 1.2;
            controls.target.copy(center);
            controls.update();

            resizeRenderer(); // initial correct sizing
        };

        /* ---------- ResizeObserver ---------- */
        const resizeObserver = new ResizeObserver(() => {
            requestAnimationFrame(resizeRenderer);
        });

        resizeObserver.observe(container);

        /* ---------- Render Loop ---------- */
        const animate = () => {
            requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        return () => {
            resizeObserver.disconnect();
            controls.dispose();
            renderer.dispose();
            container.removeChild(renderer.domElement);
        };
    }, [plyurl]); // Only dependency here is plyurl

    useEffect(() => {
        // Update the controls to enable or disable rotation based on the prop
        if (controlsRef.current) {
            controlsRef.current.enableRotate = rotateEnabled;
        }
        rotateEnabledRef.current = rotateEnabled; // Keep ref updated
    }, [rotateEnabled]); // Only trigger this effect when rotateEnabled changes

    return (
        <div
            ref={containerRef}
            style={{
                width: "100%",
                height: isFullView ? '100vh' : height,
                position: "relative",
                overflow: "hidden"
            }}
        />
    );
});








// const PlyView = forwardRef(({ plyurl, onViewChange }, ref) => {
//     const containerRef = useRef(null);
//     const cameraRef = useRef(null);
//     const controlsRef = useRef(null);
//     const rendererRef = useRef(null);
//     const sceneRef = useRef(null);
//     const initialViewRef = useRef(null);
//     const internalLockRef = useRef(false);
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

// useImperativeHandle(ref, () => ({
//     getView: () => ({
//         position: cameraRef.current.position.clone(),
//         target: controlsRef.current.target.clone()
//     }),

//     setView: ({ position, target }) => {
//         internalLockRef.current = true;
//         cameraRef.current.position.copy(position);
//         controlsRef.current.target.copy(target);
//         controlsRef.current.update();
//         internalLockRef.current = false;
//     },

//     resetView: () => {
//         console.log(initialViewRef)
//         if (!initialViewRef.current) return;

//         internalLockRef.current = true;
//         cameraRef.current.position.copy(initialViewRef.current.position);
//         controlsRef.current.target.copy(initialViewRef.current.target);
//         controlsRef.current.update();
//         internalLockRef.current = false;
//     },

//     zoomIn: () => {
//         const controls = controlsRef.current;
//         if (!controls) return;

//         const camera = controls.object;
//         const dir = new THREE.Vector3()
//             .subVectors(controls.target, camera.position)
//             .normalize();

//         camera.position.addScaledVector(dir, 0.3);
//         controls.update();
//     },

//     zoomOut: () => {
//         const controls = controlsRef.current;
//         if (!controls) return;

//         const camera = controls.object;
//         const dir = new THREE.Vector3()
//             .subVectors(controls.target, camera.position)
//             .normalize();

//         camera.position.addScaledVector(dir, -0.3);
//         controls.update();
//     },
//     panLeft: () => panCamera(-1, 0),
//     panRight: () => panCamera(1, 0),
//     getCanvas: () => {
//         rendererRef.current.render(
//             sceneRef.current,
//             cameraRef.current
//         );
//         return rendererRef.current.domElement;
//     },
// }));

//     useEffect(() => {
//         const scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x111111);
//         sceneRef.current = scene;

//         const camera = new THREE.PerspectiveCamera(60, 1, 0.01, 5000);
//         camera.position.set(0, 0, 3);
//         cameraRef.current = camera;

//         const renderer = new THREE.WebGLRenderer({
//             antialias: true,
//             preserveDrawingBuffer: true
//         });
//         renderer.setSize(
//             containerRef.current.clientWidth,
//             containerRef.current.clientHeight
//         );
//         containerRef.current.appendChild(renderer.domElement);
//         rendererRef.current = renderer;

//         const controls = new OrbitControls(camera, renderer.domElement);
//         controls.enableDamping = true;
//         controlsRef.current = controls;

//         controls.addEventListener("change", () => {
//             if (!internalLockRef.current) {
//                 onViewChange?.();
//             }
//         });

//         const splat = new SplatMesh({
//             url: `/v1/webapi/layers/file/${plyurl}`
//         });
//         splat.rotation.x = Math.PI;
//         splat.rotation.y = Math.PI;
//         scene.add(splat);
//         initialViewRef.current = {
//             position: cameraRef.current.position.clone(),
//             target: controlsRef.current.target.clone()
//         }
//         splat.onLoad = () => {
//             const box = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             const size = box.getSize(new THREE.Vector3()).length();

//             camera.position.copy(center);
//             camera.position.z += size * 1.2;
//             controls.target.copy(center);
//             controls.update();


//             // ✅ THIS WAS MISSING IN YOUR CODE
//             initialViewRef.current = {
//                 position: camera.position.clone(),
//                 target: controls.target.clone()
//             };
//         };

//         const animate = () => {
//             requestAnimationFrame(animate);
//             controls.update();
//             renderer.render(scene, camera);
//         };
//         animate();

//         return () => {
//             resizeObserver.disconnect();
//             controls.dispose();
//             renderer.dispose();
//             container.removeChild(renderer.domElement);
//         };
//     }, [plyurl]);

//     return (
//         <div
//             ref={containerRef}
//             style={{
//                 width: "100%",
//                 height: "80vh",
//                 position: "relative",
//                 overflow: "hidden"
//             }}
//         />
//     );
// });

// const PlyView = forwardRef(({ plyurl, onViewChange }, ref) => {
//   const containerRef = useRef(null);
//   const sceneRef = useRef(null);
//   const cameraRef = useRef(null);
//   const rendererRef = useRef(null);
//   const controlsRef = useRef(null);

//   const syncingRef = useRef(false);

//   useImperativeHandle(ref, () => ({
//     getView: () => {
//       const camera = cameraRef.current;
//       const controls = controlsRef.current;
//       if (!camera || !controls) return null;

//       return {
//         position: camera.position.clone(),
//         target: controls.target.clone()
//       };
//     },

//     setView: ({ position, target }) => {
//       const camera = cameraRef.current;
//       const controls = controlsRef.current;
//       if (!camera || !controls) return;

//       syncingRef.current = true;
//       camera.position.copy(position);
//       controls.target.copy(target);
//       controls.update();
//       syncingRef.current = false;
//     },

//     zoomIn: () => controlsRef.current?.dollyIn(1.2),
//     zoomOut: () => controlsRef.current?.dollyOut(1.2),

//     getCanvas: () => rendererRef.current?.domElement
//   }));

//   useEffect(() => {
//     const container = containerRef.current;

//     const scene = new THREE.Scene();
//     scene.background = new THREE.Color(0x111111);
//     sceneRef.current = scene;

//     const camera = new THREE.PerspectiveCamera(60, 1, 0.01, 5000);
//     camera.position.set(0, 0, 3);
//     cameraRef.current = camera;

//     const renderer = new THREE.WebGLRenderer({ antialias: true });
//     renderer.setPixelRatio(window.devicePixelRatio);
//     container.appendChild(renderer.domElement);
//     rendererRef.current = renderer;

//     const controls = new OrbitControls(camera, renderer.domElement);
//     controls.enableDamping = true;
//     controlsRef.current = controls;

//     controls.addEventListener("change", () => {
//       if (!syncingRef.current && onViewChange) {
//         onViewChange();
//       }
//     });

//     const splat = new SplatMesh({
//       url: `/v1/webapi/layers/file/${plyurl}`
//     });

//     splat.rotation.x = Math.PI;
//     splat.rotation.y = Math.PI;
//     scene.add(splat);

//     splat.onLoad = () => {
//       const box = new THREE.Box3().setFromObject(splat);
//       const center = box.getCenter(new THREE.Vector3());
//       const size = box.getSize(new THREE.Vector3()).length();

//       camera.position.copy(center);
//       camera.position.z += size * 1.2;
//       controls.target.copy(center);
//       controls.update();
//     };

//     const animate = () => {
//       requestAnimationFrame(animate);
//       controls.update();
//       renderer.render(scene, camera);
//     };
//     animate();

//     return () => {
//       controls.dispose();
//       renderer.dispose();
//       container.removeChild(renderer.domElement);
//     };
//   }, [plyurl]);

//   return (
//     <div
//       ref={containerRef}
//       style={{ width: "100%", height: "80vh" }}
//     />
//   );
// });

export default PlyView;




// const PlyView = forwardRef(({ plyurl, onViewChange }, ref) => {
//     const containerRef = useRef(null);

//     const sceneRef = useRef(null);
//     const cameraRef = useRef(null);
//     const rendererRef = useRef(null);
//     const controlsRef = useRef(null);
//     const internalLockRef = useRef(false);
//     const syncingRef = useRef(false);
//     const initialViewRef = useRef(null);
//     /* ---------- Resize Handler ---------- */
//     const resizeRenderer = () => {
//         const container = containerRef.current;
//         const camera = cameraRef.current;
//         const renderer = rendererRef.current;

//         if (!container || !camera || !renderer) return;

//         const width = container.clientWidth;
//         const height = container.clientHeight;

//         if (width === 0 || height === 0) return;

//         camera.aspect = width / height;
//         camera.updateProjectionMatrix();
//         renderer.setSize(width, height, false);
//     };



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
//     /* ---------- Expose API ---------- */

//     useImperativeHandle(ref, () => ({
//         getView: () => ({
//             position: cameraRef.current.position.clone(),
//             target: controlsRef.current.target.clone()
//         }),

//         setView: ({ position, target }) => {
//             internalLockRef.current = true;
//             cameraRef.current.position.copy(position);
//             controlsRef.current.target.copy(target);
//             controlsRef.current.update();
//             internalLockRef.current = false;
//         },

//         resetView: () => {
//             console.log(initialViewRef)
//             if (!initialViewRef.current) return;

//             internalLockRef.current = true;
//             cameraRef.current.position.copy(initialViewRef.current.position);
//             controlsRef.current.target.copy(initialViewRef.current.target);
//             controlsRef.current.update();
//             internalLockRef.current = false;
//         },

//         zoomIn: () => {
//             const controls = controlsRef.current;
//             if (!controls) return;

//             const camera = controls.object;
//             const dir = new THREE.Vector3()
//                 .subVectors(controls.target, camera.position)
//                 .normalize();

//             camera.position.addScaledVector(dir, 0.3);
//             controls.update();
//         },

//         zoomOut: () => {
//             const controls = controlsRef.current;
//             if (!controls) return;

//             const camera = controls.object;
//             const dir = new THREE.Vector3()
//                 .subVectors(controls.target, camera.position)
//                 .normalize();

//             camera.position.addScaledVector(dir, -0.3);
//             controls.update();
//         },
//         panLeft: () => panCamera(-1, 0),
//         panRight: () => panCamera(1, 0),
//         getCanvas: () => {
//             rendererRef.current.render(
//                 sceneRef.current,
//                 cameraRef.current
//             );
//             return rendererRef.current.domElement;
//         },
//     }));

//     /* ---------- Init ---------- */
//     useEffect(() => {
//         const container = containerRef.current;
//         if (!container) return;

//         const scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x111111);
//         sceneRef.current = scene;

//         const camera = new THREE.PerspectiveCamera(60, 1, 0.01, 5000);
//         camera.position.set(0, 0, 3);
//         cameraRef.current = camera;

//         const renderer = new THREE.WebGLRenderer({
//             antialias: true,
//             preserveDrawingBuffer: true
//         });
//         renderer.setPixelRatio(window.devicePixelRatio);
//         container.appendChild(renderer.domElement);
//         rendererRef.current = renderer;

//         const controls = new OrbitControls(camera, renderer.domElement);
//         controls.enableDamping = true;
//         controlsRef.current = controls;

//         controls.addEventListener("change", () => {
//             if (!syncingRef.current && onViewChange) {
//                 onViewChange();
//             }
//         });

//         const splat = new SplatMesh({
//             url: `/v1/webapi/layers/file/${plyurl}`
//         });
//         splat.rotation.x = Math.PI;
//         splat.rotation.y = Math.PI;
//         scene.add(splat);
//         initialViewRef.current = {
//             position: cameraRef.current.position.clone(),
//             target: controlsRef.current.target.clone()
//         }

//         splat.onLoad = () => {
//             const box = new THREE.Box3().setFromObject(splat);
//             const center = box.getCenter(new THREE.Vector3());
//             const size = box.getSize(new THREE.Vector3()).length();

//             camera.position.copy(center);
//             camera.position.z += size * 1.2;
//             controls.target.copy(center);
//             controls.update();

//             resizeRenderer(); // initial correct sizing
//         };

//         /* ---------- ResizeObserver ---------- */
//         const resizeObserver = new ResizeObserver(() => {
//             requestAnimationFrame(resizeRenderer);
//         });

//         resizeObserver.observe(container);

//         /* ---------- Render Loop ---------- */
//         const animate = () => {
//             requestAnimationFrame(animate);
//             controls.update();
//             renderer.render(scene, camera);
//         };
//         animate();

//         return () => {
//             resizeObserver.disconnect();
//             controls.dispose();
//             renderer.dispose();
//             container.removeChild(renderer.domElement);
//         };
//     }, [plyurl]);

//     return (
//         <div
//             ref={containerRef}
//             style={{
//                 width: "100%",
//                 height: "80vh",
//                 position: "relative",
//                 overflow: "hidden"
//             }}
//         />
//     );
// });

// export default PlyView;



