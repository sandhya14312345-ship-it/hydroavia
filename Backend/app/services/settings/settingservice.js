const functions = {}

import fs from "fs";
import { ObjectId } from "mongodb";
import { getUserModel } from "../../../schema/userSchema.js";
import companySchema from "../../../schema/companySchema.js";
import timezoneService from "../../../utilities/timezone.js";
import CryptoJS from "crypto-js";
import crypto from "crypto";
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

functions.getuserlist = (user, query) => {
    return new Promise(async (resolve, reject) => {
        try {
            logger.info(JSON.stringify(query))
            const skip = Number(query?.skip) || 0;
            const limit = Number(query?.limit) || 10;
            const { sortcol = "name", sorttype = "asc", search = "" } = query;

            let usersCollection = user?.collections?.users;

            if (user.companyID.toString() != query.companyID) {
                const companyDoc = await companiesCollection.findOne({ _id: new ObjectId(query.companyID) }, {
                    projection: {
                        collections: 1
                    }
                })
                usersCollection = companyDoc?.collections?.users;
            }

            const userquery = {
                companyID: new ObjectId(query.companyID),
            };

            let sort = { [sortcol]: sorttype };
            if (search) {
                let regex = new RegExp(regexSpecialCharEscape(search), "ig");

                userquery.$or = [
                    { name: { $regex: regex } },
                    { role: { $regex: regex } },
                    { email: { $regex: regex } },
                    { mobileno: { $regex: regex } },
                ];

                userquery.$or.push({ createdAt: { $regex: regex } });
                userquery.$or.push({ updatedAt: { $regex: regex } });

                if (search.toLowerCase() === "active") {
                    userquery.deactivated = false;
                }
                if (search.toLowerCase() === "inactive") {
                    userquery.deactivated = true;
                }
            }

            logger.info(JSON.stringify(userquery))
            const projection = {
                name: 1,
                email: 1,
                role: 1,
                mobileno: 1,
                profileImage: 1,
                userColor: 1,
                deactivated: 1
            };

            const [result, totalUsers] = await Promise.all([
                adminDB
                    .collection(usersCollection)
                    .find(userquery)
                    .project(projection)
                    .sort(sort)
                    .skip(skip)
                    .limit(limit)
                    .toArray(),

                adminDB
                    .collection(usersCollection)
                    .countDocuments(userquery),
            ]);

            resolve({
                status: true,
                result,
                totalUsers,
            });
        } catch (err) {
            reject(err);
        }
    });
};


functions.createUser = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let usersCollection = user?.collections?.users
            const userSchema = getUserModel(usersCollection);
            const userDoc = await adminDB.collection(usersCollection).findOne({ "$or": [{ "email": data?.email }, { userCode: data?.usercode }] })
            console.log(`user ${JSON.stringify(userDoc)}`)
            if (userDoc) {
                return resolve({ status: false, message: "user exist" })
            }

            let userSalt = getSalt();
            let password = data.email.trim().split("@");
            let splitedpassword = password[1].split(".");
            let savepassword =
                splitedpassword[0].charAt(0).toUpperCase() +
                splitedpassword[0].slice(1) +
                "12!";
            let hashed_password = hashPassword(savepassword, userSalt)
            let userobj = {
                name: data?.name,
                email: data.email,
                hashed_password,
                salt: userSalt,
                createdByID: new ObjectId(user._id),
                createdBy: "User",
                username: data?.name,
                companyID: new ObjectId(user.companyID),
                roleID: new ObjectId(user.roleID),
                role: data?.rolename,
                userCode: data?.usercode,
                mobileno: data?.mobileno,
                userColor: data?.userColor,
                country: data?.country,
                countryCode: data.countryCode,

            }
            if (data?.image64base && data?.imgname) {
                userobj.profileImage = await Userbase64ToImage(data?.image64base, data?.imgname)
            }
            const doc = new userSchema(userobj);

            await doc.validate();

            let timezone = await gettimezone(data.timezone);

            let timeZone = timezone.timezone;
            let timeZoneName = timezone.timezoneAbbr;
            let timeZoneFullName = data.timezone;

            const payload = doc.toObject({ depopulate: true });

            const result = await adminDB.collection(usersCollection)
                .insertOne({
                    ...payload,
                    lastLoginAt: "",
                    deactivatedAt: "",
                    lastActiveAt: "",
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    calendarSettings: { ...payload.calendarSettings, timeZone, timeZoneName, timeZoneFullName },
                    phone: {
                        DNDStatus: "",
                        circle: "",
                        operator: "",
                        phone: data?.phone,
                        internationalPhoneCode: data?.internationalPhoneCode
                    },
                    languageCode: data?.languageCode
                });
            resolve({ status: true, result })
        } catch (err) {
            reject(err);
        }
    });
};

