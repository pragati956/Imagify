import mongoose from "mongoose";

const activitySchema = new mongoose.Schema({
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'project', required: true },
    user: { type: String, required: true },
    action: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
});

const activityModel = mongoose.models.activity || mongoose.model("activity", activitySchema);
export default activityModel;