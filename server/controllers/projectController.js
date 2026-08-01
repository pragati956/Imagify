import mongoose from "mongoose";
import projectModel from "../models/projectModel.js";
import assetModel from "../models/assetModel.js";
import promptHistoryModel from "../models/promptHistoryModel.js";
import activityModel from "../models/activityModel.js";
import userModel from "../models/userModel.js";
import notificationModel from "../models/notificationModel.js";
import messageModel from "../models/messageModel.js";

// Fetch chat history for a project
export const getProjectMessages = async (req, res) => {
    try {
        const { id } = req.params;
        // Verify access
        const project = await projectModel.findById(id);
        if (!project) return res.status(404).json({ success: false, message: "Project not found" });

        const isOwner = String(project.owner) === String(req.userId);
        const isCollaborator = project.collaborators.some(c => String(c.user) === String(req.userId));

        if (!isOwner && !isCollaborator) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        const messages = await messageModel.find({ projectId: id }).sort({ createdAt: 1 });
        res.status(200).json({ success: true, messages });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const createProject = async (req, res) => {
    try {
        const { title, description, category } = req.body;
        const userId = req.userId;
        const user = await userModel.findById(userId);

        const newProject = await projectModel.create({
            title: title.trim(),
            description: description ? description.trim() : "",
            category: category || "General",
            owner: userId,
            collaborators: []
        });

        await activityModel.create({
            projectId: newProject._id,
            user: user.name || "User",
            action: `Created project "${newProject.title}"`
        });

        res.status(201).json({ success: true, project: newProject });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getProjects = async (req, res) => {
    try {
        const userId = req.userId;
        const projects = await projectModel.find({
            $or: [ { owner: userId }, { "collaborators.user": userId } ]
        })
        .populate('owner', 'name email')
        .populate('collaborators.user', 'name email')
        .sort({ updatedAt: -1 });

        res.status(200).json({ success: true, projects });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getProjectDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const project = await projectModel.findById(id)
            .populate('owner', 'name email')
            .populate('collaborators.user', 'name email');

        if (!project) return res.status(404).json({ success: false, message: "Project not found" });

        const isOwner = String(project.owner._id) === String(userId);
        const isCollaborator = project.collaborators.some(c => String(c.user._id) === String(userId));

        if (!isOwner && !isCollaborator) {
            return res.status(403).json({ success: false, message: "Access denied." });
        }

        const [assets, prompts, activity] = await Promise.all([
            assetModel.find({ projectId: id }).sort({ createdAt: -1 }),
            promptHistoryModel.find({ projectId: id }).sort({ createdAt: -1 }),
            activityModel.find({ projectId: id }).sort({ timestamp: -1 }).limit(50)
        ]);

        res.status(200).json({ success: true, project, assets, prompts, activity });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
// DELETE /api/projects/:id
export const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId; // Fixed: using req.userId from userAuth middleware

        // 1. Project find karein (using projectModel)
        const project = await projectModel.findById(id);

        if (!project) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }

        // 2. Owner Verification (Sirf Owner hi delete kar sakta hai)
        if (String(project.owner) !== String(userId)) {
            return res.status(403).json({ 
                success: false, 
                message: "Unauthorized! Only the project owner can delete this project." 
            });
        }

        // 3. Clean up all related data in parallel (Assets, Prompts, Messages, Activities, Notifications)
        await Promise.all([
            projectModel.findByIdAndDelete(id),
            assetModel.deleteMany({ projectId: id }),
            promptHistoryModel.deleteMany({ projectId: id }),
            messageModel.deleteMany({ projectId: id }),
            activityModel.deleteMany({ projectId: id }),
            notificationModel.deleteMany({ project: id })
        ]);

        return res.status(200).json({ success: true, message: "Project and all related data deleted successfully" });

    } catch (error) {
        console.error("Delete Project Error:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 1. INVITE MEMBER (Creates Notification)
export const inviteProjectMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { email, role } = req.body;
        const currentUserId = req.userId;

        const project = await projectModel.findById(id);
        if (!project) return res.status(404).json({ success: false, message: "Project not found" });

        const isOwner = String(project.owner) === String(currentUserId);
        const isEditor = project.collaborators.some(c => String(c.user) === String(currentUserId) && c.role === 'Editor');
        
        if (!isOwner && !isEditor) {
            return res.status(403).json({ success: false, message: "Only Owners and Editors can invite members." });
        }

        const userToInvite = await userModel.findOne({ email: email.trim().toLowerCase() });
        if (!userToInvite) return res.status(404).json({ success: false, message: "User not found." });

        if (String(userToInvite._id) === String(project.owner) || project.collaborators.some(c => String(c.user) === String(userToInvite._id))) {
            return res.status(400).json({ success: false, message: "User is already in the project." });
        }

        const existingInvite = await notificationModel.findOne({
            receiver: userToInvite._id, project: project._id, status: 'PENDING'
        });

        if (existingInvite) return res.status(400).json({ success: false, message: "Invite already sent." });

        const notification = await notificationModel.create({
            receiver: userToInvite._id,
            sender: currentUserId,
            project: project._id,
            role: role || 'Viewer'
        });

        const inviter = await userModel.findById(currentUserId);
        
        const io = req.app.get('io');
        if (io) {
            io.to(String(userToInvite._id)).emit("new_notification", {
                _id: notification._id,
                projectName: project.title,
                inviterName: inviter.name,
                role: role || 'Viewer'
            });
        }

        res.status(200).json({ success: true, message: "Join request sent successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 2. GET NOTIFICATIONS
export const getNotifications = async (req, res) => {
    try {
        const notifications = await notificationModel.find({ receiver: req.userId, status: 'PENDING' })
            .populate('sender', 'name')
            .populate('project', 'title')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, notifications });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. RESPOND TO INVITE
export const respondToInvite = async (req, res) => {
    try {
        const { notificationId, response } = req.body; 
        const notification = await notificationModel.findById(notificationId).populate('project');

        if (!notification || String(notification.receiver) !== String(req.userId)) {
            return res.status(404).json({ success: false, message: "Notification not found" });
        }

        // PREVENT DOUBLE CLICKS:
        if (notification.status !== 'PENDING') {
            return res.status(400).json({ success: false, message: "Already responded to this invite" });
        }

        notification.status = response;
        await notification.save();

        if (response === 'ACCEPTED') {
            const project = await projectModel.findById(notification.project._id);
            
            // PREVENT DUPLICATES: Check if user is already in the array
            const alreadyMember = project.collaborators.some(c => String(c.user) === String(req.userId));
            
            if (!alreadyMember) {
                project.collaborators.push({ user: req.userId, role: notification.role });
                await project.save();
                
                const user = await userModel.findById(req.userId);
                await activityModel.create({
                    projectId: notification.project._id,
                    user: user.name,
                    action: `Joined the project as ${notification.role}`
                });
            }
        }

        res.status(200).json({ success: true, message: `Invite ${response.toLowerCase()}` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 4. UPDATE ROLE (Owner Only)
export const updateMemberRole = async (req, res) => {
    try {
        const { id, memberId } = req.params;
        const { role } = req.body;
        
        const project = await projectModel.findById(id);
        if (String(project.owner) !== String(req.userId)) return res.status(403).json({ success: false, message: "Only Owner can change roles" });

        await projectModel.updateOne(
            { _id: id, "collaborators.user": memberId },
            { $set: { "collaborators.$.role": role } }
        );

        res.status(200).json({ success: true, message: "Role updated" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 5. REMOVE MEMBER (Owner Only)
export const removeMember = async (req, res) => {
    try {
        const { id, memberId } = req.params;
        const project = await projectModel.findById(id);
        
        if (String(project.owner) !== String(req.userId)) return res.status(403).json({ success: false, message: "Only Owner can remove members" });

        await projectModel.findByIdAndUpdate(id, {
            $pull: { collaborators: { user: memberId } }
        });

        res.status(200).json({ success: true, message: "Member removed" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 6. LEAVE PROJECT
export const leaveProject = async (req, res) => {
    try {
        const { id } = req.params;
        await projectModel.findByIdAndUpdate(id, {
            $pull: { collaborators: { user: req.userId } }
        });

        res.status(200).json({ success: true, message: "You left the project" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};