function getSalt() {
    try {
        return Math.round(new Date().valueOf() * Math.random()) + "";
    } catch (err) {
        logger.error("EHC - CSA5NE | " + "salat error" + err.stack);
    }
}

function hashPassword(password, salt) {
    try {
        return crypto.createHmac("sha1", salt).update(password).digest("hex");
    } catch (err) {
        logger.error("EHC - 3AV49U | " + err.stack);
        return "";
    }
}
async function gettimezone(zone) {
    return new Promise(async (resolve, reject) => {
        try {
            const data = {
                timezoneAbbr: "",
                timezone: "",
                timezoneName: "",
            };
            let timezoneList = await timezoneService.getTimezoneList(data);
            let timeZone = timezoneList.find(
                (timezone) => timezone?.timezoneName == zone
            );
            resolve(timeZone);
        } catch (err) {
            logger.error("EHC - TZZQ5P | " + err.stack);
        }
    });
}


function Userbase64ToImage(base64String, outputPath) {
    return new Promise(async (resolve, reject) => {
        try {

            let extension = outputPath.split(".");
            extension[0] = extension[0].split(" ").join("_");
            extension[0] = extension[0].split("(").join("_");
            extension[0] = extension[0].split(")").join("_");
            let name = extension[0] + "." + extension[1];

            const filePath = path.join(__dirname, "../../../public/userImages/" + name);

            logger.debug(filePath)

            const matches = base64String.match(/^data:(.+);base64,(.+)$/);

            const base64Data = matches ? matches[2] : base64String;

            const buffer = Buffer.from(base64Data, "base64");
            console.log('file generating')

            fs.writeFileSync(filePath, buffer);
            resolve(`/userImages/${name}`)
        } catch (err) {
            console.log(err.message)
            reject(err)

        }
    })
}

functions.getroleslist = (user, query) => {
    return new Promise(async (resolve, reject) => {
        try {

            const skip = Number(query?.skip) || 0;
            const limit = Number(query?.limit) || 10;
            const { sortcol = "name", sorttype = "asc", search = "" } = query;

            let totalRolesQuery = { companyID: new ObjectId(query.companyID) };
            let rolequery = { companyID: new ObjectId(query.companyID) };

            let sort = { [sortcol]: sorttype };
            if (search) {
                let regex = new RegExp(regexSpecialCharEscape(search), "ig");
                rolequery.$or = [
                    { role: { $regex: regex } },
                    { createdAt: { $regex: regex } },
                    { updatedAt: { $regex: regex } }
                ];

            }

            console.log(totalRolesQuery)
            let roelsCollection = user?.collections?.roles;


            if (user.companyID.toString() != query.companyID) {
                const companyDoc = await companiesCollection.findOne({ _id: new ObjectId(query.companyID) }, {
                    projection: {
                        collections: 1
                    }
                })
                roelsCollection = companyDoc?.collections?.roles;
            }
            const [result, totalRoles] = await Promise.all([
                await adminDB.collection(roelsCollection)
                    .find(rolequery, {
                        projection: {
                            role: 1,
                            email: 1,
                            createdAt: 1,
                            updatedAt: 1,
                        },
                    })
                    .sort(sort)
                    .skip(skip)
                    .limit(limit)
                    .toArray(),
                await adminDB.collection(roelsCollection).countDocuments(totalRolesQuery)
            ]);

            resolve({
                status: true,
                result,
                totalRoles,
            });
        } catch (err) {
            console.log(err.message)
            reject(err)

        }
    })
}


