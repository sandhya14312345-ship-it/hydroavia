
/*
import missionservice from "../../services/missions/missionservice.js"

const functions = {};

functions.missionslist = async (req, res) => {
    try {
        let timezoneList = await missionservice.missionslist(req.user);
        res.send(timezoneList);
    } catch (err) {
        logger.error("EHC - QJ330P | " + err.stack);
        res.send({ success: false, message: "Please try again later" });
    }
};

functions.createMission = async (req, res) => {
    try {
        let result = await missionservice.createMission(req.user, req.body);
        res.send(result);
    } catch (err) {
        logger.error("EHC - QJ330P | " + err.stack);
        res.send({ success: false, message: "Please try again later" });
    }
};

// NEW: Start Gaussian + YOLO training
functions.startTraining = async (req, res) => {
    try {
        const response = await fetch('http://localhost:5000/api/start-training', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mission_folder: req.body.mission_folder })
        });
        const data = await response.json();
        res.send({ success: true, data });
    } catch (err) {
        logger.error("Training start failed:", err);
        res.send({ success: false, message: "Training failed to start" });
    }
};

export default functions;

*/

// app/controllers/missions/missions.js
// Thin HTTP layer – all business logic lives in missionservice.js

import missionFunctions from "../../services/missions/missionservice.js";

const missionsController = {};

// ── Existing handlers ──────────────────────────────────────────────────────────

missionsController.missionslist = async (req, res) => {
    try {
        const result = await missionFunctions.missionslist(req.user);
        res.json(result);
    } catch (err) {
        res.status(500).json({ status: false, message: err.message });
    }
};

missionsController.createMission = async (req, res) => {
    try {
        const result = await missionFunctions.createMission(req.user, req.body);
        res.json(result);
    } catch (err) {
        res.status(500).json({ status: false, message: err.message });
    }
};

// ── New handlers ───────────────────────────────────────────────────────────────

/**
 * GET /missions/details/:missionId
 * Returns the full mission document: missionFiles (with per-file detections)
 * and AIDetectedMilestones summary object.
 */
missionsController.getMissionDetails = async (req, res) => {
    try {
        const { missionId } = req.params;
        const result = await missionFunctions.getMissionDetails(req.user, missionId);
        res.json(result);
    } catch (err) {
        res.status(500).json({ status: false, message: err.message });
    }
};

/**
 * GET /missions/cameras/:missionId
 * Returns parsed cameras.json produced by Gaussian Splatting training.
 * Shape: { status: true, cameras: [ { id, img_name, width, height,
 *   position: [x,y,z], rotation: [[…],[…],[…]], fx, fy }, … ] }
 */
missionsController.getMissionCameras = async (req, res) => {
    try {
        const { missionId } = req.params;
        const result = await missionFunctions.getMissionCameras(missionId);
        res.json(result);
    } catch (err) {
        res.status(500).json({ status: false, message: err.message });
    }
};

/**
 * GET /missions/image/:missionId/:fileName
 * Streams the raw JPEG so Three.js TextureLoader can load it without CORS issues.
 * Note: res is passed directly because we pipe a stream to it.
 */
missionsController.getMissionImage = async (req, res) => {
    try {
        const { missionId, fileName } = req.params;
        // getMissionImage handles the response internally (streams the file)
        missionFunctions.getMissionImage(missionId, fileName, res);
    } catch (err) {
        res.status(500).json({ status: false, message: err.message });
    }
};

export default missionsController;
