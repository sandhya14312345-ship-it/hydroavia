/*const functions = {};

import projectservice from "../../services/projects/projectservice.js"


functions.projectlist = async (req, res) => {
    try {
        let timezoneList = await projectservice.projectlist(req.user);
        res.send(timezoneList);
    } catch (err) {
        logger.error("EHC - QJ330P | " + err.stack);
        res.send({
            success: false,
            message: "Please try again later",
        });
    }
};


export default functions;

*/

const functions = {};

import projectservice from "../../services/projects/projectservice.js"

functions.projectlist = async (req, res) => {
    try {
        let timezoneList = await projectservice.projectlist(req.user);
        res.send(timezoneList);
    } catch (err) {
        logger.error("EHC - QJ330P | " + err.stack);
        res.send({
            success: false,
            message: "Please try again later",
        });
    }
};


// NEW API FOR GAUSSIAN SPLATTING
functions.createProject = async (req, res) => {
    try {

        const { missisonfolderName } = req.body;

        const result = await projectservice.runGaussianDocker(missisonfolderName);

        res.send(result);

    } catch (err) {

        logger.error("Gaussian API Error | " + err.stack);

        res.send({
            success: false,
            message: err.message
        });

    }
};

export default functions;
