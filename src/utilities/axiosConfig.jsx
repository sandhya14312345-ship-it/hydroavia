import axios from "axios";
import { DateTime } from "luxon";
import { v4 as uuidv4 } from "uuid";

// get utc time in milliseconds


const pageOpenTime = DateTime.utc().toMillis();

axios.defaults.baseURL = "/v1/webapi";
axios.defaults.withCredentials = true;

// network timeout for all requests in milliseconds

const tabID = uuidv4();

// add page open time to all requests
axios.interceptors.request.use((config) => {
    config.headers["X-Page-Open-Time"] = pageOpenTime;
    config.headers["X-Tab-ID"] = tabID;
    config.headers["startTime"] = DateTime.now().toFormat("yyyy-MM-dd HH:mm:ss.SSS")
    return config;
});

if (window.location.hostname != "localhost") {
    // inspect all responses and check for 500 errors
    axios.interceptors.response.use(
        (response) => {
            return response;
        },
        (error) => {
            if (
                error.response?.status === 500 &&
                error.response.headers["x-error-type"] === "timing-discrepancy"
            ) {
                // show error message
                // console.log("timing discrepancy");
                window.location.reload(true);
            }

            try {
                if (
                    (error?.response?.status == 500 || error?.response?.status == 504) &&
                    error.response.headers["x-error-type"] != "timing-discrepancy"
                ) {
                    axios.post("/logError", {
                        error: `Got ${error.response.status} from server for ${error.response.config.url
                            } with ${error.response.config.method} method and ${error?.response?.config?.data || "{}"
                            } data userID:  startTime: ${error.response?.config?.headers?.startTime}  endTime: ${DateTime.now().toFormat("yyyy-MM-dd HH:mm:ss.SSS")}`,
                        // info: info,
                    });
                }
            } catch (e) {
                // console.log(e);
            }

            return Promise.reject(error);
        }
    );
}

export default axios;
