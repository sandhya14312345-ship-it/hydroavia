/*
import express from "express"

import homeController from "../app/controllers/home.js"
import layerController from "../app/controllers/layers/layers.js"
import userController from "../app/controllers/login/user.js"
import settingsController from "../app/controllers/settings/settings.js"
import projectController from "../app/controllers/projects/projects.js"
import missionsController from "../app/controllers/missions/missions.js"
import timezoneController from "../utilities/timezone.js"
import taskController from "../app/controllers/task/task.js"
import assetController from "../app/controllers/asset/asset.js"


import { requiresLogin } from "./auth.js"

const router = express.Router()
router.post("/api/project", projectController.createProject);
router.get("/", homeController.home)
router.get("/getkeys", userController.getKeys);

router.get("/getUserToken", userController.getUserToken);
router.post("/login", userController.login)
router.post("/logout", requiresLogin, userController.logout)
router.get("/refresh", userController.refreshToken);


router.get("/theme/getheme", userController.getTheme)
router.post("/theme/updatetheme", requiresLogin, settingsController.updatecomapnythemes)

router.get("/user/getUserDetails", requiresLogin, userController.getUserDetails)
router.get("/user/userlist", requiresLogin, settingsController.getuserlist)
router.post("/user/createuser", requiresLogin, settingsController.createUser)
router.get("/user/usersdetails/:userID", requiresLogin, settingsController.userDetails)
router.post("/user/updateuserpersonaldetails", requiresLogin, settingsController.updateuserpersonaldetails)
router.post("/user/updateuserpassword", requiresLogin, settingsController.updateuserpassword)
router.post("/user/userResetPassword", requiresLogin, settingsController.userResetPassword);
router.post("/user/userdeactive", requiresLogin, settingsController.userdeactive);

router.get("/role/roleschema", requiresLogin, settingsController.roleSchema)
router.get("/role/rolelist", requiresLogin, settingsController.getrolelist)
router.post("/role/createrole", requiresLogin, settingsController.createRole)
router.post("/role/updaterole", requiresLogin, settingsController.updateRole)
router.get("/role/:roleID", requiresLogin, settingsController.getroledetails)

router.get("/company/companyschema", requiresLogin, settingsController.companySchema)
router.get("/company/comapnydetails/:companyID", requiresLogin, settingsController.comapnydetails)
router.get("/company/getcomapnyslist", requiresLogin, settingsController.getcomapnyslist)
router.post("/company/createcompany", requiresLogin, settingsController.createcompany)

router.post("/layers/createproject", requiresLogin, layerController.createNewProject)
router.get("/layers/getlayerslist", requiresLogin, layerController.getprojects)
router.get("/layers/layerdetails/:layerID", requiresLogin, layerController.getprojectdetails)
router.get("/layers/file/:fileID", requiresLogin, layerController.getprojectfile)

router.get("/timezone/getTimezoneList", userController.getTimezoneList)
router.get("/useroleslist", requiresLogin, settingsController.getUserRoleList)

router.get("/project/projectlist", requiresLogin, projectController.projectlist)
router.get("/missions/missionslist", requiresLogin, missionsController.missionslist)

router.post("/task/createTask", requiresLogin, taskController.createTask)
router.get("/task/tasklist", requiresLogin, taskController.tasklist)
router.post("/task/attachIssuseToTask", requiresLogin, taskController.attachIssuseToTask)
router.get("/task/taskdetails/:taskID", requiresLogin, taskController.taskdetails)

router.post("/missions/createmission", requiresLogin, missionsController.createMission)

router.post("/asset/createasset", requiresLogin, assetController.createAsset)
router.get("/asset/assetslist", requiresLogin, assetController.getassetlist)
//router.post("/missions/missionprocessstatus", missionsController.missionprocessstatus)

// Add this to routes.js
//router.get("/missions/details/:projectID", requiresLogin, missionsController.getMissionDetails);

export default router
*/

import express from "express"

