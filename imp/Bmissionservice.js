


//ORIGINAL
/*
import { ObjectId } from "mongodb";
import { getMissionModel } from "../../../schema/missionSchema.js";
import axios from "axios";

const functions = {};

functions.createMission = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            const modelSchema = getMissionModel(missionsCollection);

            let missionObj = { 
                name: data.name, 
                createdBy: new ObjectId(user._id), 
                members: data.members.map(e => new ObjectId(e)), 
                owner: [new ObjectId(data.projectOwner)] 
            };

            const doc = new modelSchema(missionObj);
            await doc.validate();
            const payload = doc.toObject({ depopulate: true });

            // 1. Insert into MongoDB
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

                // 2. Convert Base64 images to local files (This fills the folder with images)
                const missionFiles = await insertMissiontFiles(user, data.missionFiles, missionIdStr);
                const missionLogo = await base64ToImage(data?.missionLogo.base64, data?.missionLogo.name, folderName);

                // 3. Update DB with file paths
                const updateResponse = await missionsDB.collection(missionsCollection).updateOne(
                    { _id: result.insertedId }, 
                    { "$set": { missionFiles: missionFiles, missionLogo: missionLogo } }
                );

                // 4. Notify Flask to create the folder structure
                axios.post("http://localhost:5000/api/createmission", { missisonfolderName: folderName })
                    .then((response) => {
                        console.log("Flask: Folder Verified/Created");

                        // 5. TRIGGER DOCKER TRAINING
                        return axios.post("http://localhost:5000/api/start-training", { mission_folder: folderName });
                    })
                    .then((trainResponse) => {
                        console.log("Flask: Training process initiated successfully", trainResponse.data);
                        resolve({ status: true, result: updateResponse, training: trainResponse.data });
                    })
                    .catch((error) => {
                        console.error("Error in Flask Communication:", error.response?.data || error.message);
                        // We still resolve because the DB entry was successful, even if training failed to start
                        resolve({ status: true, result: updateResponse, trainingError: error.message });
                    });
            }
        } catch (err) {
            console.error("Mission Creation Error:", err.message);
            reject(err);
        }
    });
};

async function insertMissiontFiles(user, attachments, folderId) {
    try {
        const folderName = `mission_${folderId}`;
        for (let i in attachments) {
            // base64ToImage saves the file to the disk immediately
            let filePath = await base64ToImage(attachments[i]?.base64, attachments[i]?.name, folderName);
            attachments[i] = { 
                fileName: attachments[i]?.name, 
                filePath, 
                uploadedAt: new Date(), 
                userID: new ObjectId(user._id) 
            };
        }
        return attachments;
    } catch (err) {
        console.error(`Error in insertMissionFiles: ${err.message}`);
        throw err;
    }
}

export default functions;
*/

