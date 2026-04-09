import fs from "fs";

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

global.regexSpecialCharEscape = (string) => {
    try {
        return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    } catch (err) {
        logger.error(err)
    }
}

global.base64ToImage = ( base64String, outputPath, folderPath,parentPath = "missions",) => {
    return new Promise(async (resolve, reject) => {
        try {

            let extension = outputPath.split(".");
            extension[0] = extension[0].split(" ").join("_");
            extension[0] = extension[0].split("(").join("_");
            extension[0] = extension[0].split(")").join("_");

            //let name = extension[0] + Math.floor(100000 + Math.random() * 900000) + "." + extension[1];
            let name = extension[0] +"." + extension[1];
            console.log(folderPath)
            // Folder path
            const folderFullPath = path.join(__dirname, `../public/${parentPath}/${folderPath}`);
            console.log("Folder Path:", folderFullPath);

            if (!fs.existsSync(folderFullPath)) {
                fs.mkdirSync(folderFullPath, { recursive: true });
                console.log("Folder created");
            } else {
                console.log("Folder already exists");
            }


            const matches = base64String.match(/^data:(.+);base64,(.+)$/);
            const base64Data = matches ? matches[2] : base64String;
            const buffer = Buffer.from(base64Data, "base64");
            const fullFilePath = path.join(folderFullPath, name);

            fs.writeFileSync(fullFilePath, buffer);

            resolve(`/${parentPath}/${folderPath}/${name}`);

        } catch (err) {
            console.log(`error ${err.message}`);
            reject(err);
        }
    });
};
