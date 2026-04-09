import { MongoClient } from "mongodb";
import { DateTime } from "luxon"

const url = "mongodb://127.0.0.1:27017";
const client = new MongoClient(url);

async function connectDB() {
    try {
        await client.connect();
        global.adminDB = client.db("admin");
        global.projectsDB = client.db("projects");
        global.missionsDB = client.db("missions");
        global.tasksDB = client.db("tasks");
        global.assetDB = client.db("assets");

        global.companiesCollection = adminDB.collection('companies')

        global.projectsCollection = adminDB.collection('projects')

        console.log(DateTime.now().toFormat("yyyy-MM-dd HH:mm:ss,SSS") + " || DB connected");

    } catch (err) {
        console.error("MongoDB connection failed:", err);
    }
}

connectDB();
export default connectDB;
