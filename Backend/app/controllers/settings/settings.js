const functions = {};

import settingService from "../../services/settings/settingservice.js"

functions.getuserlist = async (req, res) => {
    try {
        let result = await settingService.getuserlist(req.user, req.query)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.createUser = async (req, res) => {
    try {
        let result = await settingService.createUser(req.user, req.body)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.getrolelist = async (req, res) => {
    try {
        let result = await settingService.getroleslist(req.user, req.query)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.createRole = async (req, res) => {
    try {
        let result = await settingService.createRole(req.user, req.body)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.updateRole = async (req, res) => {
    try {
        let result = await settingService.updateRole(req.user, req.body)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}
functions.getroledetails = async (req, res) => {
    try {
        let result = await settingService.getroledetails(req.user, req.params)
        res.send({ status: true, data: result })
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.roleSchema = async (req, res) => {
    try {
        let result = await settingService.roleSchema(req.user)
        res.send({ status: true, data: result })
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.companySchema = async (req, res) => {
    try {
        let result = await settingService.companySchema(req.user)
        res.send({ status: true, data: result })
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.comapnydetails = async (req, res) => {
    try {
        let result = await settingService.comapnydetails(req.user,req.params)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}


functions.getcomapnyslist = async (req, res) => {
    try {
        let result = await settingService.getcomapnyslist(req.user)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.getUserRoleList = async (req, res) => {
    try {
        let result = await settingService.getUserRoleList(req.user)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.userDetails = async (req, res) => {
    try {
        let result = await settingService.userDetails(req.user, req.params)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.updateuserpersonaldetails = async (req, res) => {
    try {
        let result = await settingService.updateuserpersonaldetails(req.user, req.body)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.updateuserpassword = async (req, res) => {
    try {
        let result = await settingService.updateuserpassword(req.user, req.body)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.send({ status: false, error: err.message })
    }
}

functions.userResetPassword = async (req, res) => {
    try {
        if (req?.body) {
            let resetpassword = await settingService.userResetPassword(
                req.user,
                req.body
            );
            res.send(resetpassword);
        } else {
            res.send({ status: false, message: "cuserID required" });
        }
    } catch (err) {
        logger.error("EHC - XWCQ08 | " + err.stack);
        res.send({ status: false, error: err });
    }
};



functions.updatecomapnythemes = async (req, res) => {
    try {

        let result = await settingService.updatecomapnythemes(
            req.user,
            req.body
        );
        res.send(result);

    } catch (err) {
        logger.error("EHC - XWCQ08 | " + err.stack);
        res.send({ status: false, error: err });
    }
};
functions.userdeactive = async (req, res) => {
    try {

        let deactiveuser = await settingService.userdeactive(req.user, req.body);
        res.send(deactiveuser);

    } catch (err) {
        logger.error("EHC - DBBCC0 | " + err.stack);
        res.send({ status: false, error: err });
    }
};

functions.createcompany = async (req, res) => {
    try {

        let result = await settingService.createcompany(req.user, req.body);
        res.send(result);

    } catch (err) {
        logger.error("EHC - DBBCC0 | " + err.stack);
        res.send({ status: false, error: err });
    }
};


export default functions