functions.createRole = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {

            let schema = await functions.roleSchema()
            schema.accessibilitySettings = data.accessibilitySettings;
            schema.role = data?.rolename?.trim()
            schema["companyID"] = new ObjectId(user.companyID);
            schema["userID"] = new ObjectId(user._id);
            schema["createdAt"] = new Date();
            schema["updatedAt"] = new Date();

            let roelsCollection = user?.collections?.roles;

            let roleDocs = await adminDB.collection(roelsCollection).find({ role: schema.role, companyID: new ObjectId(schema.companyID) }).toArray();
            if (roleDocs?.length > 0) {
                resolve({ status: false, message: "role already exist" })
            } else {

                const result = await adminDB.collection(roelsCollection).insertOne(schema)
                resolve({ status: true, data: result })
            }
        } catch (err) {
            logger.error('erorr in rolecreation' + err.message)
            reject(err)
        }
    })
}

functions.updateRole = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {

            let schema = await functions.roleSchema()
            schema.accessibilitySettings = data.accessibilitySettings;
            schema.role = data?.rolename?.trim()
            schema["companyID"] = new ObjectId(user.companyID);
            schema["userID"] = new ObjectId(user._id);
            schema["updatedAt"] = new Date();

            let roelsCollection = user?.collections?.roles;
            const usersCollection = user?.collections?.users;

            let roleDocs = await adminDB.collection(roelsCollection).find({ role: schema.role, companyID: new ObjectId(schema.companyID), _id: { "$ne": new ObjectId(data.roleID) } }).toArray();
            if (roleDocs?.length > 0) {
                resolve({ status: false, message: "role already exist" })
            } else {

                const result = await adminDB.collection(roelsCollection).updateOne({ _id: new ObjectId(data.roleID) }, { $set: schema })
                await adminDB.collection(usersCollection).updateMany({ roleID: new ObjectId(data.roleID) }, { "$set": { "role": data?.rolename?.trim() } })
                resolve({ status: true, data: result })
            }
        } catch (err) {
            logger.error('erorr in rolecreation' + err.message)
            reject(err)
        }
    })
}

functions.getroledetails = (user, params) => {
    return new Promise(async (resolve, reject) => {
        try {
            let roelsCollection = user?.collections?.roles

            let roleDetails = await adminDB.collection(roelsCollection).findOne({ _id: new ObjectId(params.roleID) })
            resolve(roleDetails)
        } catch (err) {
            console.log(err.message)
            reject(err)
        }
    })
}

functions.roleSchema = () => {
    return new Promise(async (resolve, reject) => {
        try {

            let filePath = path.join(__dirname, "../../../schema/roleSchema.json")
            fs.readFile(filePath, "utf-8", (err, data) => {
                if (err) {
                    reject(err)
                } else {
                    resolve(JSON.parse(data))
                }
            })

        } catch (error) {
            logger.error(error.message)
            reject(error);
        }
    })
}

//companySchema

functions.companySchema = () => {
    return new Promise(async (resolve, reject) => {
        try {

            let filePath = path.join(__dirname, "../../../schema/companySchema.json")
            fs.readFile(filePath, "utf-8", (err, data) => {
                if (err) {
                    reject(err)
                } else {
                    resolve(JSON.parse(data))
                }
            })

        } catch (error) {
            logger.error(error.message)
            reject(error);
        }
    })
}


functions.getUserRoleList = (user, query) => {
    return new Promise(async (resolve, reject) => {
        try {

            let sort = { _id: 1 };
            const projection = {
                name: 1,
                email: 1,
                role: 1,
                mobileno: 1,
                profileImage: 1,
                userColor: 1,
                deactivated: 1
            };

            const query = {
                companyID: new ObjectId(user.companyID),
            };

            const usersCollection = user?.collections?.users;
            let roelsCollection = user?.collections?.roles;

            const [userList, rolesList] = await Promise.all([

                await adminDB
                    .collection(usersCollection)
                    .find(query)
                    .project(projection)
                    .sort(sort)
                    .toArray(),

                await adminDB.collection(roelsCollection)
                    .find(query, {
                        projection: {
                            role: 1,
                            email: 1,
                            createdAt: 1,
                            updatedAt: 1,
                        },
                    })
                    .sort(sort)
                    .toArray()
            ]);

            resolve({ status: true, userList, rolesList })

        } catch (err) {
            logger.error(`Error in user and roles list ${err?.message}`)
            reject(err)
        }
    })

}

