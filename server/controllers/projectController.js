import mongoose from "mongoose";
import projectModel from "../models/projectModel.js";
import assetModel from "../models/assetModel.js";
import promptHistoryModel from "../models/promptHistoryModel.js";
import activityModel from "../models/activityModel.js";
import userModel from "../models/userModel.js";

/**
 * @desc    Create a new project workspace
 * @route   POST /api/projects
 * @access  Private
 */
export const createProject = async (req, res) => {
    try {
        const { title, description, category } = req.body;
        const userId = req.userId;

        if (!title || !title.trim()) {
            return res.status(400).json({ success: false, message: "Project title is required" });
        }

        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const newProject = await projectModel.create({
            title: title.trim(),
            description: description ? description.trim() : "",
            category: category || "General",
            owner: userId,
            collaborators: []
        });

        const activity = await activityModel.create({
            projectId: newProject._id,
            user: user.name || "User",
            action: `Created project "${newProject.title}"`
        });

        res.status(201).json({ 
            success: true, 
            message: "Project created successfully", 
            project: newProject,
            activity 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * @desc    Get all projects owned by or shared with the authenticated user
 * @route   GET /api/projects
 * @access  Private
 */
export const getProjects = async (req, res) => {
    try {
        const userId = req.userId;

        const projects = await projectModel.find({
            $or: [
                { owner: userId },
                { "collaborators.user": userId }
            ]
        })
        .populate('owner', 'name email')
        .populate('collaborators.user', 'name email')
        .sort({ updatedAt: -1 });

        res.status(200).json({ success: true, count: projects.length, projects });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * @desc    Get full project details, assets, prompts, and activity log
 * @route   GET /api/projects/:id
 * @access  Private (Owner or Collaborator only)
 */
export const getProjectDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid project ID format" });
        }

        const project = await projectModel.findById(id)
            .populate('owner', 'name email')
            .populate('collaborators.user', 'name email');

        if (!project) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }

        // --- AUTHORIZATION CHECK ---
        const isOwner = String(project.owner._id || project.owner) === String(userId);
        const isCollaborator = project.collaborators.some(
            collab => String(collab.user._id || collab.user) === String(userId)
        );

        if (!isOwner && !isCollaborator) {
            return res.status(403).json({ 
                success: false, 
                message: "Access denied. You are not a member of this project workspace." 
            });
        }

        // Parallel fetch for workspace resources
        const [assets, prompts, activity] = await Promise.all([
            assetModel.find({ projectId: id }).sort({ createdAt: -1 }),
            promptHistoryModel.find({ projectId: id }).sort({ createdAt: -1 }),
            activityModel.find({ projectId: id }).sort({ timestamp: -1 }).limit(50)
        ]);

        res.status(200).json({
            success: true,
            project,
            assets,
            prompts,
            activity
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * @desc    Invite a member to a project workspace
 * @route   POST /api/projects/:id/members
 * @access  Private (Owner only)
 */
export const addProjectMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { email, role } = req.body;
        const currentUserId = req.userId;

        if (!email || !email.trim()) {
            return res.status(400).json({ success: false, message: "User email is required" });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid project ID format" });
        }

        const project = await projectModel.findById(id);
        if (!project) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }

        // Only the project owner can invite new members
        if (String(project.owner) !== String(currentUserId)) {
            return res.status(403).json({ success: false, message: "Only the project owner can invite members" });
        }

        const userToInvite = await userModel.findOne({ email: email.trim().toLowerCase() });
        if (!userToInvite) {
            return res.status(404).json({ success: false, message: "No registered user found with this email" });
        }

        if (String(userToInvite._id) === String(project.owner)) {
            return res.status(400).json({ success: false, message: "User is already the project owner" });
        }

        const alreadyMember = project.collaborators.some(
            collab => String(collab.user) === String(userToInvite._id)
        );

        if (alreadyMember) {
            return res.status(400).json({ success: false, message: "User is already a project collaborator" });
        }

        const assignedRole = ['Editor', 'Viewer'].includes(role) ? role : 'Editor';

        project.collaborators.push({
            user: userToInvite._id,
            role: assignedRole
        });
        project.updatedAt = Date.now();
        await project.save();

        const inviter = await userModel.findById(currentUserId);
        const newActivity = await activityModel.create({
            projectId: project._id,
            user: inviter ? inviter.name : "Owner",
            action: `Added ${userToInvite.name || userToInvite.email} as ${assignedRole}`
        });

        // Socket.IO Real-Time Notifications
        const io = req.app.get('io');
        if (io) {
            // Direct notification to invited user
            io.to(String(userToInvite._id)).emit("invited_to_project", {
                projectName: project.title,
                inviterName: inviter ? inviter.name : "Someone",
                projectId: project._id
            });

            // Broadcast activity update to active workspace room
            io.to(String(project._id)).emit("activity_updated", newActivity);
        }

        const updatedProject = await projectModel.findById(id)
            .populate('owner', 'name email')
            .populate('collaborators.user', 'name email');

        res.status(200).json({ 
            success: true, 
            message: "Member added successfully", 
            project: updatedProject 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};