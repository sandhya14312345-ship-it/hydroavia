const functions = {};
import userService from "../../services/login/loginservice.js";
import timezoneService from "../../../utilities/timezone.js"
import { uuid } from "uuidv4";
import crypto from "crypto";
import { DateTime } from "luxon";
import jwt from "jsonwebtoken";

import CryptoJS from "crypto-js";
import { verifyRefresh } from "../../../config/auth.js";

const accessTokenSecret = "accesstoken12!";
const refreshTokenSecret = "refreshtoekn12!";

functions.login = async (req, res) => {
    try {
        logger.info(req.headers.origin)

        let domain = "https://www.hydroavia.com/";
        //req.headers.origin?.includes('localhost') ? "https://www.hydroavia.com/" : req.headers.origin;

        let companyDoc = await companiesCollection.findOne({
            "productSettings.productDomain": new RegExp(domain, "ig"),
        })
        let usersCollection = companyDoc?.collections?.users
        logger.info(JSON.stringify(usersCollection))

        let decryptedData = CryptoJS.AES.decrypt(req.body.data, "Coartha");
        let data = JSON.parse(decryptedData.toString(CryptoJS.enc.Utf8));
        if (data?.email && data?.password) {
            let user = await adminDB.collection(usersCollection).findOne({ email: data.email });
            if (!user) {
                return res.status(404).send({ status: false, message: "user not found" })
            }
            if (user?.loginAttempts > 4) {
                return res.status(401).send({
                    status: false,
                    message:
                        "Your account has been locked due to multiple failed login attempts. Please contact your administrator to unlock your account.",
                });
            } else if (user?.deactivated) {
                return res.status(403).send({
                    status: false,
                    message:
                        "Your account has been deactivated. Please contact your administrator to reactivate your account.",
                });
            }

            let hashed_password = crypto.createHmac("sha1", user.salt).update(data.password).digest("hex");

            if (hashed_password != user.hashed_password) {
                await adminDB.collection(usersCollection).updateOne(
                    {
                        _id: user._id,
                    },
                    {
                        $inc: {
                            loginAttempts: 1,
                        },
                        $set: {
                            updatedAt: new Date(),
                        },
                    }
                );
                return res.send({ status: false, message: `Invalid Password. You have ${5 - user.loginAttempts} attempts left.`, });

            }

            let userObj = { _id: user._id, email: user.email, name: user.name, companyID: user.companyID, companyCode:companyDoc?.companyProfile?.companyCode, collections: { ...companyDoc?.collections } };

            const accessToken = jwt.sign(userObj, accessTokenSecret, { expiresIn: "1h" })
            const refreshToken = jwt.sign(userObj, refreshTokenSecret, { expiresIn: "1w" })

            res.cookie('token', accessToken, {
                httpOnly: true,     // not accessible via JS (security)
                secure: false,       // HTTPS only
                sameSite: 'lax', // CSRF protection
                maxAge: 60 * 60 * 1000
            });

            res.cookie('refresh', refreshToken, {
                httpOnly: true,     // not accessible via JS (security)
                secure: false,       // HTTPS only
                sameSite: 'lax', // CSRF protection
                maxAge: 60 * 60 * 1000
            });
            return res.send({ status: true, user })

        }

    } catch (err) {

        logger.error(`Error in login ${err.message}`)
        return res.status(500).send({ status: false, error: err.message })
    }
}

functions.logout = async (req, res) => {
    try {
        res.clearCookie("token");
        res.clearCookie("refresh");

        return res.status(200).json({
            status: true,
            message: "Logout Successful",
        });
    } catch (err) {
        logger.error(`Error in logout ${err.message}`)
        return res.status(500).json({
            status: false,
            message: "Logout failed",
            error: err.message,
        });
    }
};

functions.getUserToken = async (req, res) => {
    try {
        let reslut = {
            isLoggedIn: false,
            token: "",
            refresh: "",
        };



        let { token, refresh } = req.cookies;

        if (token && token !== undefined) {
            const isValid = jwt.verify(token, accessTokenSecret);
            if (isValid) {
                reslut.isLoggedIn = true;
                reslut.token = token;
                reslut.refresh = refresh;
            }
        }

        res.send(reslut);
    } catch (err) {
        logger.error(`Error in getUserToken ${err.message}`)
        res.status(200).send({
            status: false,
            error: err.message
        });
    }
};

functions.getKeys = async (req, res) => {
    try {
        const lng = req.query.lng;
        const ns = req.query.ns;

        logger.info(lng)

        if (!lng || !ns) {
            return res.status(400).send({ error: "Missing 'lng' or 'ns' query parameters." });
        }
        let result = await userService.getKeysFromDB(lng, ns);
        res.status(200).send(result);

    } catch (err) {
        logger.error(`Error in getKeys ${err.message}`)
        res.status(500).send({ error: err });
    }
}


functions.getUserDetails = async (req, res) => {
    try {
        let result = await userService.getUserDetails(req.user)
        res.status(200).send({ status: true, data: result })
    } catch (err) {
        logger.error(`Error in getUserDetails ${err.message}`)
        res.status(500).send({ status: false, error: err.message })
    }
}

functions.refreshToken = async (req, res) => {


    const refreshToken = req.cookies.refresh;
    logger.debug("refreshToken", refreshToken);
    logger.info(req.url)
    const isValid = verifyRefresh(refreshToken);
    if (!isValid) {
        res.clearCookie("token");
        res.clearCookie("refresh");

        return res.status(401).json({
            success: false,
            error: "Invalid token,try login again",
        });
    }

    const decoded = jwt.verify(refreshToken, refreshTokenSecret);


    const accessToken = jwt.sign(
        {
            user: decoded.user,
        },
        "accessSecret",
        {
            expiresIn: "1h",
        }
    );

    res.cookie("token", accessToken, {
        httpOnly: process.env?.NODE_ENV == "local" ? false : true,
        secure: process.env?.NODE_ENV == "local" ? false : true,
        sameSite: "lax",
    });

    return res.status(200).json({
        success: true,
        accessToken,
    });
};


functions.getTimezoneList = async (req, res) => {
    try {
        let timezoneList = await timezoneService.getTimezoneList(req.query);
        res.send(timezoneList);
    } catch (err) {
        logger.error("EHC - QJ330P | " + err.stack);
        res.send({
            success: false,
            message: "Please try again later",
        });
    }
};

functions.getTheme = async (req, res) => {
    try {
        let result = await userService.getTheme(req.user)
        res.status(200).send(result)
    } catch (err) {
        logger.error(`Error in getUserDetails ${err.message}`)
        res.status(500).send({ status: false, error: err.message })
    }
}

export default functions