functions.userDetails = (user, params) => {
    return new Promise(async (resolve, reject) => {
        try {
            let usersCollection = user?.collections?.users
            const result = await adminDB.collection(usersCollection).findOne(
                { _id: new ObjectId(params.userID) },
                {
                    projection: {
                        name: 1,
                        email: 1,
                        role: 1,
                        mobileno: 1,
                        companyID: 1,
                        roleID: 1,
                        profileImage: 1,
                        languageCode: 1,
                        userCode: 1,
                        userColor: 1,
                        countryCode: 1,
                        phone: 1,
                        deactivated: 1,
                        loginAttempts: 1
                    },
                }
            );

            resolve({ status: true, result: result });
        } catch (err) {
            logger.error(err.message)
            reject(err);
        }
    });
}

functions.updateuserpersonaldetails = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let usersCollection = user?.collections?.users


            let userobj = {
                name: data?.name?.trim(),
                userColor: data?.userColor,
                languageCode: data?.language,
                mobileno: data?.mobileno,
                countryCode: data?.origin,
                country: data?.originname
            }

            userobj['phone'] = {
                DNDStatus: "",
                circle: "",
                operator: "",
                phone: data?.MobileNumber,
                internationalPhoneCode: data?.internationalPhoneCode
            }


            if (data?.image64base && data?.imgname) {
                userobj.profileImage = await Userbase64ToImage(data?.image64base, data?.imgname)
            }
            const result = await adminDB.collection(usersCollection).updateOne(
                { _id: new ObjectId(data.userID) }, { "$set": userobj }

            );

            resolve({ status: true, result: result });
        } catch (err) {
            logger.error(`Error in  update personal details ${err.message}`)
            reject(err);
        }
    });
}

functions.updateuserpassword = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let usersCollection = user?.collections?.users
            let decryptedData = CryptoJS.AES.decrypt(data.body, "Coartha");
            let reqdata = JSON.parse(decryptedData.toString(CryptoJS.enc.Utf8));

            let currentPassword = reqdata.currentPassword;
            let newPassword = reqdata.newPassword;
            let query;
            let errMsg = "New Password cannot be in last 5 used passwords";

            query = { _id: new ObjectId(user._id) };

            let userpassword = await adminDB.collection(usersCollection).findOne(query, {
                projection: {
                    name: 1,
                    mobileno: 1,
                    username: 1,
                    email: 1,
                    role: 1,
                    hashed_password: 1,
                    salt: 1,
                    passTrack: 1,
                },
            });
            if (userpassword == null) {
                return resolve({ status: false, message: "Invalid user" });
            } else {
                let salt = userpassword.salt;
                let hash = hashPassworddata(currentPassword, salt);
                let newhashs = hashPassworddata(newPassword, salt);
                let flag = true;
                logger.debug("Hash: " + hash);
                logger.debug("User Password " + userpassword.hashed_password);

                let end = userpassword.passTrack.slice(0, 5);

                for (let i = 0; i < end.length; i++) {
                    if (end[i]?.password == newhashs) {
                        flag = false;
                        break;
                    }
                }

                if (userpassword?.hashed_password == hash) {
                    let newHash = hashPassworddata(newPassword, salt);
                    if (flag) {
                        let updateQuery = {
                            $set: {
                                hashed_password: newHash,
                                // "salt": newSalt,
                                updatedAt: new Date(),
                            },
                            $push: {
                                passTrack: {
                                    $each: [
                                        {
                                            password: newHash,
                                            salt: salt,
                                            createdAt: new Date(),
                                        },
                                    ],
                                    $position: 0,
                                },
                            },
                        };

                        let updateResult = await adminDB.collection(usersCollection).updateOne(
                            query,
                            updateQuery
                        );

                        resolve({ status: true, updateResult: updateResult });
                    } else {
                        reject({ status: false, message: errMsg });
                    }
                } else {
                    reject({
                        status: false,
                        message: "Invalid Old Password",
                    });
                }
            }
            resolve({
                status: true,
            });
        } catch (err) {
            logger.error("EHC - G2WT5O | " + err.stack);
            reject({ status: false, err: err });
        }
    });
};
function hashPassworddata(password, salt) {
    try {
        return crypto.createHmac("sha1", salt).update(password).digest("hex");
    } catch (err) {
        logger.error("EHC - 233A22 | " + err.stack);
        return "datanot found";
    }
}

