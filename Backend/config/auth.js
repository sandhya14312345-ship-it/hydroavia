const functions = {};
import jwt from "jsonwebtoken";

const accessTokenSecret = "accesstoken12!";
const refreshTokenSecret = "refreshtoekn12!";

const catchError = (err, res) => {
    if (err instanceof TokenExpiredError) {
        return res
            .status(401)
            .send({ message: "Unauthorized! Access token expired!" });
    }
    return res.status(401).send({ message: "Unauthorized!" });
};

export async function requiresLogin(req, res, next) {


    try {
        let { token } = req.cookies;

        if (!token || token === undefined) {
            return res.location("/")
        }

        jwt.verify(token, accessTokenSecret, async (err, decoded) => {
            if (err) {
                console.log(DateTime.now().toFormat("yyyy-MM-dd HH:mm:ss,SSS") + " || loginmiddlewareerror", err);
                return catchError(err, res);
            }

            if (decoded) {

                console.log(decoded)

                let userDetails = decoded
                if (userDetails) {

                    req.user = decoded;

                } else {
                    return res.status(401).send({
                        message: "Unauthorized!",
                        err: "userDetails not found in cache",
                    });
                }

                const refreshToken = jwt.sign(
                    {
                        user: req.user,
                    },
                    refreshTokenSecret,
                    {
                        expiresIn: "10m",
                    }
                );
                res.cookie("refresh", refreshToken, {
                    httpOnly: process.env?.NODE_ENV == "local" ? false : true,
                    secure: process.env?.NODE_ENV == "local" ? false : true,
                    sameSite: "lax",
                });
            } else {
                return res.status(401).send({
                    message: "Unauthorized!",
                    err: "userDetails not found in token",
                });
            }

            next();

        });

    } catch (err) {
        res.send(err)
    }
}

export function verifyRefresh(token) {
    try {

        if (!token || token === undefined) {
            return false;
        }
        const decoded = jwt.verify(token, "refreshSecret");
        return decoded.user ? true : false;
    } catch (error) {

        logger.error("decodedUserrError" + error.stack);
        return false;
    }
}


export default functions;