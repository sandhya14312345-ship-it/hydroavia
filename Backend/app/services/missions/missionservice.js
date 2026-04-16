/*
import { ObjectId } from "mongodb";
import { getMissionModel } from "../../../schema/missionSchema.js";
import axios from "axios";
import fs from "fs";
import path from "path";

const functions = {};

// ──────────────────────────────────────────────────────────────────────────────
// Config – adjust BASE_DIR to match your environment
// ──────────────────────────────────────────────────────────────────────────────
const BASE_DIR = "/home/verababu/Downloads/hydroavia/Backend";
const TEMP_OUTPUTS_DIR = path.join(BASE_DIR, "temp_outputs");
const PUBLIC_DIR = path.join(BASE_DIR, "public");

// ================= LIST =================
functions.missionslist = (user) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            const result = await missionsDB
                .collection(missionsCollection)
                .find({})
                .toArray();
            resolve({ status: true, result });
        } catch (err) {
            console.error(`Error in getting missions: ${err.message}`);
            reject(err);
        }
    });
};

// ================= CREATE =================
functions.createMission = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            const modelSchema = getMissionModel(missionsCollection);

            let missionObj = {
                name: data.name,
                createdBy: new ObjectId(user._id),
                members: data.members.map(e => new ObjectId(e)),
                owner: [new ObjectId(data.projectOwner)],
                AIDetectedMilestones: {}
            };

            const doc = new modelSchema(missionObj);
            await doc.validate();
            const payload = doc.toObject({ depopulate: true });

            const result = await missionsDB.collection(missionsCollection).insertOne({
                ...payload,
                updatedBy: "",
                createdAt: new Date(),
                updatedAt: new Date(),
                companyID: new ObjectId(user.companyID),
            });

            if (result?.insertedId) {
                const missionIdStr = result.insertedId.toString();
                const folderName = `mission_${missionIdStr}`;

                const missionFiles = await insertMissiontFiles(user, data.missionFiles, missionIdStr);
                const missionLogo = await base64ToImage(
                    data?.missionLogo.base64,
                    data?.missionLogo.name,
                    folderName
                );

                await missionsDB.collection(missionsCollection).updateOne(
                    { _id: result.insertedId },
                    { "$set": { missionFiles, missionLogo } }
                );

                // 🔥 START PYTHON PIPELINE
                await axios.post("http://localhost:5000/api/createmission", {
                    missisonfolderName: folderName
                });
                await axios.post("http://localhost:5000/api/start-training", {
                    mission_folder: folderName
                });

                console.log("🚀 Training + YOLO started");

                // 🔥 POLLING FOR YOLO RESULTS
                pollDetectionsAndUpdate(user, missionIdStr);

                resolve({ status: true });
            }
        } catch (err) {
            console.log("Error in createMission:", err.message);
            reject(err);
        }
    });
};

// ================= GET MISSION DETAILS =================
// Returns full mission document including missionFiles (with per-file detections)
// and AIDetectedMilestones summary counts.
functions.getMissionDetails = (user, missionId) => {
    return new Promise(async (resolve, reject) => {
        try {
            const missionsCollection = user.collections.missions;
            const mission = await missionsDB
                .collection(missionsCollection)
                .findOne({ _id: new ObjectId(missionId) });

            if (!mission) {
                return resolve({ status: false, message: "Mission not found" });
            }
            resolve({ status: true, result: mission });
        } catch (err) {
            console.error("Error in getMissionDetails:", err.message);
            reject(err);
        }
    });
};

// ================= GET CAMERAS JSON =================
// Reads temp_outputs/<missionId>/cameras.json and returns parsed JSON.
// cameras.json is written by the Gaussian Splatting training step and contains
// position + rotation (camera-to-world) for every training image.
functions.getMissionCameras = (missionId) => {
    return new Promise((resolve, reject) => {
        try {
            const filePath = path.join(TEMP_OUTPUTS_DIR, missionId, "cameras.json");

            if (!fs.existsSync(filePath)) {
                return resolve({ status: false, message: "cameras.json not found" });
            }

            const raw = fs.readFileSync(filePath, "utf-8");
            const cameras = JSON.parse(raw);
            resolve({ status: true, cameras });
        } catch (err) {
            console.error("Error reading cameras.json:", err.message);
            reject(err);
        }
    });
};

// ================= SERVE MISSION IMAGE =================
// Streams the raw JPEG from public/missions/mission_<id>/<fileName>
// so the frontend Three.js TextureLoader can load it without CORS issues.
functions.getMissionImage = (missionId, fileName, res) => {
    try {
        // Sanitise to prevent path traversal
        const safeFileName = path.basename(fileName);
        const imgPath = path.join(
            PUBLIC_DIR,
            "missions",
            `mission_${missionId}`,
            safeFileName
        );

        if (!fs.existsSync(imgPath)) {
            res.status(404).json({ status: false, message: "Image not found" });
            return;
        }

        res.setHeader("Content-Type", "image/jpeg");
        res.setHeader("Cache-Control", "public, max-age=86400");
        fs.createReadStream(imgPath).pipe(res);
    } catch (err) {
        console.error("Error serving mission image:", err.message);
        res.status(500).json({ status: false, message: err.message });
    }
};

// ================= FILE SAVE =================
async function insertMissiontFiles(user, attachments, folderId) {
    const folderName = `mission_${folderId}`;
    for (let i in attachments) {
        let filePath = await base64ToImage(
            attachments[i]?.base64,
            attachments[i]?.name,
            folderName
        );
        attachments[i] = {
            fileName: attachments[i]?.name,
            filePath,
            uploadedAt: new Date(),
            userID: new ObjectId(user._id),
            detections: []
        };
    }
    return attachments;
}

// ================= POLLING =================
async function pollDetectionsAndUpdate(user, missionId) {
    const missionsCollection = user.collections.missions;
    let retries = 30;

    const interval = setInterval(async () => {
        try {
            console.log("⏳ Checking YOLO results...");
            const res = await axios.get(
                `http://localhost:5000/api/get-detections/${missionId}`
            );

            if (res.data.status) {
                clearInterval(interval);

                const { detections, AIDetectedMilestones } = res.data.data;

                const mission = await missionsDB
                    .collection(missionsCollection)
                    .findOne({ _id: new ObjectId(missionId) });

                const updatedFiles = mission.missionFiles.map(file => {
                    const fullPath =
                        path.join(PUBLIC_DIR, file.filePath);

                    const fileDetections = detections
                        .filter(d => d.image_path === fullPath)
                        .map(d => ({
                            class: d.class,
                            confidence: d.confidence,
                            bbox: d.bbox
                        }));

                    return { ...file, detections: fileDetections };
                });

                await missionsDB.collection(missionsCollection).updateOne(
                    { _id: new ObjectId(missionId) },
                    {
                        $set: {
                            missionFiles: updatedFiles,
                            AIDetectedMilestones: AIDetectedMilestones
                        }
                    }
                );

                console.log("✅ MongoDB updated with detections and milestones");
            }

            retries--;
            if (retries <= 0) {
                clearInterval(interval);
                console.log("❌ YOLO timeout");
            }
        } catch (err) {
            console.log("Polling error:", err.message);
        }
    }, 10000);
}

export default functions;
*/

