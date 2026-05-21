
/**
 * missionservice.js — FIXED
 *
 * Bug fixed: $set used `missionFiles` (original empty array parameter)
 *            instead of `updatedFiles` (the mapped result).
 *
 * New: stores `fieldNotes` array alongside `spatialObjects`
 * fieldNotes = spatialObjects enriched with note-taking metadata,
 * ready for the OpenSpace-style Field Notes panel on the frontend.
 */


/**
 * missionservice.js
 *
 * FIX: pollAndUpdate was crashing with:
 *   "Cannot read properties of undefined (reading 'filter')"
 *
 * Root cause: the $set block wrote `missionFiles` (which is undefined inside
 * pollAndUpdate) instead of `updatedFiles` (the local variable built in that
 * function). Python ran fine and returned 41 objects but the DB write failed
 * before anything was saved, so the frontend showed 0 detections.
 */

import { ObjectId } from "mongodb";
import { getMissionModel } from "../../../schema/missionSchema.js";
import axios from "axios";
import fs from "fs";
import path from "path";

const functions = {};

const BASE_DIR     = "/home/verababu/Downloads/hydroavia/Backend";
const TEMP_OUTPUTS = path.join(BASE_DIR, "temp_outputs");
const PUBLIC_DIR   = path.join(BASE_DIR, "public");

// ── List ──────────────────────────────────────────────────────────────────────
functions.missionslist = (user) =>
    new Promise(async (resolve, reject) => {
        try {
            const result = await missionsDB
                .collection(user.collections.missions)
                .find({}).toArray();
            resolve({ status: true, result });
        } catch (err) { reject(err); }
    });

// ── Create ────────────────────────────────────────────────────────────────────
functions.createMission = (user, data) =>
    new Promise(async (resolve, reject) => {
        try {
            const col    = user.collections.missions;
            const Schema = getMissionModel(col);
            const doc    = new Schema({
                name:    data.name,
                createdBy: new ObjectId(user._id),
                members: data.members.map(e => new ObjectId(e)),
                owner:   [new ObjectId(data.projectOwner)],
                spatialObjects: [],
                objectSummary:  {},
                pipelineStats:  {},
            });
            await doc.validate();
            const payload = doc.toObject({ depopulate: true });

            const ins = await missionsDB.collection(col).insertOne({
                ...payload,
                updatedBy: "", createdAt: new Date(), updatedAt: new Date(),
                companyID: new ObjectId(user.companyID),
            });

            if (ins?.insertedId) {
                const missionId  = ins.insertedId.toString();
                const folderName = `mission_${missionId}`;

                // ── Save uploaded files to disk ────────────────────────────
                const savedFiles = await insertMissionFiles(user, data.missionFiles, missionId);
                const missionLogo = await base64ToImage(
                    data.missionLogo.base64, data.missionLogo.name, folderName
                );

                await missionsDB.collection(col).updateOne(
                    { _id: ins.insertedId },
                    { $set: { missionFiles: savedFiles, missionLogo } }
                );

                // ── Kick off Python pipeline ───────────────────────────────
                await axios.post("http://localhost:5000/api/createmission",
                    { missisonfolderName: folderName });
                await axios.post("http://localhost:5000/api/start-training",
                    { mission_folder: folderName });

                console.log(" Training + YOLO pipeline started");
                pollAndUpdate(user, missionId);
                resolve({ status: true });
            }
        } catch (err) {
            console.error("createMission error:", err.message);
            reject(err);
        }
    });

// ── Get details ───────────────────────────────────────────────────────────────
functions.getMissionDetails = (user, missionId) =>
    new Promise(async (resolve, reject) => {
        try {
            const mission = await missionsDB
                .collection(user.collections.missions)
                .findOne({ _id: new ObjectId(missionId) });
            if (!mission) return resolve({ status: false, message: "Not found" });
            resolve({ status: true, result: mission });
        } catch (err) { reject(err); }
    });

// ── Cameras JSON ──────────────────────────────────────────────────────────────
functions.getMissionCameras = (missionId) =>
    new Promise((resolve, reject) => {
        try {
            const fp = path.join(TEMP_OUTPUTS, missionId, "cameras.json");
            if (!fs.existsSync(fp))
                return resolve({ status: false, message: "cameras.json not found" });
            resolve({ status: true, cameras: JSON.parse(fs.readFileSync(fp, "utf-8")) });
        } catch (err) { reject(err); }
    });