//maincode of march16
/*
import { ObjectId } from "mongodb";
import { getMissionModel } from "../../../schema/missionSchema.js";
import axios from "axios";

const functions = {};

// --- RESTORED: This handles showing the list on your webpage ---
functions.missionslist = (user) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            // Note: Ensure missionsDB is globally accessible or imported 
            const result = await missionsDB.collection(missionsCollection)
                .find({})
                .toArray();

            resolve({
                status: true,
                result,
            });
        } catch (err) {
            console.error(`Error in getting missions: ${err.message}`);
            reject(err);
        }
    });
};

// --- UPDATED: Create mission and trigger Python Training ---
functions.createMission = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            const modelSchema = getMissionModel(missionsCollection);

            let missionObj = { 
                name: data.name, 
                createdBy: new ObjectId(user._id), 
                members: data.members.map(e => new ObjectId(e)), 
                owner: [new ObjectId(data.projectOwner)] 
            };

            const doc = new modelSchema(missionObj);
            await doc.validate();
            const payload = doc.toObject({ depopulate: true });

            // 1. Insert into MongoDB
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

                // 2. Save images to local storage
                const missionFiles = await insertMissiontFiles(user, data.missionFiles, missionIdStr);
                const missionLogo = await base64ToImage(data?.missionLogo.base64, data?.missionLogo.name, folderName);

                // 3. Update DB with paths
                const updateResonse = await missionsDB.collection(missionsCollection).updateOne(
                    { _id: result.insertedId }, 
                    { "$set": { missionFiles: missionFiles, missionLogo: missionLogo } }
                );

                // 4. Call Python Server to start processing
                axios.post("http://localhost:5000/api/createmission", { missisonfolderName: folderName })
                    .then((response) => {
                        console.log("Flask: Folder verified, starting training...");
                        return axios.post("http://localhost:5000/api/start-training", { mission_folder: folderName });
                    })
                    .then((trainResponse) => {
                        console.log("Flask: Training started", trainResponse.data);
                    })
                    .catch((error) => {
                        console.error("Flask Error:", error.message);
                    });

                // Resolve immediately so the UI updates while training happens in background
                resolve({ status: true, result: updateResonse });
            }
        } catch (err) {
            console.log("Error in createMission:", err.message);
            reject(err);
        }
    });
};

async function insertMissiontFiles(user, attachments, folderId) {
    const folderName = `mission_${folderId}`;
    for (let i in attachments) {
        let filePath = await base64ToImage(attachments[i]?.base64, attachments[i]?.name, folderName);
        attachments[i] = { 
            fileName: attachments[i]?.name, 
            filePath, 
            uploadedAt: new Date(), 
            userID: new ObjectId(user._id) 
        };
    }
    return attachments;
}

export default functions;

*/
//////////////////////////////////////////////////////////////////////todayupadtedsriramannavami
/*
import { ObjectId } from "mongodb";
import { getMissionModel } from "../../../schema/missionSchema.js";
import axios from "axios";

const functions = {};

// --- List missions ---
functions.missionslist = (user) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            const result = await missionsDB.collection(missionsCollection)
                .find({})
                .toArray();

            resolve({
                status: true,
                result,
            });
        } catch (err) {
            console.error(`Error in getting missions: ${err.message}`);
            reject(err);
        }
    });
};

// --- Updated: Update AI results from Python Callback ---
functions.updateAiResults = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            const { missionId, aiResults, stats, collectionName } = data;
            
            await missionsDB.collection(collectionName).updateOne(
                { _id: new ObjectId(missionId) },
                { 
                    $set: { 
                        aiResults: aiResults, 
                        processingStats: stats, 
                        status: "completed" 
                    } 
                }
            );
            console.log(`✅ DB Updated with YOLO results for mission: ${missionId}`);
            resolve({ status: true });
        } catch (err) {
            console.error("Error updating AI results:", err.message);
            reject(err);
        }
    });
};

// --- Create mission and trigger Python Training + YOLO ---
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
                status: "processing" // Set initial status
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
                const missionLogo = await base64ToImage(data?.missionLogo.base64, data?.missionLogo.name, folderName);

                await missionsDB.collection(missionsCollection).updateOne(
                    { _id: result.insertedId }, 
                    { "$set": { missionFiles: missionFiles, missionLogo: missionLogo } }
                );

                // Trigger Python with the collection name so it knows where to send results back
                axios.post("http://localhost:5000/api/createmission", { missisonfolderName: folderName })
                    .then(() => {
                        return axios.post("http://localhost:5000/api/start-training", { 
                            mission_folder: folderName,
                            collection_name: missionsCollection // Pass collection context
                        });
                    })
                    .catch((error) => console.error("Flask Error:", error.message));

                resolve({ status: true, result: { insertedId: result.insertedId } });
            }
        } catch (err) {
            console.log("Error in createMission:", err.message);
            reject(err);
        }
    });
};

async function insertMissiontFiles(user, attachments, folderId) {
    const folderName = `mission_${folderId}`;
    for (let i in attachments) {
        let filePath = await base64ToImage(attachments[i]?.base64, attachments[i]?.name, folderName);
        attachments[i] = { 
            fileName: attachments[i]?.name, 
            filePath, 
            uploadedAt: new Date(), 
            userID: new ObjectId(user._id) 
        };
    }
    return attachments;
}

export default functions;


import { ObjectId } from "mongodb";
import { getMissionModel } from "../../../schema/missionSchema.js";
import axios from "axios";

const functions = {};

// --- FIX: Get Mission Details (Add this for your Dashboard) ---
functions.getMissionDetails = (projectID, user) => {
    return new Promise(async (resolve, reject) => {
        try {
            // Using your existing DB connection logic
            // Since you don't have the user's specific collection name here, 
            // ensure missionsDB is globally accessible as in your other functions
            let missionsCollection = "missions"; // Use your default or pass from controller

            const result = await missionsDB.collection(missionsCollection)
                .findOne({ _id: new ObjectId(projectID) });

            if (!result) {
                return resolve({ status: false, message: "Mission not found" });
            }

            resolve({
                status: true,
                result: result,
            });
        } catch (err) {
            console.error(`Error in getting mission details: ${err.message}`);
            reject(err);
        }
    });
};

// --- List missions ---
functions.missionslist = (user) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            const result = await missionsDB.collection(missionsCollection)
                .find({})
                .toArray();

            resolve({
                status: true,
                result,
            });
        } catch (err) {
            console.error(`Error in getting missions: ${err.message}`);
            reject(err);
        }
    });
};

// --- Updated: Update AI results from Python Callback ---
functions.updateAiResults = (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            const { missionId, aiResults, stats, collectionName } = data;
            
            await missionsDB.collection(collectionName).updateOne(
                { _id: new ObjectId(missionId) },
                { 
                    $set: { 
                        aiResults: aiResults, 
                        processingStats: stats, 
                        status: "completed" 
                    } 
                }
            );
            console.log(`✅ DB Updated with YOLO results for mission: ${missionId}`);
            resolve({ status: true });
        } catch (err) {
            console.error("Error updating AI results:", err.message);
            reject(err);
        }
    });
};

// --- Create mission and trigger Python Training + YOLO ---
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
                status: "processing" 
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

                // Note: Ensure base64ToImage and insertMissiontFiles are defined in this scope
                const missionFiles = await insertMissiontFiles(user, data.missionFiles, missionIdStr);
                
                await missionsDB.collection(missionsCollection).updateOne(
                    { _id: result.insertedId }, 
                    { "$set": { missionFiles: missionFiles } }
                );

                axios.post("http://localhost:5000/api/start-training", { 
                    mission_folder: folderName,
                    collection_name: missionsCollection 
                }).catch((error) => console.error("Flask Error:", error.message));

                resolve({ status: true, result: { insertedId: result.insertedId } });
            }
        } catch (err) {
            console.log("Error in createMission:", err.message);
            reject(err);
        }
    });
};

export default functions;

*/