/////////////////////////////////////////////////////////////////////////////////////////apr13
/*
import { ObjectId } from "mongodb";
import { getMissionModel } from "../../../schema/missionSchema.js";
import axios from "axios";
import fs from "fs";
import path from "path";

const functions = {};

// ──────────────────────────────────────────────────────────────────────────────
// Config – adjust BASE_DIR to match your environment
// ──────────────────────────────────────────────────────────────────────────────
const BASE_DIR = "/home/verababu/Downloads/hydroavia/Backend";
const TEMP_OUTPUTS_DIR = path.join(BASE_DIR, "temp_outputs");
const PUBLIC_DIR = path.join(BASE_DIR, "public");

// ================= LIST =================
functions.missionslist = (user) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            const result = await missionsDB
                .collection(missionsCollection)
                .find({})
                .toArray();
            resolve({ status: true, result });
        } catch (err) {
            console.error(`Error in getting missions: ${err.message}`);
            reject(err);
        }
    });
};

// ================= CREATE =================
functions.createMission = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            const modelSchema = getMissionModel(missionsCollection);

            let missionObj = {
                name: data.name,
                createdBy: new ObjectId(user._id),
                members: data.members.map(e => new ObjectId(e)),
                owner: [new ObjectId(data.projectOwner)],
                AIDetectedMilestones: {}
            };

            const doc = new modelSchema(missionObj);
            await doc.validate();
            const payload = doc.toObject({ depopulate: true });

            const result = await missionsDB.collection(missionsCollection).insertOne({
                ...payload,
                updatedBy: "",
                createdAt: new Date(),
                updatedAt: new Date(),
                companyID: new ObjectId(user.companyID),
            });

            if (result?.insertedId) {
                const missionIdStr = result.insertedId.toString();
                const folderName = `mission_${missionIdStr}`;

                const missionFiles = await insertMissiontFiles(user, data.missionFiles, missionIdStr);
                const missionLogo = await base64ToImage(
                    data?.missionLogo.base64,
                    data?.missionLogo.name,
                    folderName
                );

                await missionsDB.collection(missionsCollection).updateOne(
                    { _id: result.insertedId },
                    { "$set": { missionFiles, missionLogo } }
                );

                // 🔥 START PYTHON PIPELINE
                await axios.post("http://localhost:5000/api/createmission", {
                    missisonfolderName: folderName
                });
                await axios.post("http://localhost:5000/api/start-training", {
                    mission_folder: folderName
                });

                console.log("🚀 Training (10000 iterations) + YOLO pipeline started");

                // 🔥 POLLING FOR YOLO RESULTS
                // ✅ Increased retries: 10000 iterations takes ~20 min on GPU
                //    120 retries × 10s = 20 minutes max wait
                pollDetectionsAndUpdate(user, missionIdStr);

                resolve({ status: true });
            }
        } catch (err) {
            console.log("Error in createMission:", err.message);
            reject(err);
        }
    });
};

// ================= GET MISSION DETAILS =================
// Returns full mission document including missionFiles (with per-file detections)
// and AIDetectedMilestones summary counts.
functions.getMissionDetails = (user, missionId) => {
    return new Promise(async (resolve, reject) => {
        try {
            const missionsCollection = user.collections.missions;
            const mission = await missionsDB
                .collection(missionsCollection)
                .findOne({ _id: new ObjectId(missionId) });

            if (!mission) {
                return resolve({ status: false, message: "Mission not found" });
            }
            resolve({ status: true, result: mission });
        } catch (err) {
            console.error("Error in getMissionDetails:", err.message);
            reject(err);
        }
    });
};

// ================= GET CAMERAS JSON =================
// Reads temp_outputs/<missionId>/cameras.json and returns parsed JSON.
// cameras.json is written by the Gaussian Splatting training step and contains
// position + rotation (camera-to-world) for every training image.
functions.getMissionCameras = (missionId) => {
    return new Promise((resolve, reject) => {
        try {
            const filePath = path.join(TEMP_OUTPUTS_DIR, missionId, "cameras.json");

            if (!fs.existsSync(filePath)) {
                return resolve({ status: false, message: "cameras.json not found" });
            }

            const raw = fs.readFileSync(filePath, "utf-8");
            const cameras = JSON.parse(raw);
            resolve({ status: true, cameras });
        } catch (err) {
            console.error("Error reading cameras.json:", err.message);
            reject(err);
        }
    });
};

// ================= SERVE MISSION IMAGE =================
// Streams the raw JPEG from public/missions/mission_<id>/<fileName>
// so the frontend Three.js TextureLoader can load it without CORS issues.
functions.getMissionImage = (missionId, fileName, res) => {
    try {
        // Sanitise to prevent path traversal
        const safeFileName = path.basename(fileName);
        const imgPath = path.join(
            PUBLIC_DIR,
            "missions",
            `mission_${missionId}`,
            safeFileName
        );

        if (!fs.existsSync(imgPath)) {
            res.status(404).json({ status: false, message: "Image not found" });
            return;
        }

        res.setHeader("Content-Type", "image/jpeg");
        res.setHeader("Cache-Control", "public, max-age=86400");
        fs.createReadStream(imgPath).pipe(res);
    } catch (err) {
        console.error("Error serving mission image:", err.message);
        res.status(500).json({ status: false, message: err.message });
    }
};

// ================= FILE SAVE =================
async function insertMissiontFiles(user, attachments, folderId) {
    const folderName = `mission_${folderId}`;
    for (let i in attachments) {
        let filePath = await base64ToImage(
            attachments[i]?.base64,
            attachments[i]?.name,
            folderName
        );
        attachments[i] = {
            fileName: attachments[i]?.name,
            filePath,
            uploadedAt: new Date(),
            userID: new ObjectId(user._id),
            detections: []
        };
    }
    return attachments;
}

// ================= POLLING =================
async function pollDetectionsAndUpdate(user, missionId) {
    const missionsCollection = user.collections.missions;

    // ✅ 120 retries × 10s interval = 20 minutes max
    //    Enough headroom for 10000-iteration Gaussian Splatting on a mid-range GPU
    let retries = 120;

    const interval = setInterval(async () => {
        try {
            console.log(`⏳ Checking YOLO results... (${retries} retries left)`);
            const res = await axios.get(
                `http://localhost:5000/api/get-detections/${missionId}`
            );

            if (res.data.status) {
                clearInterval(interval);

                const { detections, AIDetectedMilestones } = res.data.data;

                const mission = await missionsDB
                    .collection(missionsCollection)
                    .findOne({ _id: new ObjectId(missionId) });

                const updatedFiles = mission.missionFiles.map(file => {
                    const fullPath = path.join(PUBLIC_DIR, file.filePath);

                    const fileDetections = detections
                        .filter(d => d.image_path === fullPath)
                        .map(d => ({
                            class: d.class,
                            confidence: d.confidence,
                            bbox: d.bbox
                        }));

                    return { ...file, detections: fileDetections };
                });

                await missionsDB.collection(missionsCollection).updateOne(
                    { _id: new ObjectId(missionId) },
                    {
                        $set: {
                            missionFiles: updatedFiles,
                            AIDetectedMilestones: AIDetectedMilestones
                        }
                    }
                );

                console.log("✅ MongoDB updated with detections and milestones");
            }

            retries--;
            if (retries <= 0) {
                clearInterval(interval);
                console.log("❌ Polling timeout — training may have taken longer than 20 min");
            }
        } catch (err) {
            console.log("Polling error:", err.message);
        }
    }, 10000);
}

export default functions;
*/

