const functions = {};

import taskService from "../../services/task/task.js"

functions.createTask = async (req, res) => {
    try {
        let result = await taskService.createTask(req.user, req.body)
        res.send(result)
    } catch (err) {
        loggers.error(`Error in create task: ${err?.message}`)
        res.send({ status: false, err })
    }
}


functions.tasklist = async (req, res) => {
    try {
        let result = await taskService.tasklist(req.user, req.query)
        res.send(result)
    } catch (err) {
        loggers.error(`Error in tasklist : ${err?.message}`)
        res.send({ status: false, err })
    }
}

functions.taskdetails = async (req, res) => {
    try {
        let result = await taskService.taskdetails(req.user, req.params)
        res.send(result)
    } catch (err) {
        loggers.error(`Error in taskdetails: ${err?.message}`)
        res.send({ status: false, err })
    }
}

functions.attachIssuseToTask = async (req, res) => {
    try {
        let result = await taskService.attachIssuseToTask(req.user, req.body)
        res.send(result)
    } catch (err) {
        loggers.error(`Error in attachIssuseToTask: ${err?.message}`)
        res.send({ status: false, err })
    }
}

export default functions;