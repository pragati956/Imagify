import mongoose from "mongoose";

const promptHistorySchema = new mongoose.Schema({
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'project', required: true },
    prompt: { type: String, required: true },
    enhancedPrompt: { type: String },
    createdBy: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const promptHistoryModel = mongoose.models.promptHistory || mongoose.model("promptHistory", promptHistorySchema);
export default promptHistoryModel;