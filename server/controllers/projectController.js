import projectModel from "../models/projectModel.js";
import assetModel from "../models/assetModel.js";
import promptHistoryModel from "../models/promptHistoryModel.js";
import activityModel from "../models/activityModel.js";
import userModel from "../models/userModel.js";

const createProject = async (req, res) => {
    try {
        const { title, description, category } = req.body;
        const userId = req.userId;
        const user = await userModel.findById(userId);

        const newProject = await projectModel.create({
            title,
            description,
            category,
            owner: userId
        });

        await activityModel.create({
            projectId: newProject._id,
            user: user ? user.name : "User",
            action: `Created project "${title}"`
        });

        res.json({ success: true, project: newProject });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

const getProjects = async (req, res) => {
    try {
        const userId = req.userId;
        const projects = await projectModel.find({
            $or: [
                { owner: userId },
                { "collaborators.user": userId }
            ]
        }).sort({ updatedAt: -1 });
        res.json({ success: true, projects });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

const getProjectDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const project = await projectModel.findById(id)
            .populate('owner', 'name email')
            .populate('collaborators.user', 'name email');

        if (!project) {
            return res.json({ success: false, message: "Project not found" });
        }

        const assets = await assetModel.find({ projectId: id }).sort({ createdAt: -1 });
        const prompts = await promptHistoryModel.find({ projectId: id }).sort({ createdAt: -1 });
        const activity = await activityModel.find({ projectId: id }).sort({ timestamp: -1 });

        res.json({ success: true, project, assets, prompts, activity });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

const addProjectMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { email, role } = req.body;
        const currentUserId = req.userId;

        const project = await projectModel.findById(id);
        if (!project) {
            return res.json({ success: false, message: "Project not found" });
        }

        if (String(project.owner) !== String(currentUserId)) {
            return res.json({ success: false, message: "Only the project owner can invite members" });
        }

        const userToInvite = await userModel.findOne({ email });
        if (!userToInvite) {
            return res.json({ success: false, message: "User with this email does not exist" });
        }

        if (String(userToInvite._id) === String(project.owner)) {
            return res.json({ success: false, message: "User is already the project owner" });
        }

        const alreadyMember = project.collaborators.some(
            collab => String(collab.user) === String(userToInvite._id)
        );

        if (alreadyMember) {
            return res.json({ success: false, message: "User is already a collaborator" });
        }

        project.collaborators.push({
            user: userToInvite._id,
            role: role || 'Editor'
        });
        project.updatedAt = Date.now();
        await project.save();

        const inviter = await userModel.findById(currentUserId);
        await activityModel.create({
            projectId: project._id,
            user: inviter ? inviter.name : "Owner",
            action: `Added ${userToInvite.name} (${userToInvite.email}) as ${role || 'Editor'}`
        });

        // --- NEW: REAL TIME SOCKET INVITATION ALERT ---
        const io = req.app.get('io');
        if (io) {
            io.to(String(userToInvite._id)).emit("invited_to_project", {
                projectName: project.title,
                inviterName: inviter ? inviter.name : "Someone",
                projectId: project._id
            });
        }

        const updatedProject = await projectModel.findById(id)
            .populate('owner', 'name email')
            .populate('collaborators.user', 'name email');

        res.json({ success: true, message: "Member added successfully", project: updatedProject });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export { createProject, getProjects, getProjectDetails, addProjectMember };