functions.userResetPassword = async (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let password = data.email.trim().split("@");
            let splited_pass = password[1].split(".");
            let save_pass =
                splited_pass[0].charAt(0).toUpperCase() +
                splited_pass[0].slice(1) +
                "12!";
            let userSalt = getSalt();
            let hasedpass = hashPassword(save_pass, userSalt);
            let passTrackObj = {
                _id: new ObjectId(),
                pass: hasedpass,
                createdAt: new Date(),
            };
            let usersCollection = user?.collections?.users

            let updateResult = await adminDB.collection(usersCollection).updateOne(
                {
                    _id: new ObjectId(data.pageuserID),
                },
                {
                    $set: {
                        salt: userSalt,
                        hashed_password: hasedpass,
                        loginAttempts: 0,
                    },
                    $push: {
                        passTrack: {
                            $each: [passTrackObj],
                            $position: 0,
                        },
                    },
                })

            resolve({
                status: true,
                result: updateResult,
                message: `Password Reset Successfully!`,
            })
        } catch (err) {
            logger.error("EHC - 86GQY3 | " + err.stack);
            reject({ status: false, message: "Try Again Later!" });
        }
    });
};


functions.updatecomapnythemes = async (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {

            const updateObj = {};


            const companyDoc = await companiesCollection.findOne({ _id: new ObjectId(data.companyID) }, {
                projection: {
                    collections: 1
                }
            })

            if (data?.landingPageImageBase64) {
                updateObj["companyProfile.theme.landingPageImage"] = "/images" + await base64ToImage(data?.landingPageImageBase64, data?.landingPageImageName, companyDoc?.collections?.folderPath, "comapnyThemes")
            }
            if (data?.faviconBase64) {
                updateObj["companyProfile.theme.favicon"] = "/images" + await base64ToImage(data?.faviconBase64, data?.faviconName, companyDoc?.collections?.folderPath, "comapnyThemes")
            }
            if (data?.themeColor) {
                updateObj["companyProfile.theme.themeColor"] = data?.themeColor;
            }
            if (Object.keys(updateObj).length != 0) {
                let result = await companiesCollection.updateOne({ _id: new ObjectId(data.companyID) }, {
                    $set: updateObj
                })
                resolve({
                    status: true,
                    result,
                    message: `Company themes updated Successfully!`,
                })
            } else {
                resolve({
                    status: true,
                    message: `Company themes updated Successfully!`,
                })
            }


        } catch (err) {
            logger.error("EHC - 86GQY3 | " + err.stack);
            reject({ status: false, message: "Try Again Later!" });
        }
    });
};

functions.comapnydetails = async (url, params) => {
    return new Promise(async (resolve, reject) => {
        try {
            logger.info(JSON.stringify(params))

            let companyDoc = await companiesCollection.findOne({ _id: new ObjectId(params.companyID) })
            resolve({ status: true, data: companyDoc })
        } catch (err) {

            logger.error(`Error in login ${err.message}`)
            reject({ status: false, error: err.message })
        }
    })
}

functions.getcomapnyslist = async (url) => {
    return new Promise(async (resolve, reject) => {
        try {

            let result = await companiesCollection.find({}).toArray()
            resolve({ status: true, data: result })
        } catch (err) {

            logger.error(`Error in login ${err.message}`)
            reject({ status: false, error: err.message })
        }
    })
}


