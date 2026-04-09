import { format, createLogger, transports } from 'winston';
import path from 'path';

const logFormat = format.printf(({ level, message, timestamp }) => {
    return `${timestamp} | ${level} | ${message}`
});

// console.log(DateTime.now().toFormat("yyyy-MM-dd HH:mm:ss,SSS") +" || PATH NORMALIZE : ",path.normalize(__dirname + "/../.."));
function buildDevLogger() {
    return createLogger({
        transports: [
            new transports.Console({
                level: 'debug',
                format: format.combine(format.colorize(),
                    format.timestamp(),
                    format.errors({ stack: true }),
                    logFormat)
            })
        ]
    })
}

export default buildDevLogger;