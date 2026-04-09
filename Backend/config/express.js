import express from "express"
import routes from "./routes.js"
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import cookieParser from "cookie-parser";
import morgan from "morgan";
import "../config/loggerConfig.js"
import "../utilities/utilities.js"

import "./dbconnections.js"


const app = express();
// app.use(cors());
app.use(cookieParser());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use((req, res, next) => {
  req.reqCalledTime = new Date();
  next();
});

app.use((req, res, next) => {
  // res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
  next();
});
app.get('/proxy', async (req, res) => {
  const response = await fetch(req.query.url, {
    headers: {
      'Accept': '*/*'
    }
  });

  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  response.body.pipe(res);
});

// app.use((req, res, next) => {
//   res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
//   res.setHeader("Access-Control-Allow-Origin", "*");
//   next();
// });


// // morganTest//
morgan.token("sid", function (req, res) {
  return req?.session && req?.session?.sessionID ? req.session.sessionID : "-";
}); // For adding sessionID in morgan token
morgan.token("user-id", function (req, res) {
  return req?.user && req?.user?._id ? req.user._id : "-";
}); // For adding sessionID in morgan token
morgan.token("x-amzn-trace-id", function (req, res) {
  return req.headers["x-amzn-trace-id"] || "-";
}); // For adding sessionID in morgan token
morgan.token("hostDomain", function (req, res) {
  return req.get("host") || "-";
}); // For adding hostDomain in morgan token
morgan.token("reqCalledTime", function (req, res) {
  return req?.reqCalledTime || "-";
}); // For adding reqCalledTime in morgan token
morgan.token("pageID", function (req, res) {
  return req.session?.pageVisitID || "-";
}); // For adding pageID in morgan token
// morgan.token("remote-addr", function (req, res) {
//   return req?.clientIp || req?.pipe;
// });


const morganLogFormat =
  ":date[iso] | remote-addr : :remote-addr | x-amzn-trace-id : :x-amzn-trace-id | sessionID : :sid | userID : :user-id | method : :method | url : :url | http-version : HTTP/:http-version | status : :status | content-length : :res[content-length] | response-time : :response-time ms | total-time : :total-time ms | referrer : :referrer | user-agent : :user-agent | origin : :hostDomain | reqCalledTime : :reqCalledTime | pageID : :pageID";

logger.stream = {
  write: function (message, encoding) {
    logger.info(message);
  },
};
app.use(
  morgan(morganLogFormat, {
    stream: logger.stream,
  })
);



app.use(express.json({ limit: "1000mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));

// app.use(express.json())
// app.use(express.urlencoded({ extended: true }));

app.use(express.static(__dirname))





const CHUNK_SIZE = 4 * 1024 * 1024;

import fs from "fs";

app.get("/api/splat/:file", (req, res) => {
  const fileName = req.params.file;

  const filePath =
    "/home/saidurga/Public/demo/Backend/config/splats/point_cloud.ply"




  res.setHeader("Content-Type", "application/octet-stream");
  //   res.setHeader("Content-Disposition", "inline");
  //   res.setHeader("Access-Control-Allow-Origin", "*");
  //   res.setHeader("Cache-Control", "no-store");
  res.sendFile(filePath);
  // fs.createReadStream(filePath).pipe(res);
});

app.use(express.static(path.join(__dirname, "../public")))

// app.get("/",(req,res)=>res.send('welcome'))

app.use("/v1/webapi/", routes)

// app.get("*", (req, res) =>{
//       if (
//       req.url.indexOf(".js") > -1 ||
//       req.url.indexOf(".css") > -1 ||
//       req.url.indexOf(".jsx") > -1
//     ) {
//       return res.sendFile(
//         path.join(__dirname, "../public/dist/assets/" + req.url.split("/assets")[1])
//       );
//     }
//   res.sendFile(path.join(__dirname, "../public/dist/index.html"))
// }
// );
export default app;