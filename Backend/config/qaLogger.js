import { format, createLogger } from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
let dirString = path.dirname(fs.realpathSync(__filename));
const __dirname = path.resolve(dirString,);

// Ensure the Logs directory exists
const logDir = path.join(__dirname, "../../Logs");
if (!fs.existsSync(logDir)) {
    // eslint-disable-next-line no-console
    console.log(`Log directory ${logDir} does not exist. Creating...`);
    try {
        fs.mkdirSync(logDir, { recursive: true });
        // eslint-disable-next-line no-console
        console.log(`Log directory created: ${logDir}`);
        // eslint-disable-next-line no-restricted-syntax
    } catch (err) {
        // eslint-disable-next-line no-console
        console.error(`Failed to create log directory ${logDir}:`, err);
    }
} else {
    // eslint-disable-next-line no-console
    console.log(`Log directory ${logDir} already exists.`);
}

const logFormat = format.printf(({ level, message, timestamp }) => {
    let fileName = "Unknown";
    try {
        if (
            message &&
            typeof message == "string" &&
            message.split("\n").length > 1
        ) {
            let lines = message.split("\n");
            if (lines.length > 1) {
                fileName = lines[1].split(":")[0].split("/").pop();
            }
        }
        // eslint-disable-next-line no-restricted-syntax
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
    }

    return `${timestamp} | ${level.includes("error") ? "ERROR" : "INFO"
        }  | MR | ${fileName} | Unknown | 0 | ${message}`;
});

const sharedOptions = {
    datePattern: 'YYYY-MM-DD',
    handleExceptions: true,
    handleRejections: true,
    maxSize: "1g",
    zippedArchive: false,
    maxFiles: '14d',
    utc: true,
    createSymlink: true,
}

const infoFilter = format((info, opts) => {
    return info.level === 'info' ? info : false;
});

const infotransport = new DailyRotateFile({
    ...sharedOptions,
    filename: path.join(logDir, "mr_%DATE%_info.log"),
    symlinkName: "mr_info.log", // This is the file actively written during the day
    level: 'info',
    format: format.combine(
        infoFilter(),
        format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss,SSS' }),
        // format.json(),
        logFormat
    ),
});

const errortransport = new DailyRotateFile({
    ...sharedOptions,
    filename: path.join(logDir, "mr_%DATE%_error.log"),
    symlinkName: "mr_error.log", // This is the file actively written during the day
    level: 'error',
    format: format.combine(
        format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss,SSS' }),
        // format.json(),
        format.errors({ stack: true }),
        logFormat
    ),
});

const qaLogger = createLogger({
    level: 'info',
    // format: format.json(),
    transports: [
        infotransport,
        errortransport
    ],
    exitOnError: false, // Prevents Winston from exiting on transport errors
});

qaLogger.on("error", (err) => {
    // eslint-disable-next-line no-console
    console.log("Winston Logger Error:", err);
});

qaLogger.transports?.forEach(transport => {
    transport.on('error', transportError => {
        // eslint-disable-next-line no-console
        console.log(`Error in Winston transport: ${transport?.filename || transport?.constructor.name}`, transportError);
    });
});

export default qaLogger;
