import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "rsuite/dist/rsuite.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { IconButton, Tooltip, Whisper } from "rsuite";
import "./mapControl.css"

const MapControls = () => {
  return (
    <div className="map-container">
      {/* Right Bottom Icons */}
      <div className="icon-wrapper">
        <Whisper speaker={<Tooltip>Pause</Tooltip>} placement="left">
          <IconButton
            circle
            icon={<i className="fas fa-pause" />}
            className="map-icon"
          />
        </Whisper>

        <Whisper speaker={<Tooltip>Locate</Tooltip>} placement="left">
          <IconButton
            circle
            icon={<i className="fas fa-crosshairs" />}
            className="map-icon"
          />
        </Whisper>

        <Whisper speaker={<Tooltip>Zoom In</Tooltip>} placement="left">
          <IconButton
            circle
            icon={<i className="fas fa-search-plus" />}
            className="map-icon"
          />
        </Whisper>

        <Whisper speaker={<Tooltip>Zoom Out</Tooltip>} placement="left">
          <IconButton
            circle
            icon={<i className="fas fa-search-minus" />}
            className="map-icon"
          />
        </Whisper>
        
      </div>
    </div>
  );
};

export default MapControls;
