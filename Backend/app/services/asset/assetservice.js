const functions = {};
import { ObjectId } from "mongodb";
import { getAssetModel } from "../../../schema/assetSchema.js";


functions.createAsset = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let assetsCollection = user.collections.assets;
            const modelSchema = getAssetModel(assetsCollection);
            let assetobj = { name: data.name, createdBy: new ObjectId(user._id), members: data.assetmember.map(e => new ObjectId(e)), owner: [new ObjectId(data.assetOwner)] }
            const doc = new modelSchema(assetobj);
            await doc.validate();
            const payload = doc.toObject({ depopulate: true });

            const result = await assetDB.collection(assetsCollection).insertOne({
                ...payload, updatedBy: "", createdAt: new Date(), updatedAt: new Date(), companyID: new ObjectId(user.companyID),
            });

            if (result?.insertedId) {

                const assetLogo = await base64ToImage(data?.assetLogo.base64, data?.assetLogo.name, `asset_${result?.insertedId?.toString()}`, "assets")

                const updateResonse = await assetDB.collection(assetsCollection).updateOne({ _id: result?.insertedId }, { "$set": { assetLogo: assetLogo } })

                resolve({ status: true, result: updateResonse })
            }

        } catch (err) {
            console.log(err.message)
            reject(err)
        }
    })
}

functions.getassetlist = (user, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let assetsCollection = user.collections.assets;
            const result = await assetDB.collection(assetsCollection).find({}).toArray()
            resolve({ status: true, result: result })

        } catch (err) {
            console.log(err.message)
            reject(err)
        }
    })
}


export default functions;