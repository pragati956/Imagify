import mongoose from "mongoose";

const imageSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    userName: { type: String, default: "Collaborator" }, // ➕ Added userName
    prompt: { type: String, required: true },
    image: { type: String, required: true },
    roomId: { type: String, default: null },
    createdAt: { type: Date, default: Date.now } // Note: Remove 'expires' property if you want images kept forever
});

const imageModel = mongoose.models.image || mongoose.model("image", imageSchema);

export default imageModel;