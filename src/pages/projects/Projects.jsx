// import React, { useState } from "react";
// const CreateProject = React.lazy(() => import("../../components/projects/CreateProject"));
// import { useGetlayerdetailsQuery } from "../../services/layer/LayerService";
// import { useParams } from 'react-router-dom';
// import PlyView from "../../components/projects/PlyView";

// import "bootstrap/dist/css/bootstrap.min.css";
// import "rsuite/dist/rsuite.min.css";
// import "@fortawesome/fontawesome-free/css/all.min.css";
// import { IconButton, Tooltip, Whisper } from "rsuite";
// import "../../components/projects/mapControl.css";

// import PauseOutline from "@rsuite/icons/PauseOutline";
// import ZoomIn from "@rsuite/icons/ZoomIn";
// import ZoomOut from "@rsuite/icons/ZoomOut";
// import Location from "@rsuite/icons/Location";

// function Projects() {

//   const { projectID } = useParams()

//   const { data } = useGetlayerdetailsQuery(projectID, { skip: !projectID })
//   const [newProjectModal, setNewProjectModal] = useState(false);
//   console.log(data)
//   const handleCreateModalopen = () => {
//     setNewProjectModal(true)
//   }

//   const handleCreateModalClose = () => {
//     setNewProjectModal(false)
//   }

//   return (
//     <>


//       {/* <div className="row">
//                 <div className="col-10"></div>
//                 <div className="col-2 "><button className="btn btn-primary btn-sm shadow float-end " onClick={handleCreateModalopen}>+New Project</button></div>


//             </div>
//             {
//                 newProjectModal && <React.Suspense><CreateProject newProjectModal={newProjectModal} handleCreateModalClose={handleCreateModalClose} /></React.Suspense>
//             } */}




//       <div className="map-container">
//         {/* Right Bottom Icons */}

//         <div className="row">

//           <div className="col-6" style={{ marginRight: "-20px" }}>
//             <div className="d-none d-flex justify-content-center justify-content-center">Old view</div>
//             {projectID && <PlyView
//               plyurl={projectID}
//             // plyurl={data?.data?.plyfilePath} 
//             />}

//           </div>
//           <div className="col-6" style={{ marginLeft: "-20px" }}>
//             <div className="d-none d-flex justify-content-center justify-content-center"> New view</div>
//             {projectID && <PlyView
//               plyurl={projectID}
//             // plyurl={data?.data?.plyfilePath} 
//             />}

//           </div>


//         </div>
//         <div className="icon-wrapper">
//           <Whisper speaker={<Tooltip>Pause</Tooltip>} placement="left">
//             <IconButton
//               circle
//               icon={<Pause />}
//               className="map-icon"
//             />
//           </Whisper>

//           <Whisper speaker={<Tooltip>Locate</Tooltip>} placement="left">
//             <IconButton
//               circle
//               icon={<i className="fas fa-crosshairs" />}
//               className="map-icon"
//             />
//           </Whisper>

//           <Whisper speaker={<Tooltip>Zoom In</Tooltip>} placement="left">
//             <IconButton
//               circle
//               icon={<i className="fas fa-search-plus" />}
//               className="map-icon"
//             />
//           </Whisper>

//           <Whisper speaker={<Tooltip>Zoom Out</Tooltip>} placement="left">
//             <IconButton
//               circle
//               icon={<i className="fas fa-search-minus" />}
//               className="map-icon"
//             />
//           </Whisper>
//         </div>
//       </div>




//     </>
//   );
// }

// export default Projects;


// import React, { useState, Suspense, useRef } from "react";
// import { useParams } from "react-router-dom";

// /* Lazy */
// const CreateProject = React.lazy(() =>
//   import("../../components/projects/CreateProject")
// );

// /* API */
// import { useGetlayerdetailsQuery } from "../../services/layer/LayerService";

// /* Components */
// import PlyView from "../../components/projects/PlyView";

// /* Styles */
// import "bootstrap/dist/css/bootstrap.min.css";
// import "rsuite/dist/rsuite.min.css";
// import "../../components/projects/mapControl.css";

