const functions = {};
import homeservice from "../services/home.js"

functions.home = async (req, res) => {

    try {
        let result = await homeservice.home(req)
        res.status(200).send(result)
    } catch (err) {
        res.status(500).send({ status: false, message: err.message })
    }

}

export default functions