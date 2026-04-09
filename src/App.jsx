


import React, { useState, Suspense, useEffect } from "react";
import SignupPage from "./pages/login/Login";
import PrivateRoutes from "./PrivateRoutes";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import FullPageLoader from "./FullPageLoader";

const WebPageRoute = React.lazy(() => import("./WebPageRoute"));

function hexToRgba(hex, alpha) {
  hex = hex.replace("#", "");
  let r = parseInt(hex.substring(0, 2), 16);
  let g = parseInt(hex.substring(2, 4), 16);
  let b = parseInt(hex.substring(4, 6), 16);

  if (alpha === undefined) {
    alpha = 1;
  }

  return "rgba(" + r + ", " + g + ", " + b + ", " + alpha + ")";
}

function hexToRgb(hex) {
  hex = hex.replace("#", "");
  let r = parseInt(hex.substring(0, 2), 16);
  let g = parseInt(hex.substring(2, 4), 16);
  let b = parseInt(hex.substring(4, 6), 16);

  return r + ", " + g + ", " + b;
}


function App() {

  const [themesVal, setThemesVal] = useState(null);
  useEffect(() => {
    (async () => {
      try {
        const response = await axios.get("/theme/getheme");
        const data = response?.data?.data;

        const mainColor =
          data?.companyProfile?.theme?.themeColor;

        if (!mainColor) return;

        const root = document.documentElement;

        /* ===========================
           Base Theme Variables
        ============================ */

        root.style.setProperty("--bs-primary", mainColor);
        root.style.setProperty("--bs-btn-bg", mainColor);
        root.style.setProperty("--bs-blue", mainColor);
        root.style.setProperty("--bs-link-color", mainColor);
        root.style.setProperty("--bs-link-hover-color", mainColor);
        root.style.setProperty("--bs-primary-rgb", hexToRgb(mainColor));

        // setCookie("mainColor", mainColor, { path: "/" });

        /* ===========================
           RSuite Shades
        ============================ */

        root.style.setProperty(" ", hexToRgba(mainColor, 0.05));
        root.style.setProperty("--rs-primary-100", hexToRgba(mainColor, 0.1));

        for (let i = 300; i <= 900; i += 100) {
          root.style.setProperty(
            `--rs-primary-${i}`,
            hexToRgba(mainColor, i / 1000)
          );
        }

        for (let i = 100; i <= 900; i += 100) {
          root.style.setProperty(
            `--rs-blue-${i}`,
            hexToRgba(mainColor, i / 1000)
          );
        }

        /* ===========================
           Bulk RSuite Variables
        ============================ */

        const rsVariables = [
          "--bs-btn-bg",
          "--rs-bg-active",
          "--rs-text-active",
          "--rs-btn-primary-bg",
          "--rs-slider-progress",
          "--rs-input-focus-border",
          "--rs-text-link",
          "--rs-text-link-hover",
          "--rs-text-link-active",
          "--rs-btn-primary-hover-bg",
          "--rs-btn-primary-active-bg",
          "--rs-btn-ghost-border",
          "--rs-btn-ghost-text",
          "--rs-btn-ghost-hover-border",
          "--rs-btn-ghost-hover-text",
          "--rs-btn-ghost-active-border",
          "--rs-btn-ghost-active-text",
          "--rs-btn-link-text",
          "--rs-btn-link-hover-text",
          "--rs-btn-link-active-text",
          "--rs-iconbtn-primary-addon",
          "--rs-iconbtn-primary-activated-addon",
          "--rs-iconbtn-primary-pressed-addon",
          "--rs-message-info-icon",
          "--rs-progress-bar",
          "--rs-dropdown-item-text-active",
          "--rs-menuitem-active-text",
          "--rs-steps-state-finish",
          "--rs-steps-border-state-finish",
          "--rs-steps-state-process",
          "--rs-steps-icon-state-process",
          "--rs-navs-selected",
          "--rs-navbar-default-selected-text",
          "--rs-navbar-inverse-bg",
          "--rs-navbar-inverse-selected-bg",
          "--rs-navbar-inverse-hover-bg",
          "--rs-navbar-subtle-selected-text",
          "--rs-sidenav-default-selected-text",
          "--rs-sidenav-inverse-bg",
          "--rs-sidenav-inverse-selected-bg",
          "--rs-sidenav-inverse-hover-bg",
          "--rs-sidenav-inverse-footer-border",
          "--rs-sidenav-subtle-selected-text",
          "--rs-listbox-option-hover-text",
          "--rs-listbox-option-selected-text",
          "--rs-checkbox-checked-bg",
          "--rs-radio-checked-bg",
          "--rs-toggle-checked-bg",
          "--rs-toggle-checked-hover-bg",
          "--rs-slider-thumb-border",
          "--rs-uploader-dnd-hover-border",
          "--rs-carousel-indicator-active",
          "--rs-list-placeholder-border",
          "--rs-timeline-indicator-active-bg",
          "--rs-table-sort",
          "--rs-table-resize",
          "--rs-picker-count-bg",
          "--rs-calendar-today-bg",
          "--rs-calendar-cell-selected-hover-bg"
        ];

        rsVariables.forEach((variable) => {
          root.style.setProperty(variable, mainColor);
        });


        const style = document.createElement("style");

        style.innerHTML = `   .btn-primary {
    --bs-btn-bg: ${mainColor} !important;
    --bs-btn-border-color: ${mainColor} !important;
    --bs-btn-hover-bg: ${mainColor} !important;
        --bs-btn-hover-border-color: ${mainColor} !important;
    --bs-btn-active-bg: ${mainColor} !important;
    --bs-btn-active-border-color: ${mainColor} !important;
   }
    `;

        document.head.appendChild(style);
        setTimeout(()=>{setThemesVal(data)},2000)
        
      } catch (error) {
        console.error("Theme loading failed:", error);
      }

    })();
  }, []);

 
  return (
    <>
      {themesVal ? <React.Suspense><WebPageRoute />
        <ToastContainer /> </React.Suspense> : <React.Suspense><FullPageLoader /></React.Suspense>}
    </>
  );
}


export default App;