functions.userdeactive = async (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let usersCollection = user?.collections?.users
            let userBeforeUpdate = await adminDB.collection(usersCollection).findOne({
                _id: new ObjectId(data.pageuserID),
            });
            if (data?.activity == "status") {
                let active;
                if (data?.active) {
                    active = false;
                } else {
                    active = true;
                }

                await adminDB.collection(usersCollection).updateOne(
                    {
                        _id: new ObjectId(data.pageuserID),
                    },
                    {
                        $set: {
                            deactivated: active,
                            updatedAt: new Date(),
                            deactivatedAt: active ? new Date() : userBeforeUpdate?.updatedAt,
                        },

                    })

                resolve({
                    status: true,
                    message: "User Status Updated Successful",

                });


            } else {
                await adminDB.collection(usersCollection).updateOne(
                    {
                        _id: new ObjectId(data.pageuserID),
                    },
                    {
                        $set: {
                            loginAttempts: 0,
                        },
                    })

                resolve({
                    status: true,
                    message: "User Un-Blocked",
                });

            }
        } catch (err) {
            logger.error("EHC - Q2FXD8 | " + err?.stack);
            reject({ status: false, message: "Try Again Later!" });
        }
    });
};


function toCamelCase(str) {
    return str
        .toLowerCase()
        .split(/[\s_-]+/)
        .map((word, index) =>
            index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join("");
}

functions.createcompany = async (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {

            let companttimezone = await gettimezone(data.timezone);
            const collectionName = toCamelCase(data?.companyName)

            const collections = {
                users: `${collectionName}_users`,
                roles: `${collectionName}_roles`,
                projects: `${collectionName}_projects`,
                missions: `${collectionName}_missions`,
                tasks: `${collectionName}_tasks`,
                folderPath: `${collectionName}`
            }
            const payload = {
                productSettings: {
                    productDomain: data?.companyurl
                },
                collections: collections,
                companyProfile: {
                    companyName: data?.companyName,
                    companyCode: collectionName.slice(0, 3).toUpperCase(),
                    country: data?.companycountry,
                    countryCode: data?.compnaycountryCode,
                    internationalPhoneCode: "+" + data?.companyinternationalPhoneCode,
                    languages: [
                        {
                            language: "English",
                            languageCode: "en-us",
                            primary: true
                        }
                    ],
                    companyURL: data?.companyurl,
                    companyLogo: "",
                    companyMinifiedLogo: "",
                    noOfUsers: 1,
                    defaultTimeZone: companttimezone?.timezone,
                    defaultTimeZoneName: companttimezone?.timezoneAbbr,
                    defaultTimeZoneFullName: companttimezone?.timezoneName,
                    defaultTimeFormat: "12 hours",
                    defaultDateFormat: data?.companydateformat,
                    defaultLanguageCode: "en-us",
                    companyDomain: [],
                    companyLocations: [],
                    companyDescription: data?.companydescription,
                    companyType: data?.companyType,
                    theme: {
                        landingPageImage: "",
                        themeColor: "",
                        favicon: ""
                    }
                },
                accessibilitySettings: data?.accessibilitySettings,
                customData:{},
                "createdAt": new Date(),
                "updatedAt": new Date()
            }

            if (data?.landingPageImageBase64) {
                payload["companyProfile"]["theme"]["landingPageImage"] = "/images" + await base64ToImage(data?.landingPageImageBase64, data?.landingPageImageName, collections?.folderPath, "comapnyThemes")
            }
            if (data?.faviconBase64) {
                payload["companyProfile"]["theme"]["favicon"] = "/images" + await base64ToImage(data?.faviconBase64, data?.faviconName, collections?.folderPath, "comapnyThemes")
            }
            if (data?.themeColor) {
                payload["companyProfile"]["theme"]["themeColor"] = data?.themeColor;
            }

            if (data?.comapnyImageBase64) {
                payload["companyProfile"]["companyLogo"] = "/images" + await base64ToImage(data?.faviconBase64, data?.faviconName, collections?.folderPath, "comapnyThemes")
            }

            if (data?.comapnyLogoBase64) {
                payload["companyProfile"]["companyMinifiedLogo"] = "/images" + await base64ToImage(data?.faviconBase64, data?.faviconName, collections?.folderPath, "comapnyThemes")
            }

            await createCollections(collections)
            let result = await companiesCollection.insertOne(payload)
            let rolesres = await createcompanyroles(data, result.insertedId, user._id, collections.roles)

            createcompanyUser(user, data, result.insertedId, rolesres?.data?.insertedIds[0], collections.users)
            resolve({ status: true, message: "comapny created" })

        } catch (err) {
            logger.error("EHC - Q2FXD8 | " + err?.stack);
            reject({ status: false, message: "Try Again Later!" });
        }
    });
};