import homeController from "../app/controllers/home.js"
import layerController from "../app/controllers/layers/layers.js"
import userController from "../app/controllers/login/user.js"
import settingsController from "../app/controllers/settings/settings.js"
import projectController from "../app/controllers/projects/projects.js"
import missionsController from "../app/controllers/missions/missions.js"
import timezoneController from "../utilities/timezone.js"
import taskController from "../app/controllers/task/task.js"
import assetController from "../app/controllers/asset/asset.js"

import { requiresLogin } from "./auth.js"

const router = express.Router()
router.post("/api/project", projectController.createProject);
router.get("/", homeController.home)
router.get("/getkeys", userController.getKeys);

router.get("/getUserToken", userController.getUserToken);
router.post("/login", userController.login)
router.post("/logout", requiresLogin, userController.logout)
router.get("/refresh", userController.refreshToken);

router.get("/theme/getheme", userController.getTheme)
router.post("/theme/updatetheme", requiresLogin, settingsController.updatecomapnythemes)

router.get("/user/getUserDetails", requiresLogin, userController.getUserDetails)
router.get("/user/userlist", requiresLogin, settingsController.getuserlist)
router.post("/user/createuser", requiresLogin, settingsController.createUser)
router.get("/user/usersdetails/:userID", requiresLogin, settingsController.userDetails)
router.post("/user/updateuserpersonaldetails", requiresLogin, settingsController.updateuserpersonaldetails)
router.post("/user/updateuserpassword", requiresLogin, settingsController.updateuserpassword)
router.post("/user/userResetPassword", requiresLogin, settingsController.userResetPassword);
router.post("/user/userdeactive", requiresLogin, settingsController.userdeactive);

router.get("/role/roleschema", requiresLogin, settingsController.roleSchema)
router.get("/role/rolelist", requiresLogin, settingsController.getrolelist)
router.post("/role/createrole", requiresLogin, settingsController.createRole)
router.post("/role/updaterole", requiresLogin, settingsController.updateRole)
router.get("/role/:roleID", requiresLogin, settingsController.getroledetails)

router.get("/company/companyschema", requiresLogin, settingsController.companySchema)
router.get("/company/comapnydetails/:companyID", requiresLogin, settingsController.comapnydetails)
router.get("/company/getcomapnyslist", requiresLogin, settingsController.getcomapnyslist)
router.post("/company/createcompany", requiresLogin, settingsController.createcompany)

router.post("/layers/createproject", requiresLogin, layerController.createNewProject)
router.get("/layers/getlayerslist", requiresLogin, layerController.getprojects)
router.get("/layers/layerdetails/:layerID", requiresLogin, layerController.getprojectdetails)
router.get("/layers/file/:fileID", requiresLogin, layerController.getprojectfile)

router.get("/timezone/getTimezoneList", userController.getTimezoneList)
router.get("/useroleslist", requiresLogin, settingsController.getUserRoleList)

router.get("/project/projectlist", requiresLogin, projectController.projectlist)
router.get("/missions/missionslist", requiresLogin, missionsController.missionslist)

router.post("/task/createTask", requiresLogin, taskController.createTask)
router.get("/task/tasklist", requiresLogin, taskController.tasklist)
router.post("/task/attachIssuseToTask", requiresLogin, taskController.attachIssuseToTask)
router.get("/task/taskdetails/:taskID", requiresLogin, taskController.taskdetails)

router.post("/missions/createmission", requiresLogin, missionsController.createMission)

// ─── NEW: Mission detail, cameras.json, and raw image serving ───────────────
// Returns full mission document (missionFiles with detections + AIDetectedMilestones)
router.get("/missions/details/:missionId", requiresLogin, missionsController.getMissionDetails)

// Returns parsed cameras.json from temp_outputs/<missionId>/cameras.json
router.get("/missions/cameras/:missionId", requiresLogin, missionsController.getMissionCameras)

// Streams the raw JPEG so Three.js TextureLoader can fetch it cross-origin-free
// e.g. GET /missions/image/69d656.../DSC05572.jpg
router.get("/missions/image/:missionId/:fileName", requiresLogin, missionsController.getMissionImage)
// ─────────────────────────────────────────────────────────────────────────────

router.post("/asset/createasset", requiresLogin, assetController.createAsset)
router.get("/asset/assetslist", requiresLogin, assetController.getassetlist)

export default router
