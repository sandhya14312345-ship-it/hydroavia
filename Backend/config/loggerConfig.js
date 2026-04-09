import buildDevLogger from './devLogger.js';

import qaLogger from './qaLogger.js';
var logger;
if (process.env?.NODE_ENV == 'local' || process.env?.NODE_ENV == 'development') {
    logger = buildDevLogger();
}
else {
    logger = qaLogger;
}
global.logger = logger;