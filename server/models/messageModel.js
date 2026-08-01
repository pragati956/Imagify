import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'project', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    userName: { type: String, required: true },
    text: { type: String, required: true, maxlength: 250 },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.message || mongoose.model("message", messageSchema);