const functions = {}

import fs from "fs";

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { ObjectId } from "mongodb";
import { getTaskModel } from "../../../schema/taskSchema.js";


functions.createTask = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            logger.info("fdfghjkl")
            let tasksCollection = user?.collections?.tasks
            console.log("dfghjkl;")
            const tasksSchema = getTaskModel(tasksCollection);

            let prevTask = await tasksDB.collection(tasksCollection).find({ companyID: new ObjectId(user.companyID) }).sort({ createdAt: -1 }).limit(1).toArray()
            let taskID = "";
            logger.info(prevTask)
            if (prevTask?.length > 0 && prevTask[0]?.taskID) {
                const [prefix, number] = prevTask[0].taskID.split("-");
                const nextNumber = String(parseInt(number, 10) + 1).padStart(4, "0");
                taskID = `${prefix}-${nextNumber}`;
            } else {
                taskID = `${user?.companyCode}-0001`;
            }


            let taskObj = { ...data, attachments: [], createdBy: new ObjectId(user._id), taskID: taskID, assignedID: new ObjectId(data.assignedBy), assignedTo: new ObjectId(data.assignedBy) }

            const doc = new tasksSchema(taskObj);
            await doc.validate();
            const payload = doc.toObject({ depopulate: true });
            let attachments = await insertAttacmentFile(user, data?.attachments)
            const result = await tasksDB.collection(tasksCollection)
                .insertOne({
                    ...payload, location: "", statusUpdatedBy: "", startedAt: "", endedAt: "", updatedBy: "",
                    assignedTo: data.assignedTo.map(e => new ObjectId(e)),
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    startDate: data?.startDate,
                    endDate: data?.endDate,
                    companyID: new ObjectId(user.companyID),
                    attachments: attachments

                });
            resolve({ status: true, result })

        } catch (err) {
            logger.error(`Error in : ${err.message}`)
            reject(err)
        }
    })
}

async function insertAttacmentFile(user, attachments) {
    try {
        return new Promise(async (reslove, reject) => {
            for (let i in attachments) {
                let filePath = await base64ToImage(attachments[i]?.base64, attachments[i]?.name)
                attachments[i] = { fileName: attachments[i]?.name, attachmentType: attachments[i]?.attachmentType, attachmentPath: filePath, userID: new ObjectId(user._id), attachmentAt: new Date(), description: attachments[i]?.description }
            }

            reslove(attachments)
        })
    } catch (err) {
        reslove(attachments)
        logger.error(`error in insertAttacmentFile ${err.message}`)
    }
}


function base64ToImage(base64String, outputPath) {
    return new Promise(async (resolve, reject) => {
        try {

            let extension = outputPath.split(".");
            extension[0] = extension[0].split(" ").join("_");
            extension[0] = extension[0].split("(").join("_");
            extension[0] = extension[0].split(")").join("_");
            let name = extension[0] + Math.floor(100000 + Math.random() * 900000) + "." + extension[1];

            const filePath = path.join(__dirname, "../../../public/attachments/" + name);

            logger.debug(filePath)

            const matches = base64String.match(/^data:(.+);base64,(.+)$/);

            const base64Data = matches ? matches[2] : base64String;

            const buffer = Buffer.from(base64Data, "base64");
            console.log('file generating')

            fs.writeFileSync(filePath, buffer);
            resolve(`/attachments/${name}`)
        } catch (err) {
             logger.error(`error in base64ToImage ${err.message}`)
            reject(err)

        }
    })
}


functions.tasklist = (user, query) => {
    return new Promise(async (resolve, reject) => {
        try {

            const skip = Number(query?.skip) || 0;
            const limit = Number(query?.limit) || 10;
            const { sortcol = "name", sorttype = "asc", search = "" } = query;

            let totalTaskquery = { companyID: new ObjectId(user.companyID) };
            let Taskquery = { companyID: new ObjectId(user.companyID) };

            if (query?.status != "All") {
                Taskquery['status'] = query?.status
            }

            let sort = { [sortcol]: sorttype };
            if (search) {
                let regex = new RegExp(regexSpecialCharEscape(search), "ig");

                let docKeys = ["mission", "project", "taskName", "taskID", "assignedID", "assignedBy", "location", "attachments", "description", "status",
                    "priority", "statusUpdatedBy", "startedAt", "endedAt", "workProgress", "totalHours", "spentHours",
                    "createdBy", "updatedBy", "assignedTo"
                ]
                Taskquery.$or = [];
                totalTaskquery.$or = [];
                docKeys.forEach(item => {
                    Taskquery.$or.push({ [item]: { $regex: regex } })
                    totalTaskquery.$or.push({ [item]: { $regex: regex } })
                })
            }


            let tasksCollection = user.collections.tasks;
            logger.info(JSON.stringify(Taskquery))

            const [result, totalTasks] = await Promise.all([
                await tasksDB.collection(tasksCollection)
                    .find(Taskquery)
                    .sort(sort)
                    .skip(skip)
                    .limit(limit)
                    .toArray(),
                await tasksDB.collection(tasksCollection).countDocuments(Taskquery)
            ]);

            resolve({
                status: true,
                result,
                totalTasks,
            });
        } catch (err) {
            console.log(err.message)
            reject(err)

        }
    })
}

functions.taskdetails = (user, params) => {
    return new Promise(async (resolve, reject) => {
        try {

            let tasksCollection = user.collections.tasks;

            const result = await tasksDB.collection(tasksCollection).findOne({ _id: new ObjectId(params.taskID) })

            resolve({
                status: true,
                result,
            });
        } catch (err) {
            console.log(err.message)
            reject(err)
        }
    })
}

functions.attachIssuseToTask = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {

            let tasksCollection = user.collections.tasks;

            let attachments = await insertAttacmentFile(user, data?.attachments)
            let result = await tasksDB.collection(tasksCollection).updateMany({ _id: { "$in": data.taskID.map(e => new ObjectId(e)) } },
                { $push: { "attachments": { $each: attachments } },"$set":{"updatedAt":new Date()} }
            )
            resolve({
                status: true,
                result,
            });
        } catch (err) {
            logger.error(`Error in attach issuse ${err.message}`)
            reject(err)
        }
    })
}


export default functions