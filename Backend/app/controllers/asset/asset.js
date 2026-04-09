const functions = {};

import assetService from "../../services/asset/assetservice.js";

functions.createAsset = async (req, res) => {
    try {
        let result = await assetService.createAsset(req.user, req.body)
        res.send(result);
    } catch (err) {
        logger.error("EHC - QJ330P | " + err.stack);
        res.send({
            success: false,
            message: "Please try again later",
        });
    }
};


functions.getassetlist = async (req, res) => {
    try {
        let result = await assetService.getassetlist(req.user, req.body)
        res.send(result);
    } catch (err) {
        logger.error("EHC - QJ330P | " + err.stack);
        res.send({
            success: false,
            message: "Please try again later",
        });
    }
};

export default functions;