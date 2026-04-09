import cluster from "cluster";
import http from "http";
import os from "os";
import app from "./config/express.js"
import { DateTime } from "luxon";

//npm ci to install the code in the same version it was developed
const numCPUs = os.cpus().length;
const port = 3103;

if (cluster.isPrimary) {

    for (let i = 0; i < numCPUs; i++) {
        cluster.fork();
    }

    cluster.on("exit", (worker, code, signal) => {
        console.log(
            `Worker ${worker.process.pid} died (${signal || code}). Restarting...`
        );
        cluster.fork();
    });

} else {
    console.log(DateTime.now().toFormat("yyyy-MM-dd HH:mm:ss,SSS") + " || Worker " + process.pid + " is listening");
    const server = http.createServer(app);
    // server.listen(port, () => {
    //     console.log(DateTime.now().toFormat("yyyy-MM-dd HH:mm:ss,SSS") + " || server is running on port: " + port);

    // });
    server.listen(port, "0.0.0.0", () => {
        console.log("Server running on port 3102");
    });

}

cluster.on("online", (worker) => console.log(DateTime.now().toFormat("yyyy-MM-dd HH:mm:ss,SSS") + " || Worker " + worker.process.pid + " is listening"));