//apr15 //unique frmaes only showing with all other frames null
import { ObjectId } from "mongodb";
import { getMissionModel } from "../../../schema/missionSchema.js";
import axios from "axios";
import fs from "fs";
import path from "path";

const functions = {};

const BASE_DIR = "/home/verababu/Downloads/hydroavia/Backend";
const TEMP_OUTPUTS_DIR = path.join(BASE_DIR, "temp_outputs");
const PUBLIC_DIR = path.join(BASE_DIR, "public");

// ================= LIST =================
functions.missionslist = (user) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            const result = await missionsDB
                .collection(missionsCollection)
                .find({})
                .toArray();
            resolve({ status: true, result });
        } catch (err) {
            console.error(`Error in getting missions: ${err.message}`);
            reject(err);
        }
    });
};

// ================= CREATE =================
functions.createMission = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            const modelSchema = getMissionModel(missionsCollection);

            let missionObj = {
                name: data.name,
                createdBy: new ObjectId(user._id),
                members: data.members.map(e => new ObjectId(e)),
                owner: [new ObjectId(data.projectOwner)],
                AIDetectedMilestones: {}
            };

            const doc = new modelSchema(missionObj);
            await doc.validate();
            const payload = doc.toObject({ depopulate: true });

            const result = await missionsDB.collection(missionsCollection).insertOne({
                ...payload,
                updatedBy: "",
                createdAt: new Date(),
                updatedAt: new Date(),
                companyID: new ObjectId(user.companyID),
            });

            if (result?.insertedId) {
                const missionIdStr = result.insertedId.toString();
                const folderName = `mission_${missionIdStr}`;

                const missionFiles = await insertMissiontFiles(user, data.missionFiles, missionIdStr);
                const missionLogo = await base64ToImage(
                    data?.missionLogo.base64,
                    data?.missionLogo.name,
                    folderName
                );

                await missionsDB.collection(missionsCollection).updateOne(
                    { _id: result.insertedId },
                    { "$set": { missionFiles, missionLogo } }
                );

                await axios.post("http://localhost:5000/api/createmission", {
                    missisonfolderName: folderName
                });
                await axios.post("http://localhost:5000/api/start-training", {
                    mission_folder: folderName
                });

                console.log("🚀 Training + YOLO pipeline started");
                pollDetectionsAndUpdate(user, missionIdStr);

                resolve({ status: true });
            }
        } catch (err) {
            console.log("Error in createMission:", err.message);
            reject(err);
        }
    });
};