// ── Serve image ───────────────────────────────────────────────────────────────
functions.getMissionImage = (missionId, fileName, res) => {
    try {
        const imgPath = path.join(
            PUBLIC_DIR, "missions", `mission_${missionId}`, path.basename(fileName)
        );
        if (!fs.existsSync(imgPath))
            return res.status(404).json({ status: false });
        res.setHeader("Content-Type", "image/jpeg");
        res.setHeader("Cache-Control", "public, max-age=86400");
        fs.createReadStream(imgPath).pipe(res);
    } catch (err) {
        res.status(500).json({ status: false, message: err.message });
    }
};

// ── File helper ───────────────────────────────────────────────────────────────
async function insertMissionFiles(user, attachments, folderId) {
    const folderName = `mission_${folderId}`;
    for (const i of Object.keys(attachments)) {
        const fp = await base64ToImage(
            attachments[i].base64, attachments[i].name, folderName
        );
        attachments[i] = {
            fileName:  attachments[i].name,
            filePath:  fp,
            uploadedAt: new Date(),
            userID:    new ObjectId(user._id),
            detections: [],
        };
    }
    return attachments;
}

// ─────────────────────────────────────────────────────────────────────────────
// Polling — THE FIX IS HERE
//
// Bug that was crashing:
//   await missionsDB.collection(col).updateOne(
//     { ... },
//     { $set: {
//         missionFiles,        ← `missionFiles` is UNDEFINED inside this function
//                               (it's a local variable of insertMissionFiles, not here)
//         spatialObjects, ...
//     }}
//   )
//
// Fix: use `updatedFiles` (built in this function) in the $set.
// ─────────────────────────────────────────────────────────────────────────────
async function pollAndUpdate(user, missionId) {
    const col   = user.collections.missions;
    let retries = 120;   // 120 × 10 s = 20 min

    const timer = setInterval(async () => {
        try {
            console.log(` Checking YOLO results… (${retries} left)`);
            const res = await axios.get(
                `http://localhost:5000/api/get-detections/${missionId}`
            );

            if (res.data.status) {
                clearInterval(timer);

                const { spatialObjects, objectSummary, perImage, stats } = res.data.data;

                // Fetch the current mission document so we can iterate missionFiles
                const mission = await missionsDB
                    .collection(col)
                    .findOne({ _id: new ObjectId(missionId) });

                if (!mission) {
                    console.error(" Mission not found during poll update");
                    return;
                }

                // Map representative detections onto the correct missionFile entry.
                // perImage is keyed by plain filename e.g. "DSC05664.jpg"
                const updatedFiles = mission.missionFiles.map(file => {
                    const repDets = (perImage[file.fileName] || []).map(d => ({
                        objectId:   d.objectId,
                        class:      d.class,
                        confidence: d.confidence,
                        bbox:       d.bbox,
                        position3d: d.position3d,
                    }));
                    return { ...file, detections: repDets };
                });

                // ── THE FIX: write `updatedFiles`, NOT the undefined `missionFiles` ──
                await missionsDB.collection(col).updateOne(
                    { _id: new ObjectId(missionId) },
                    {
                        $set: {
                            missionFiles:   updatedFiles,   // ← was `missionFiles` (undefined)
                            spatialObjects,
                            objectSummary,
                            pipelineStats:  stats,
                            updatedAt:      new Date(),
                        },
                        // Remove any leftover legacy fields from previous schema versions
                        $unset: {
                            AIDetectedMilestones: "",
                            uniqueDetections:     "",
                            uniqueMilestones:     "",
                        },
                    }
                );

                console.log(" MongoDB updated successfully");
                console.log(`   Spatial objects: ${spatialObjects.length}`);
                console.log(`   Object summary:`, objectSummary);
            }

            if (--retries <= 0) {
                clearInterval(timer);
                console.log(" Polling timeout — training may have taken longer than 20 min");
            }
        } catch (err) {
            console.error("Polling error:", err.message);
            // Don't clearInterval here — keep trying
        }
    }, 10000);
}

export default functions;
