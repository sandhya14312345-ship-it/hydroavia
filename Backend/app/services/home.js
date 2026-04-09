const functions = {};

functions.home = () => {
    return new Promise((reslove, reject) => {
        try {
            reslove('welcome')
        } catch (err) {
            reject('server error')
        }
    })
}

export default functions