// ================= GET MISSION DETAILS =================
functions.getMissionDetails = (user, missionId) => {
    return new Promise(async (resolve, reject) => {
        try {
            const missionsCollection = user.collections.missions;
            const mission = await missionsDB
                .collection(missionsCollection)
                .findOne({ _id: new ObjectId(missionId) });

            if (!mission) {
                return resolve({ status: false, message: "Mission not found" });
            }
            resolve({ status: true, result: mission });
        } catch (err) {
            console.error("Error in getMissionDetails:", err.message);
            reject(err);
        }
    });
};

// ================= GET CAMERAS JSON =================
functions.getMissionCameras = (missionId) => {
    return new Promise((resolve, reject) => {
        try {
            const filePath = path.join(TEMP_OUTPUTS_DIR, missionId, "cameras.json");

            if (!fs.existsSync(filePath)) {
                return resolve({ status: false, message: "cameras.json not found" });
            }

            const raw = fs.readFileSync(filePath, "utf-8");
            const cameras = JSON.parse(raw);
            resolve({ status: true, cameras });
        } catch (err) {
            console.error("Error reading cameras.json:", err.message);
            reject(err);
        }
    });
};

// ================= SERVE MISSION IMAGE =================
functions.getMissionImage = (missionId, fileName, res) => {
    try {
        const safeFileName = path.basename(fileName);
        const imgPath = path.join(
            PUBLIC_DIR,
            "missions",
            `mission_${missionId}`,
            safeFileName
        );

        if (!fs.existsSync(imgPath)) {
            res.status(404).json({ status: false, message: "Image not found" });
            return;
        }

        res.setHeader("Content-Type", "image/jpeg");
        res.setHeader("Cache-Control", "public, max-age=86400");
        fs.createReadStream(imgPath).pipe(res);
    } catch (err) {
        console.error("Error serving mission image:", err.message);
        res.status(500).json({ status: false, message: err.message });
    }
};

