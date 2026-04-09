/*const functions = {};


functions.projectlist = (user, query) => {
     return new Promise(async (resolve, reject) => {
        try {
            let projectsCollection = user.collections.projects;
            const result = await projectsDB.collection(projectsCollection)
                .find({})
                .toArray()

            resolve({
                status: true,
                result,

            });
        } catch (err) {
            console.log(err.message)
            reject(err)

        }
    })
}


export default functions;

*/

const functions = {};

import { exec } from "child_process";

functions.projectlist = (user, query) => {
     return new Promise(async (resolve, reject) => {
        try {

            let projectsCollection = user.collections.projects;

            const result = await projectsDB.collection(projectsCollection)
                .find({})
                .toArray()

            resolve({
                status: true,
                result,
            });

        } catch (err) {
            console.log(err.message)
            reject(err)
        }
    })
}


// NEW FUNCTION FOR GAUSSIAN SPLATTING
functions.runGaussianDocker = (missionfolderName) => {

    return new Promise((resolve, reject) => {

        const missionPath =
        `/home/verababu/Downloads/hydroavia/Backend/public/missions/${missionfolderName}`;

        const command = `
        docker run --gpus all -it \
        -v ${missionPath}:/workspace/images/input \
        gsplat-image \
        bash -c "source /opt/conda/etc/profile.d/conda.sh && \
        conda activate gsplat && \
        python3 convert.py -s images/ && \
        python3 train.py -s images/"
        `;

        console.log("Running Command:", command);

        exec(command, (error, stdout, stderr) => {

            if (error) {
                console.error(stderr);
                return reject(stderr);
            }

            console.log(stdout);

            resolve({
                status: true,
                message: "Gaussian Splatting Started"
            });

        });

    });

}

export default functions;
