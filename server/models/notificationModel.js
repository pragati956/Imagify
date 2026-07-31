import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'project', required: true },
    type: { type: String, enum: ['PROJECT_INVITE'], default: 'PROJECT_INVITE' },
    role: { type: String, default: 'Viewer' },
    status: { type: String, enum: ['PENDING', 'ACCEPTED', 'DECLINED'], default: 'PENDING' },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.notification || mongoose.model("notification", notificationSchema);