/*
second code
import { ObjectId } from "mongodb";
import { getMissionModel } from "../../../schema/missionSchema.js";
import axios from "axios";

const functions = {};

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
                owner: [new ObjectId(data.projectOwner)]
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
            detections: [] // 🔥 ADD EMPTY INIT
        };
    }
    return attachments;
}

// ================= POLLING =================
async function pollDetectionsAndUpdate(user, missionId) {
    const missionsCollection = user.collections.missions;

    let retries = 20;

    const interval = setInterval(async () => {
        try {
            console.log("⏳ Checking YOLO results...");

            const res = await axios.get(
                `http://localhost:5000/api/get-detections/${missionId}`
            );

            if (res.data.status) {
                clearInterval(interval);

                const detections = res.data.data;

                const mission = await missionsDB
                    .collection(missionsCollection)
                    .findOne({ _id: new ObjectId(missionId) });

                const updatedFiles = mission.missionFiles.map(file => {
                    const fullPath =
                        "/home/verababu/Downloads/hydroavia/Backend/public" +
                        file.filePath;

                    const fileDetections = detections
                        .filter(d => d.image_path === fullPath)
                        .map(d => ({
                            class: d.class,
                            confidence: d.confidence,
                            bbox: d.bbox
                        }));

                    return {
                        ...file,
                        detections: fileDetections
                    };
                });

                await missionsDB.collection(missionsCollection).updateOne(
                    { _id: new ObjectId(missionId) },
                    { $set: { missionFiles: updatedFiles } }
                );

                console.log("✅ MongoDB updated with detections");
            }

            retries--;
            if (retries <= 0) {
                clearInterval(interval);
                console.log("❌ YOLO timeout");
            }
        } catch (err) {
            console.log("Polling error:", err.message);
        }
    }, 5000);
}

export default functions;

*/

//good 

// import { ObjectId } from "mongodb";
// import { getMissionModel } from "../../../schema/missionSchema.js";
// import axios from "axios";

// const functions = {};

// // ================= LIST =================
// functions.missionslist = (user) => {
//     return new Promise(async (resolve, reject) => {
//         try {
//             let missionsCollection = user.collections.missions;
//             const result = await missionsDB
//                 .collection(missionsCollection)
//                 .find({})
//                 .toArray();
//             resolve({ status: true, result });
//         } catch (err) {
//             console.error(`Error in getting missions: ${err.message}`);
//             reject(err);
//         }
//     });
// };

// // ================= CREATE =================
// functions.createMission = (user, data) => {
//     return new Promise(async (resolve, reject) => {
//         try {
//             let missionsCollection = user.collections.missions;
//             const modelSchema = getMissionModel(missionsCollection);
            