function createCollections(collections) {
    return new Promise(async (resolve, reject) => {
        try {

            const promises = [
                adminDB.createCollection(collections.users),
                adminDB.createCollection(collections.roles),
                projectsDB.createCollection(collections.projects),
                missionsDB.createCollection(collections.missions),
                tasksDB.createCollection(collections.tasks)
            ];

            const result = await Promise.all(promises);
            resolve(result)

        } catch (err) {
            logger.error("EHC - Q2FXD8 | " + err?.stack);
            reject({ status: false, message: "Try Again Later!" });
        }
    });
};

function createcompanyroles(data, companyID, userID, roelsCollection) {
    return new Promise(async (resolve, reject) => {
        try {
            const rolesList = [];
            const roleNames = ['Project Manager', 'Manager', 'worker']

            let schema = await functions.roleSchema()
            schema.accessibilitySettings = data.accessibilitySettings;

            schema["companyID"] = new ObjectId(companyID);
            schema["userID"] = new ObjectId(userID);
            schema["createdAt"] = new Date();
            schema["updatedAt"] = new Date();

            for (let role of roleNames) {
                rolesList.push({ ...schema, role })
            }

            const result = await adminDB.collection(roelsCollection).insertMany(rolesList)
            resolve({ status: true, data: result })

        } catch (err) {
            logger.error('erorr in rolecreation' + err.message)
            reject(err)
        }
    });
};


function createcompanyUser(user, data, companyID, roleID, collection) {
    return new Promise(async (resolve, reject) => {
        try {
            let usersCollection = collection
            const userSchema = getUserModel(usersCollection);

            let userSalt = getSalt();
            let password = data?.useremail.trim().split("@");
            let splitedpassword = password[1].split(".");
            let savepassword =
                splitedpassword[0].charAt(0).toUpperCase() +
                splitedpassword[0].slice(1) +
                "12!";
            let hashed_password = hashPassword(savepassword, userSalt)
            let userobj = {
                name: data?.username,
                email: data?.useremail,
                hashed_password,
                salt: userSalt,
                createdByID: new ObjectId(user._id),
                createdBy: "User",
                username: data?.username,
                companyID: new ObjectId(companyID),
                roleID: new ObjectId(roleID),
                role: data?.rolename,
                userCode: data?.usercode,
                mobileno: data?.usermobileno,
                userColor: data?.userColor,
                country: data?.usercountry,
                countryCode: data.usercountryCode,

            }
            if (data?.image64base && data?.imgname) {
                userobj.profileImage = await Userbase64ToImage(data?.image64base, data?.imgname)
            }
            const doc = new userSchema(userobj);

            await doc.validate();

            let timezone = await gettimezone(data.usertimezone);

            let timeZone = timezone.timezone;
            let timeZoneName = timezone.timezoneAbbr;
            let timeZoneFullName = data.timezone;

            const payload = doc.toObject({ depopulate: true });

            const result = await adminDB.collection(usersCollection)
                .insertOne({
                    ...payload,
                    lastLoginAt: "",
                    deactivatedAt: "",
                    lastActiveAt: "",
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    calendarSettings: { ...payload.calendarSettings, timeZone, timeZoneName, timeZoneFullName },
                    phone: {
                        DNDStatus: "",
                        circle: "",
                        operator: "",
                        phone: data?.phone,
                        internationalPhoneCode: data?.userinternationalPhoneCode
                    },
                    languageCode: data?.languageCode
                });
            resolve({ status: true, result })
        } catch (err) {
            reject(err);
        }
    });
};


export default functions