// /* RSuite */
// import { IconButton, Tooltip, Whisper } from "rsuite";

// import PauseOutline from "@rsuite/icons/PauseOutline";
// import Location from "@rsuite/icons/Location";
// import Plus from "@rsuite/icons/Plus";
// import Minus from "@rsuite/icons/Minus";
// import LockIcon from '@rsuite/icons/Lock';
// import { MdCameraAlt } from "react-icons/md";

// import { faAngleLeft, faAngleRight, faRefresh, faRotate } from "@fortawesome/free-solid-svg-icons";

// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";


// function Projects() {
//   const { projectID } = useParams();
//   const { data } = useGetlayerdetailsQuery(projectID, { skip: !projectID });

//   const [newProjectModal, setNewProjectModal] = useState(false);
//   const leftPlyRef = useRef(null);
//   const rightPlyRef = useRef(null);


//   const syncing = useRef(false);

//   const syncLeftToRight = () => {
//     if (syncing.current) return;
//     syncing.current = true;

//     const view = leftPlyRef.current?.getView();
//     if (view) rightPlyRef.current?.setView(view);

//     syncing.current = false;
//   };

//   const syncRightToLeft = () => {
//     if (syncing.current) return;
//     syncing.current = true;

//     const view = rightPlyRef.current?.getView();
//     if (view) leftPlyRef.current?.setView(view);

//     syncing.current = false;
//   };

//   const zoomIn = () => {
//     leftPlyRef.current?.zoomIn();
//     rightPlyRef.current?.zoomIn();
//   };

//   const zoomOut = () => {
//     leftPlyRef.current?.zoomOut();
//     rightPlyRef.current?.zoomOut();
//   }

//   const screenshotBoth = () => {
//     const leftCanvas = leftPlyRef.current?.getCanvas();
//     const rightCanvas = rightPlyRef.current?.getCanvas();

//     if (!leftCanvas || !rightCanvas) return;

//     const width = leftCanvas.width + rightCanvas.width;
//     const height = Math.max(leftCanvas.height, rightCanvas.height);

//     // Create final canvas
//     const finalCanvas = document.createElement("canvas");
//     finalCanvas.width = width;
//     finalCanvas.height = height;

//     const ctx = finalCanvas.getContext("2d");

//     // Draw left & right
//     ctx.drawImage(leftCanvas, 0, 0);
//     ctx.drawImage(rightCanvas, leftCanvas.width, 0);

//     // Download
//     const dataURL = finalCanvas.toDataURL("image/png");
//     const link = document.createElement("a");
//     link.href = dataURL;
//     link.download = `compare-view-${Date.now()}.png`;
//     link.click();
//   };

//   const panLeft = () => {
//     leftPlyRef.current?.panLeft();
//     rightPlyRef.current?.panLeft();
//   }
//   const panRight = () => {
//     leftPlyRef.current?.panRight();
//     rightPlyRef.current?.panRight();
//   }

//   const resetBoth = () => {
//     leftPlyRef.current?.resetView();
//     rightPlyRef.current?.resetView();
//   };
//   return (
//     <>
//       {newProjectModal && (
//         <Suspense fallback={null}>
//           <CreateProject
//             newProjectModal={newProjectModal}
//             handleCreateModalClose={() => setNewProjectModal(false)}
//           />
//         </Suspense>
//       )}


//       <div className="row  px-0 mx-0">

//         <div className="col-6 mx-0 px-0 plydivborder" style={{ borderRight: "2px solid white" }}>
//           <div className="map-container">
//             {projectID && <PlyView plyurl={projectID} ref={leftPlyRef} onViewChange={syncLeftToRight} />}
//           </div>
//         </div>
//         <div className="col-6 mx-0 px-0">
//           <div className="map-container">
//             {projectID && <PlyView plyurl={projectID} ref={rightPlyRef} onViewChange={syncRightToLeft} />}
//           </div>
//         </div>
//         <div className="icon-wrapper1" id='lockicon'>
//           <Whisper speaker={<Tooltip>Pause</Tooltip>} placement="left">
//             <IconButton circle icon={<LockIcon />} className="map-iconv" />
//           </Whisper>


