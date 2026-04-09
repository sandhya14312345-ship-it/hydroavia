import layerService from "../../services/layers/layerService.js"
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const functions = {};

functions.createNewProject = async (req, res) => {
    try {
        let result = await layerService.createNewProject(req.user, req.body)
        res.status(200).send(result)
    } catch (err) {
        logger.error(err.message)
        res.status(500).send(err)
    }
}

functions.getprojects = async (req, res) => {
    try {
        let result = await layerService.getprojects(req.user)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.status(500).send(err)
    }
}

functions.getprojectdetails = async (req, res) => {
    try {
        let result = await layerService.getprojectdetails(req.user, req.params)
        res.send(result)
    } catch (err) {
        logger.error(err.message)
        res.status(500).send(err)
    }
}

functions.getprojectfile = async (req, res) => {
    try {
        const fileName = req.params.fileID;

        const filePath = path.join(__dirname, "../../../plyfiles", fileName + ".ply");

        logger.debug(filePath)



        res.setHeader("Content-Type", "application/octet-stream");
        //   res.setHeader("Content-Disposition", "inline");
        //   res.setHeader("Access-Control-Allow-Origin", "*");
        //   res.setHeader("Cache-Control", "no-store");
        res.sendFile(filePath);
    } catch (err) {
          logger.error(err.message)
        res.status(500).send(err)
    }
}



export default functions;