//             let missionObj = {
//                 name: data.name,
//                 createdBy: new ObjectId(user._id),
//                 members: data.members.map(e => new ObjectId(e)),
//                 owner: [new ObjectId(data.projectOwner)],
//                 AIDetectedMilestones: {} // Initialize empty
//             };

//             const doc = new modelSchema(missionObj);
//             await doc.validate();
//             const payload = doc.toObject({ depopulate: true });

//             const result = await missionsDB.collection(missionsCollection).insertOne({
//                 ...payload,
//                 updatedBy: "",
//                 createdAt: new Date(),
//                 updatedAt: new Date(),
//                 companyID: new ObjectId(user.companyID),
//             });

//             if (result?.insertedId) {
//                 const missionIdStr = result.insertedId.toString();
//                 const folderName = `mission_${missionIdStr}`;
                
//                 const missionFiles = await insertMissiontFiles(user, data.missionFiles, missionIdStr);
//                 const missionLogo = await base64ToImage(
//                     data?.missionLogo.base64,
//                     data?.missionLogo.name,
//                     folderName
//                 );

//                 await missionsDB.collection(missionsCollection).updateOne(
//                     { _id: result.insertedId },
//                     { "$set": { missionFiles, missionLogo } }
//                 );

//                 // 🔥 START PYTHON PIPELINE
//                 await axios.post("http://localhost:5000/api/createmission", {
//                     missisonfolderName: folderName
//                 });
//                 await axios.post("http://localhost:5000/api/start-training", {
//                     mission_folder: folderName
//                 });

//                 console.log("🚀 Training + YOLO started");

//                 // 🔥 POLLING FOR YOLO RESULTS
//                 pollDetectionsAndUpdate(user, missionIdStr);

//                 resolve({ status: true });
//             }
//         } catch (err) {
//             console.log("Error in createMission:", err.message);
//             reject(err);
//         }
//     });
// };

// // ================= FILE SAVE =================
// async function insertMissiontFiles(user, attachments, folderId) {
//     const folderName = `mission_${folderId}`;
//     for (let i in attachments) {
//         let filePath = await base64ToImage(
//             attachments[i]?.base64,
//             attachments[i]?.name,
//             folderName
//         );
//         attachments[i] = {
//             fileName: attachments[i]?.name,
//             filePath,
//             uploadedAt: new Date(),
//             userID: new ObjectId(user._id),
//             detections: [] 
//         };
//     }
//     return attachments;
// }

// // ================= POLLING =================
// async function pollDetectionsAndUpdate(user, missionId) {
//     const missionsCollection = user.collections.missions;
//     let retries = 30; // Increased retries for training time
    
//     const interval = setInterval(async () => {
//         try {
//             console.log("⏳ Checking YOLO results...");
//             const res = await axios.get(
//                 `http://localhost:5000/api/get-detections/${missionId}`
//             );

//             if (res.data.status) {
//                 clearInterval(interval);
                
//                 // Note: The structure is now { detections: [], AIDetectedMilestones: {} }
//                 const { detections, AIDetectedMilestones } = res.data.data;
                
//                 const mission = await missionsDB
//                     .collection(missionsCollection)
//                     .findOne({ _id: new ObjectId(missionId) });

//                 const updatedFiles = mission.missionFiles.map(file => {
//                     const fullPath = "/home/verababu/Downloads/hydroavia/Backend/public" + file.filePath;
                    
//                     const fileDetections = detections
//                         .filter(d => d.image_path === fullPath)
//                         .map(d => ({
//                             class: d.class,
//                             confidence: d.confidence,
//                             bbox: d.bbox
//                         }));

//                     return {
//                         ...file,
//                         detections: fileDetections
//                     };
//                 });

//                 // Update MongoDB with both file-level detections and the summary counts
//                 await missionsDB.collection(missionsCollection).updateOne(
//                     { _id: new ObjectId(missionId) },
//                     { 
//                         $set: { 
//                             missionFiles: updatedFiles,
//                             AIDetectedMilestones: AIDetectedMilestones // 🎯 SAVE COUNTS HERE
//                         } 
//                     }
//                 );

//                 console.log("✅ MongoDB updated with detections and milestones");
//             }

//             retries--;
//             if (retries <= 0) {
//                 clearInterval(interval);
//                 console.log("❌ YOLO timeout");
//             }
//         } catch (err) {
//             console.log("Polling error:", err.message);
//         }
//     }, 10000); // Check every 10 seconds
// }

// export default functions;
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