//         </div>
//       </div>






//       <div className="icon-wrapper">

//         <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
//           <IconButton circle icon={<MdCameraAlt />} className="map-icon" onClick={screenshotBoth} />
//         </Whisper>
//         {/* <Whisper speaker={<Tooltip>Pause</Tooltip>} placement="left">
//           <IconButton circle icon={<PauseOutline />} className="map-icon" />
//         </Whisper>

//         <Whisper speaker={<Tooltip>Locate</Tooltip>} placement="left">
//           <IconButton circle icon={<Location />} className="map-icon" />
//         </Whisper> */}

//         <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
//           <IconButton circle icon={<FontAwesomeIcon icon={faRotate} />} className="map-icon" onClick={resetBoth} />
//         </Whisper>
//         <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
//           <IconButton circle icon={<FontAwesomeIcon icon={faAngleLeft} />} className="map-icon" onClick={panLeft} />
//         </Whisper>
//         <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
//           <IconButton circle icon={<FontAwesomeIcon icon={faAngleRight} />} className="map-icon" onClick={panRight} />
//         </Whisper>

//         <Whisper speaker={<Tooltip>Zoom In</Tooltip>} placement="left">
//           <IconButton circle icon={<Plus />} className="map-icon" onClick={zoomIn} />
//         </Whisper>

//         <Whisper speaker={<Tooltip>Zoom Out</Tooltip>} placement="left">
//           <IconButton circle icon={<Minus />} className="map-icon" onClick={zoomOut} />
//         </Whisper>

//       </div>


//       {/* Right Bottom Controls */}


//     </>
//   );
// }

// export default Projects;



// import React, { useState, Suspense, useRef } from "react";
// import { useParams } from "react-router-dom";

// /* Lazy */
// const CreateProject = React.lazy(() =>
//   import("../../components/projects/CreateProject")
// );

// /* Components */
// import PlyView from "../../components/projects/PlyView";

// /* Styles */
// import "bootstrap/dist/css/bootstrap.min.css";
// import "rsuite/dist/rsuite.min.css";
// import "../../components/projects/mapControl.css";

// /* RSuite */
// import { IconButton, Tooltip, Whisper } from "rsuite";
// import Plus from "@rsuite/icons/Plus";
// import Minus from "@rsuite/icons/Minus";
// import LockIcon from "@rsuite/icons/Lock";
// import { MdCameraAlt } from "react-icons/md";

// import {
//   faAngleLeft,
//   faAngleRight,
//   faRotate, faRotateRight
// } from "@fortawesome/free-solid-svg-icons";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// function Projects() {
//   const { projectID } = useParams();

//   const [newProjectModal, setNewProjectModal] = useState(false);

//   const leftPlyRef = useRef(null);
//   const rightPlyRef = useRef(null);

//   const syncingRef = useRef(false);

//   /* ---------- Sync ---------- */
//   const syncLeftToRight = () => {
//     if (syncingRef.current) return;
//     syncingRef.current = true;

//     const view = leftPlyRef.current?.getView();
//     view && rightPlyRef.current?.setView(view);

//     syncingRef.current = false;
//   };

//   const syncRightToLeft = () => {
//     if (syncingRef.current) return;
//     syncingRef.current = true;

//     const view = rightPlyRef.current?.getView();
//     view && leftPlyRef.current?.setView(view);

//     syncingRef.current = false;
//   };

//   /* ---------- Controls ---------- */
//   const zoomIn = () => {
//     leftPlyRef.current?.zoomIn();
//     rightPlyRef.current?.zoomIn();
//   };

//   const zoomOut = () => {
//     leftPlyRef.current?.zoomOut();
//     rightPlyRef.current?.zoomOut();
//   };

//   const panLeft = () => {
//     leftPlyRef.current?.panLeft();
//     rightPlyRef.current?.panLeft();
//   };

//   const panRight = () => {
//     leftPlyRef.current?.panRight();
//     rightPlyRef.current?.panRight();
//   };

//   const resetBoth = () => {
//     leftPlyRef.current?.resetView();
//     rightPlyRef.current?.resetView();
//   };


