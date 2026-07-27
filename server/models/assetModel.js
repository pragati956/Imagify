import mongoose from "mongoose";

const assetSchema = new mongoose.Schema({
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'project', required: true },
    imageUrl: { type: String, required: true },
    prompt: { type: String, required: true },
    style: { type: String },
    createdBy: { type: String, required: true }, // Storing userName
    version: { type: Number, default: 1 },
    createdAt: { type: Date, default: Date.now }
});

const assetModel = mongoose.models.asset || mongoose.model("asset", assetSchema);
export default assetModel;