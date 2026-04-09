/*
const functions = {};
import { ObjectId } from "mongodb";
import { getMissionModel } from "../../../schema/missionSchema.js";
import { sendMail } from "../../../utilities/sendMail.js";
import axios from "axios"
functions.missionslist = (user) => {
    return new Promise(async (resolve, reject) => {
        try {

            let missionsCollection = user.collections.missions;
            const result = await missionsDB.collection(missionsCollection)
                .find({})
                .toArray()

            resolve({
                status: true,
                result,
            });
        } catch (err) {
            logger.error(`Error in getting missions: ${err.message}`)
            reject(err)
        }
    })
}

functions.createMission = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let missionsCollection = user.collections.missions;
            const modelSchema = getMissionModel(missionsCollection);

            let missionObj = { name: data.name, createdBy: new ObjectId(user._id), members: data.members.map(e => new ObjectId(e)), owner: [new ObjectId(data.projectOwner)] }

            const doc = new modelSchema(missionObj);
            await doc.validate();
            const payload = doc.toObject({ depopulate: true });


            const result = await missionsDB.collection(missionsCollection).insertOne({
                ...payload, updatedBy: "", createdAt: new Date(), updatedAt: new Date(), companyID: new ObjectId(user.companyID),
            });


            if (result?.insertedId) {


                const missionFiles = await insertMissiontFiles(user, data.missionFiles, result?.insertedId)
                const missionLogo = await base64ToImage(data?.missionLogo.base64, data?.missionLogo.name, `mission_${result?.insertedId?.toString()}`)

                const updateResonse = await missionsDB.collection(missionsCollection).updateOne({ _id: result?.insertedId }, { "$set": { missionFiles: missionFiles, missionLogo: missionLogo } })
                // base64ToImage = (base64String, outputPath, folderPath)
                axios.post("http://localhost:5000/api/createmission", {missisonfolderName: `mission_${result?.insertedId?.toString()}`})
                    .then((response) => {
                        console.log("project created:", response.data);
                        reslove(response.data)
                    })
                    .catch((error) => {
                        console.error("Error creating user:", error.response?.data || error.message);
                        reject(error)
                    });


               // sendMail(data?.missionLogo.name, data.name, missionFiles.length, data.ownerName, data.membersList, new Date(), "./public"+missionLogo)

                resolve({ status: true, result: updateResonse })
            }

// /api/createmission

        } catch (err) {
            console.log(err.message)
            reject(err)
        }
    })
}

async function insertMissiontFiles(user, attachments, folderPath) {
    try {
        return new Promise(async (reslove, reject) => {
            for (let i in attachments) {
                let filePath = await base64ToImage(attachments[i]?.base64, attachments[i]?.name, `mission_${folderPath?.toString()}`)
                attachments[i] = { fileName: attachments[i]?.name, filePath, uploadedAt: new Date(), userID: new ObjectId(user._id), }
            }
            logger.info(JSON.stringify(attachments))
            reslove(attachments)
        })
    } catch (err) {
        reject(err)
        logger.error(`error in insertAttacmentFile ${err.message}`)
    }
}


export default functions;

*/


const functions = {};

import { ObjectId } from "mongodb";
import { getMissionModel } from "../../../schema/missionSchema.js";
import axios from "axios";

functions.createMission = (user, data) => {
  return new Promise(async (resolve, reject) => {
    try {

      let missionsCollection = user.collections.missions;
      const modelSchema = getMissionModel(missionsCollection);

      const missionObj = {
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

        const missionId = result.insertedId.toString();
        const missionFolder = `mission_${missionId}`;

        console.log("Creating mission folder:", missionFolder);

        // ✅ CORRECT KEY NAME
        await axios.post(
          "http://localhost:5000/api/createmission",
          {
            missionfolderName: missionFolder
          },
          {
            headers: {
              "Content-Type": "application/json"
            }
          }
        );

        console.log("Mission folder created in Python server");

        // start training
        const trainingResponse = await axios.post(
          "http://localhost:5000/api/start-training",
          {
            mission_folder: missionFolder
          },
          {
            headers: {
              "Content-Type": "application/json"
            }
          }
        );

        console.log("Training started:", trainingResponse.data);

        resolve({
          status: true,
          missionFolder,
          job: trainingResponse.data
        });

      }

    } catch (err) {
      console.error("Mission creation error:", err.message);
      reject(err);
    }
  });
};

export default functions;