//   const screenshotBoth = () => {
//     const leftCanvas = leftPlyRef.current?.getCanvas();
//     const rightCanvas = rightPlyRef.current?.getCanvas();
//     if (!leftCanvas || !rightCanvas) return;

//     const canvas = document.createElement("canvas");
//     canvas.width = leftCanvas.width + rightCanvas.width;
//     canvas.height = Math.max(leftCanvas.height, rightCanvas.height);

//     const ctx = canvas.getContext("2d");
//     ctx.drawImage(leftCanvas, 0, 0);
//     ctx.drawImage(rightCanvas, leftCanvas.width, 0);

//     const link = document.createElement("a");
//     link.href = canvas.toDataURL("image/png");
//     link.download = `compare-${Date.now()}.png`;
//     link.click();
//   };

//   return (
//     <>
//       {newProjectModal && (
//         <Suspense fallback={null}>
//           <CreateProject
//             newProjectModal={newProjectModal}
//             handleCreateModalClose={() => setNewProjectModal(false)}
//           />
//         </Suspense>
//       )}

//        <div className="row mx-0 px-0">
//         <div className="col-6 px-0" style={{ borderRight: "2px solid white" }}>
//           {projectID && (
//             <PlyView
//               plyurl={projectID}
//               ref={leftPlyRef}
//               onViewChange={syncLeftToRight}
//             />
//           )}
//         </div>

//         <div className="col-6 px-0">
//             {projectID && <PlyView plyurl={projectID} ref={rightPlyRef} onViewChange={syncRightToLeft} />}
//         </div>

//         <div className="icon-wrapper1">
//           <IconButton circle icon={<LockIcon />} />
//         </div>
//       </div> 




//       {/* Controls */}
//       <div className="icon-wrapper">
//         <IconButton circle icon={<MdCameraAlt />} onClick={screenshotBoth} />
//         <IconButton
//           circle
//           icon={<FontAwesomeIcon icon={faRotateRight} />}
//           onClick={resetBoth}
//         />
//         <IconButton
//           circle
//           icon={<FontAwesomeIcon icon={faAngleLeft} />}
//           onClick={panLeft}
//         />
//         <IconButton
//           circle
//           icon={<FontAwesomeIcon icon={faAngleRight} />}
//           onClick={panRight}
//         />
//         <IconButton circle icon={<Plus />} onClick={zoomIn} />
//         <IconButton circle icon={<Minus />} onClick={zoomOut} />
//       </div>
//     </>
//   );
// }

// export default Projects;




// import React, { useState, Suspense, useRef } from "react";
// import { useParams } from "react-router-dom";

// /* Lazy */
// const CreateProject = React.lazy(() =>
//   import("../../components/projects/CreateProject")
// );

// /* API */
// import { useGetlayerdetailsQuery } from "../../services/layer/LayerService";

// /* Components */
// import PlyView from "../../components/projects/PlyView";

// /* Styles */
// import "bootstrap/dist/css/bootstrap.min.css";
// import "rsuite/dist/rsuite.min.css";
// import "../../components/projects/mapControl.css";

// /* RSuite */
// import { IconButton, Tooltip, Whisper } from "rsuite";

// import PauseOutline from "@rsuite/icons/PauseOutline";
// import Location from "@rsuite/icons/Location";
// import Plus from "@rsuite/icons/Plus";
// import Minus from "@rsuite/icons/Minus";
// import LockIcon from '@rsuite/icons/Lock';
// import { MdCameraAlt } from "react-icons/md";

// import { faAngleLeft, faAngleRight } from "@fortawesome/free-solid-svg-icons";

// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";


// function Projects() {
//   const { projectID } = useParams();
//   const { data } = useGetlayerdetailsQuery(projectID, { skip: !projectID });

//   const [newProjectModal, setNewProjectModal] = useState(false);
//   const leftPlyRef = useRef(null);
//   const rightPlyRef = useRef(null);

//   const zoomIn = () => {
//     leftPlyRef.current?.zoomIn();
//     rightPlyRef.current?.zoomIn();
//   };