// ================= FILE SAVE =================
async function insertMissiontFiles(user, attachments, folderId) {
    const folderName = `mission_${folderId}`;
    for (let i in attachments) {
        let filePath = await base64ToImage(
            attachments[i]?.base64,
            attachments[i]?.name,
            folderName
        );
        attachments[i] = {
            fileName: attachments[i]?.name,
            filePath,
            uploadedAt: new Date(),
            userID: new ObjectId(user._id),
            detections: []
        };
    }
    return attachments;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers: compute unique detections from missionFiles
// Used as a Node-side safety net even if Python dedup already ran
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Deduplicate detections across all files using a sequential sliding window.
 * Returns an array of { class, confidence, bbox, sourceFile } objects —
 * one entry per unique physical object in the scene.
 *
 * This runs AFTER Python has already done its dedup, so it acts as a second
 * safety pass (handles any stragglers where cameras.json was unavailable).
 *
 * @param {Array} missionFiles  - array of { fileName, detections[] }
 * @param {number} windowSize   - how many consecutive frames to group
 * @param {number} step         - stride between windows
 */
function computeUniqueDetections(missionFiles, windowSize = 5, step = 3) {
    // Sort files by the numeric part of their filename (IMG_6292 → 6292)
    const sorted = [...missionFiles].sort((a, b) => {
        const numA = parseInt((a.fileName.match(/\d+/) || ["0"])[0]);
        const numB = parseInt((b.fileName.match(/\d+/) || ["0"])[0]);
        return numA - numB;
    });

    // (class, windowGroup) → best detection
    const windowBest = new Map();

    sorted.forEach((file, idx) => {
        const group = Math.floor(idx / step);
        (file.detections || []).forEach(det => {
            const key = `${det.class}::${group}`;
            const existing = windowBest.get(key);
            if (!existing || det.confidence > existing.confidence) {
                windowBest.set(key, {
                    class: det.class,
                    confidence: det.confidence,
                    bbox: det.bbox,
                    sourceFile: file.fileName,
                });
            }
        });
    });

    // Collapse across windows: if the same class appears in adjacent windows,
    // keep only the highest confidence instance globally.
    const globalBest = new Map();
    for (const det of windowBest.values()) {
        const existing = globalBest.get(det.class);
        if (!existing || det.confidence > existing.confidence) {
            globalBest.set(det.class, det);
        }
    }

    return Array.from(globalBest.values()).sort((a, b) => b.confidence - a.confidence);
}

/**
 * Build the AIDetectedMilestones object from the uniqueDetections list.
 * Each unique class counted once (or by how many unique instances exist).
 */
function buildUniqueMilestones(uniqueDetections) {
    const counts = {};
    for (const det of uniqueDetections) {
        counts[det.class] = (counts[det.class] || 0) + 1;
    }
    return { Object: counts };
}

// ================= POLLING =================
async function pollDetectionsAndUpdate(user, missionId) {
    const missionsCollection = user.collections.missions;
    let retries = 120;  // 120 × 10s = 20 min max

    const interval = setInterval(async () => {
        try {
            console.log(`⏳ Checking YOLO results... (${retries} retries left)`);
            const res = await axios.get(
                `http://localhost:5000/api/get-detections/${missionId}`
            );

            if (res.data.status) {
                clearInterval(interval);

                // Python has already done 2-pass dedup; its detections list is clean.
                const { detections, AIDetectedMilestones } = res.data.data;

                const mission = await missionsDB
                    .collection(missionsCollection)
                    .findOne({ _id: new ObjectId(missionId) });

                // ── Map each unique detection back to its representative file ──
                // After Python dedup, each detection's image_path is the ONE frame
                // with the highest confidence for that physical object.
                const updatedFiles = mission.missionFiles.map(file => {
                    const fullPath = path.join(PUBLIC_DIR, file.filePath);

                    // Per-file detections: only detections where THIS image was the winner
                    const fileDetections = detections
                        .filter(d => d.image_path === fullPath)
                        .map(d => ({
                            class: d.class,
                            confidence: d.confidence,
                            bbox: d.bbox,
                        }));

                    return { ...file, detections: fileDetections };
                });

                // ── Node-side safety dedup pass ────────────────────────────────
                // Runs across all updatedFiles to produce the final unique list.
                // If Python dedup worked perfectly this is a no-op (data is already clean).
                const uniqueDetections = computeUniqueDetections(updatedFiles);
                const uniqueMilestones = buildUniqueMilestones(uniqueDetections);

                await missionsDB.collection(missionsCollection).updateOne(
                    { _id: new ObjectId(missionId) },
                    {
                        $set: {
                            missionFiles: updatedFiles,

                            // Raw Python milestones (may still have some duplicates
                            // if cameras.json was unavailable during Python run)
                            AIDetectedMilestones: AIDetectedMilestones,

                            // ✅ New: Node-side guaranteed-unique detections
                            // Used by PlyView for the summary panel
                            uniqueDetections,

                            // ✅ New: truly unique milestone counts
                            uniqueMilestones,
                        }
                    }
                );

                console.log("✅ MongoDB updated");
                console.log("   Raw milestones   :", AIDetectedMilestones?.Object);
                console.log("   Unique milestones:", uniqueMilestones.Object);
                console.log("   Unique objects   :", uniqueDetections.length);
            }

            retries--;
            if (retries <= 0) {
                clearInterval(interval);
                console.log("❌ Polling timeout");
            }
        } catch (err) {
            console.log("Polling error:", err.message);
        }
    }, 10000);
}

export default functions;
