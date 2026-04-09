const functions = {};
import { ObjectId } from "mongodb";

import axios from "axios"


functions.createNewProject = (user, data) => {
    return new Promise((reslove, reject) => {
        try {
            
            axios.post("http://localhost:5000/api/project", data)
                .then((response) => {
                    console.log("project created:", response.data);
                    reslove(response.data)
                })
                .catch((error) => {
                    console.error("Error creating user:", error.response?.data || error.message);
                    reject(error)
                });

        } catch (err) {
            console.log(err)
            reject(err)
        }
    })
}


functions.getprojects = (user, data) => {
    // projectsCollection
    return new Promise(async (reslove, reject) => {
        try {
            let result = await projectsCollection.find({}).toArray()
            reslove({ status: true, data: result })

        } catch (err) {
            console.log(err)
            reject(err)
        }
    })
}

functions.getprojectdetails = (user, params) => {
    // projectsCollection
    return new Promise(async (reslove, reject) => {
        try {
            let result = await projectsCollection.findOne({ _id: new ObjectId(params.layerID) })
            reslove({ status: true, data: result })

        } catch (err) {
            console.log(err)
            reject(err)
        }
    })
}

// "http://localhost:3000/mine.jpeg"

// functions.getprojectfile = (req, res) => {
//     // projectsCollection
//     return new Promise(async (reslove, reject) => {
//         try {
//             let result = await projectsCollection.findOne({ _id: new ObjectId(params.layerID) })
//             reslove({ status: true, data: result })

//         } catch (err) {
//             console.log(err)
//             reject(err)
//         }
//     })
// }


export default functions;



// {

//     name:"",
//     updateAt:""
// }