//   const zoomOut = () => {
//     leftPlyRef.current?.zoomOut();
//     rightPlyRef.current?.zoomOut();
//   }

//   const screenshotBoth = () => {
//     const leftCanvas = leftPlyRef.current?.getCanvas();
//     const rightCanvas = rightPlyRef.current?.getCanvas();

//     if (!leftCanvas || !rightCanvas) return;

//     const width = leftCanvas.width + rightCanvas.width;
//     const height = Math.max(leftCanvas.height, rightCanvas.height);

//     // Create final canvas
//     const finalCanvas = document.createElement("canvas");
//     finalCanvas.width = width;
//     finalCanvas.height = height;

//     const ctx = finalCanvas.getContext("2d");

//     // Draw left & right
//     ctx.drawImage(leftCanvas, 0, 0);
//     ctx.drawImage(rightCanvas, leftCanvas.width, 0);

//     // Download
//     const dataURL = finalCanvas.toDataURL("image/png");
//     const link = document.createElement("a");
//     link.href = dataURL;
//     link.download = `compare-view-${Date.now()}.png`;
//     link.click();
//   };

//   const panLeft = () => {
//     leftPlyRef.current?.panLeft();
//     rightPlyRef.current?.panLeft();
//   }
//   const panRight = () => {
//     leftPlyRef.current?.panRight();
//     rightPlyRef.current?.panRight();
//   }
//   return (
//     <>
//       {newProjectModal && (
//         <Suspense fallback={null}>
//           <CreateProject
//             newProjectModal={newProjectModal}
//             handleCreateModalClose={() => setNewProjectModal(false)}
//           />
//         </Suspense>
//       )}


//       <div className="row  px-0 mx-0">

//         <div className="col-6 mx-0 px-0 plydivborder" style={{ borderRight: "2px solid white" }}>
//           <div className="map-container">
//             {projectID && <PlyView plyurl={projectID} ref={leftPlyRef} />}
//           </div>
//         </div>
//         <div className="col-6 mx-0 px-0">
//           <div className="map-container">
//             {projectID && <PlyView plyurl={projectID} ref={rightPlyRef} />}
//           </div>
//         </div>
//         <div className="icon-wrapper1" id='lockicon'>
//           <Whisper speaker={<Tooltip>Pause</Tooltip>} placement="left">
//             <IconButton circle icon={<LockIcon />} className="map-iconv" />
//           </Whisper>


//         </div>
//       </div>






//       <div className="icon-wrapper">

//         <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
//           <IconButton circle icon={<MdCameraAlt />} className="map-icon" onClick={screenshotBoth} />
//         </Whisper>
//         {/* <Whisper speaker={<Tooltip>Pause</Tooltip>} placement="left">
//           <IconButton circle icon={<PauseOutline />} className="map-icon" />
//         </Whisper>

//         <Whisper speaker={<Tooltip>Locate</Tooltip>} placement="left">
//           <IconButton circle icon={<Location />} className="map-icon" />
//         </Whisper> */}

//         <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
//           <IconButton circle icon={<FontAwesomeIcon icon={faAngleLeft} />} className="map-icon" onClick={panLeft} />
//         </Whisper>
//         <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
//           <IconButton circle icon={<FontAwesomeIcon icon={faAngleRight} />} className="map-icon" onClick={panRight} />
//         </Whisper>

//         <Whisper speaker={<Tooltip>Zoom In</Tooltip>} placement="left">
//           <IconButton circle icon={<Plus />} className="map-icon" onClick={zoomIn} />
//         </Whisper>

//         <Whisper speaker={<Tooltip>Zoom Out</Tooltip>} placement="left">
//           <IconButton circle icon={<Minus />} className="map-icon" onClick={zoomOut} />
//         </Whisper>

//       </div>


//       {/* Right Bottom Controls */}


//     </>
//   );
// }

// export default Projects;



