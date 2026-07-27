import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    category: { type: String, default: "General" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    collaborators: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        role: { type: String, enum: ['Editor', 'Viewer'], default: 'Viewer' }
    }],
    coverImage: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const projectModel = mongoose.models.project || mongoose.model("project", projectSchema);
export default projectModel;