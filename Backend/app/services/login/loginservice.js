import { uuid } from "uuidv4";
import crypto from "crypto";
import { DateTime } from "luxon";
import CryptoJS from "crypto-js";
import { ObjectId } from "mongodb";
import { fileURLToPath } from 'url';
import fs from "fs";
import path from "path";

const functions = {}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


functions.getKeysFromDB = async (lng, ns) => {
    return new Promise(async (resolve, reject) => {
        try {
            console.log(lng, ns)
            let filePath = path.join(__dirname, "../../../translate.json")
            console.log(filePath)
            if (lng == "en") {
                lng = "en_us"
            }
            let language = lng?.replace("_", "-")
            logger.info(`user language ${language}`)
            let languageObj = {};

            fs.readFile(filePath, "utf-8", (err, data) => {
                if (err) {
                    reject(err)
                } else {
                    let parseData = JSON.parse(data)
                    for (let key in parseData) {
                        languageObj[key] = parseData[key][language]
                    }

                    resolve(languageObj)
                }
            })

        } catch (error) {
            logger.error(error.message)
            reject(error);
        }
    })
}

functions.getUserDetails = (user) => {
    return new Promise(async (resolve, reject) => {
        try {
            let usersCollection = user?.collections?.users
            let roelsCollection = user?.collections?.roles;
            const result = await adminDB.collection(usersCollection).findOne(
                { _id: new ObjectId(user._id) },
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
                        calendarSettings:1,
                        countryCode:1
                    },
                }
            );
            logger.info(`companyID: ${user.companyID}`)
            let companyDoc = await companiesCollection.findOne({ _id: new ObjectId(user.companyID) })
            let roleDocument = await  adminDB.collection(roelsCollection).findOne(
                { _id: new ObjectId(result.roleID) }, { projection: { accessibilitySettings: 1, homePage: 1 }, });
            result['companydefaultTimeZoneFullName'] = companyDoc?.companyProfile?.defaultTimeZoneFullName;
            result['companyCountry'] = companyDoc?.companyProfile?.country
            result['companyCountryCode'] = companyDoc?.companyProfile?.countryCode
            result['companyDefaultLanguageCode'] = companyDoc?.companyProfile?.defaultLanguageCode
            result['companydefaultDateFormat']=companyDoc?.companyProfile?.defaultDateFormat
            result['roleDetails'] = roleDocument;
            resolve(result);
        } catch (err) {
            logger.error(err.message)
            reject(err);
        }
    });
}

functions.getTheme = async (url) => {
    return new Promise(async (resolve, reject) => {
        try {
            logger.info(url)
            let domain = "https://www.hydroavia.com/";
            //req.headers.origin?.includes('localhost') ? "https://www.hydroavia.com/" : req.headers.origin;

            let companyDoc = await companiesCollection.findOne({
                "productSettings.productDomain": new RegExp(domain, "ig"),
            })
            resolve({ status: true, data: companyDoc })
        } catch (err) {

            logger.error(`Error in login ${err.message}`)
            reject({ status: false, error: err.message })
        }
    })
}



export default functions;