import React, { useState, Suspense, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";

/* Lazy */
const CreateProject = React.lazy(() =>
  import("../../components/projects/CreateProject")
);

/* API */
import { useGetlayerdetailsQuery } from "../../services/layer/LayerService";

/* Components */
import PlyView from "../../components/projects/PlyView";

/* Styles */
import "bootstrap/dist/css/bootstrap.min.css";
import "rsuite/dist/rsuite.min.css";
import "../../components/projects/mapControl.css";

/* RSuite */
import { IconButton, Tooltip, Whisper, Popover } from "rsuite";

import PauseOutline from "@rsuite/icons/PauseOutline";
import Location from "@rsuite/icons/Location";
import Plus from "@rsuite/icons/Plus";
import Minus from "@rsuite/icons/Minus";
import LockIcon from '@rsuite/icons/Lock';
import { MdCameraAlt } from "react-icons/md";
import { FaCropSimple } from "react-icons/fa6";
import { faAngleLeft, faAngleRight, faRotateRight, faExpand, faCompress, faDownload, faPlusCircle, faPlus, faEdit, faPen } from "@fortawesome/free-solid-svg-icons";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import CreateTaskModal from "../../components/tasks/CreateTaskModal";
const ScreenshotWithSelection = React.lazy(() => import("./ScreenshotWithSelection"));


function Projects() {
  const { projectID } = useParams();
  const { data } = useGetlayerdetailsQuery(projectID, { skip: !projectID });
  const [isFullView, setIsFullView] = useState(false)
  const [newProjectModal, setNewProjectModal] = useState(false);
  const [createTaskFormShow, setCreateTaskShow] = useState(false);
  const [attachmentsFiles, setAttachmentsFiles] = useState([]);
  const [rotateEnabled, setRotateEnabled] = useState(true)
  const [highlightMode, setHighlightMode] = useState(false);
  const screenShotRef = useRef(null)
  const leftPlyRef = useRef(null);
  const rightPlyRef = useRef(null);

  const syncingRef = useRef(false);
const [selection, setSelection] = useState(null);
  /* ---------- Sync ---------- */
  const syncLeftToRight = () => {
    if (syncingRef.current) return;
    syncingRef.current = true;

    const view = leftPlyRef.current?.getView();
    view && rightPlyRef.current?.setView(view);

    syncingRef.current = false;
  };

  const syncRightToLeft = () => {
    if (syncingRef.current) return;
    syncingRef.current = true;

    const view = rightPlyRef.current?.getView();
    view && leftPlyRef.current?.setView(view);

    syncingRef.current = false;
  };

  const zoomIn = () => {
    leftPlyRef.current?.zoomIn();
    rightPlyRef.current?.zoomIn();
  };

  const zoomOut = () => {
    leftPlyRef.current?.zoomOut();
    rightPlyRef.current?.zoomOut();
  }

  const screenshotBoth = (task) => {
    const leftCanvas = leftPlyRef.current?.getCanvas();
    const rightCanvas = rightPlyRef.current?.getCanvas();

    if (!leftCanvas || !rightCanvas) return;

    const width = leftCanvas.width + rightCanvas.width;
    const height = Math.max(leftCanvas.height, rightCanvas.height);

    // Create final canvas
    const finalCanvas = document.createElement("canvas");
    finalCanvas.width = width;
    finalCanvas.height = height;

    const ctx = finalCanvas.getContext("2d");

    // Draw left & right
    ctx.drawImage(leftCanvas, 0, 0);
    ctx.drawImage(rightCanvas, leftCanvas.width, 0);

    // Download
    const dataURL = finalCanvas.toDataURL("image/png");
    const base64 = dataURL.split(";base64,").pop();

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = `compare-view-${Date.now()}.png`;

    if (task == "download") {
      link.click();
    } else {
      setAttachmentsFiles(["data:image/jpeg;base64," + base64])
      setCreateTaskShow(true)
    }
  };

  const panLeft = () => {
    leftPlyRef.current?.panLeft();
    rightPlyRef.current?.panLeft();
  }
  const panRight = () => {
    leftPlyRef.current?.panRight();
    rightPlyRef.current?.panRight();
  }
  const resetBoth = () => {
    leftPlyRef.current?.resetView();
    rightPlyRef.current?.resetView();
  };

  const isLoaded = useRef(true)

  // useEffect(() => {
  //   const divider = document.getElementById("divider");
  //   const leftView = document.getElementById("leftView");
  //   const rightView = document.getElementById("rightView");

  //   const container = document.getElementById("containerv");

  //   // if (isLoaded.current) {
  //   //   console.log(isLoaded.current)
  //   //   const containerRect = container.getBoundingClientRect();
  //   //   leftView.style.width = `${containerRect.width / 2 - 200}px`;
  //   //   rightView.style.width = `${containerRect.width / 2 - 6}px`;

  //   //   isLoaded.current = false;
  //   //   return;
  //   // }

  //   let isDragging = false;

  //   divider.addEventListener("mousedown", () => {
  //     isDragging = true;
  //     document.body.style.cursor = "col-resize";
  //   });

  //   document.addEventListener("mousemove", (e) => {
  //     if (!isDragging) return;

  //     const containerRect = container.getBoundingClientRect();
  //     let newLeftWidth = e.clientX - containerRect.left;

  //     // Limits (optional)
  //     const minWidth = 200;
  //     const maxWidth = containerRect.width - 200;
  //     console.log(e)
  //     if (newLeftWidth < minWidth) newLeftWidth = minWidth;
  //     if (newLeftWidth > maxWidth) newLeftWidth = maxWidth;
  //     // rightView.style.width = `${ containerRect.width-leftView.getBoundingClientRect().width}px`;
  //     leftView.style.width = `${newLeftWidth}px`;

  //   });

  //   document.addEventListener("mouseup", () => {
  //     isDragging = false;
  //     document.body.style.cursor = "default";
  //   });

  // }, [])


  function openDivFullscreen() {
    const div = document.getElementById("compareDivParent");

    if (!document.fullscreenElement) {

      setIsFullView(true);

      if (div.requestFullscreen) {
        div.requestFullscreen();
      } else if (div.webkitRequestFullscreen) {
        div.webkitRequestFullscreen();
      } else if (div.msRequestFullscreen) {
        div.msRequestFullscreen();
      }

    } else {

      setIsFullView(false);

      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
    }
  }

  const screenShotDownload = () => {
    screenShotRef.current.capture('download')

  }

  const screenShotCreateTask = () => {
    screenShotRef.current.capture('create')
    setTimeout(() => { setCreateTaskShow(true) }, 1000)
  }

  const speaker = (
    <Popover >
      <div className="d-flex">
        <span className="mx-2 IconArea actionIcon actionIcon-sm " onClick={() => { screenshotBoth("download") }} title="Download Image"><FontAwesomeIcon icon={faDownload} /></span>
        <span className="mx-2 IconArea actionIcon actionIcon-sm " onClick={() => { screenshotBoth("create") }} title="Create Task" ><FontAwesomeIcon icon={faPlus} /> </span>
      </div>
    </Popover>
  );

  const screenshotpopover = (
    <Popover >
      <div className="d-flex">
        <span className="mx-2 IconArea actionIcon actionIcon-sm " onClick={screenShotDownload} title="Download Image"><FontAwesomeIcon icon={faDownload} /></span>
        <span className="mx-2 IconArea actionIcon actionIcon-sm " onClick={screenShotCreateTask} title="Create Task" ><FontAwesomeIcon icon={faPlus} /> </span>
        <span className={`mx-2 IconArea actionIcon actionIcon-sm ${highlightMode ? 'text-primary' : ""}`} onClick={() => { setHighlightMode(prev => !prev) }} title="Create Task" ><FontAwesomeIcon icon={faPen} /> </span>

      </div>
    </Popover>
  );

  const handleScreenShot = () => {
    setRotateEnabled(prev => !prev)
  }

  return (
    <div id="compareDivParent">
      {newProjectModal && (
        <Suspense fallback={null}>
          <CreateProject
            newProjectModal={newProjectModal}
            handleCreateModalClose={() => setNewProjectModal(false)}
          />
        </Suspense>
      )}



      {/* <div id="containerv" style={{ width: "100%" }}>
        <div id="leftView">

          {projectID && <PlyView plyurl={projectID} ref={leftPlyRef} onViewChange={syncLeftToRight} />}

        </div>

        <div id="divider">
          <div id="lockIcon">🔒</div>
        </div>

        <div id="rightView">

          {projectID && <PlyView plyurl={projectID} ref={rightPlyRef} onViewChange={syncRightToLeft} />}


        </div>
      </div> */}



      <ScreenshotWithSelection rotateEnabled={rotateEnabled} highlightMode={highlightMode} ref={screenShotRef} setAttachmentsFiles={setAttachmentsFiles} selection={selection} setSelection={ setSelection}>

        <div className="row  px-0 mx-0">

          <div className="col-6 mx-0 px-0 plydivborder" style={{ borderRight: "2px solid white" }}>
            <div className="map-container">
              {projectID && <PlyView plyurl={projectID} ref={leftPlyRef} onViewChange={syncLeftToRight} isFullView={isFullView} rotateEnabled={rotateEnabled} />}
            </div>
          </div>
          <div className="col-6 mx-0 px-0">
            <div className="map-container">
              {projectID && <PlyView plyurl={projectID} ref={rightPlyRef} onViewChange={syncRightToLeft} isFullView={isFullView} rotateEnabled={rotateEnabled} />}
            </div>
          </div>
          <div className="icon-wrapper1" id='lockicon'>
            <Whisper speaker={<Tooltip>Pause</Tooltip>} placement="left">
              <IconButton circle icon={<LockIcon />} className="map-iconv" />
            </Whisper>


          </div>
        </div>
      </ScreenshotWithSelection>

      <div className="icon-wrapper">

        <Whisper enterable speaker={selection ? screenshotpopover:<span></span>
        } placement="left">
          <IconButton circle icon={<FaCropSimple />} className="map-icon" onClick={handleScreenShot} />
        </Whisper>

        <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
          {isFullView ? <IconButton circle icon={<FontAwesomeIcon icon={faCompress} />} className="map-icon" onClick={openDivFullscreen} /> : <IconButton circle icon={<FontAwesomeIcon icon={faExpand} />} className="map-icon" onClick={openDivFullscreen} />}
        </Whisper>
        <Whisper enterable speaker={speaker
          // <Popover enterable> <FontAwesomeIcon icon={faRotateRight} /> <FontAwesomeIcon icon={faRotateRight} />  </Popover>
        } placement="left">
          <IconButton circle icon={<MdCameraAlt />} className="map-icon" />
        </Whisper>

        <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
          <IconButton circle icon={<FontAwesomeIcon icon={faRotateRight} />} className="map-icon" onClick={resetBoth} />
        </Whisper>

        {/* <Whisper speaker={<Tooltip>Pause</Tooltip>} placement="left">
          <IconButton circle icon={<PauseOutline />} className="map-icon" />
        </Whisper>

        <Whisper speaker={<Tooltip>Locate</Tooltip>} placement="left">
          <IconButton circle icon={<Location />} className="map-icon" />
        </Whisper> */}

        <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
          <IconButton circle icon={<FontAwesomeIcon icon={faAngleLeft} />} className="map-icon" onClick={panLeft} />
        </Whisper>
        <Whisper speaker={<Tooltip>Screenshot</Tooltip>} placement="left">
          <IconButton circle icon={<FontAwesomeIcon icon={faAngleRight} />} className="map-icon" onClick={panRight} />
        </Whisper>

        <Whisper speaker={<Tooltip>Zoom In</Tooltip>} placement="left">
          <IconButton circle icon={<Plus />} className="map-icon" onClick={zoomIn} />
        </Whisper>

        <Whisper speaker={<Tooltip>Zoom Out</Tooltip>} placement="left">
          <IconButton circle icon={<Minus />} className="map-icon" onClick={zoomOut} />
        </Whisper>

      </div>


      {/* Right Bottom Controls */}


      {createTaskFormShow && <React.Suspense fallback={'loading...'}><CreateTaskModal createTaskFormShow={createTaskFormShow} attachmentsFiles={attachmentsFiles} setCreateTaskShow={setCreateTaskShow} /></React.Suspense>}
    </div>
  );
}

export default Projects;
