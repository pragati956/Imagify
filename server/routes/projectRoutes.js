import express from "express";
import { 
    createProject, getProjects, getProjectDetails, inviteProjectMember, 
    getNotifications, respondToInvite, updateMemberRole, removeMember, leaveProject ,deleteProject
} from "../controllers/projectController.js";
import userAuth from "../middleware/auth.js";
import { getProjectMessages } from "../controllers/projectController.js";

const projectRouter = express.Router();

projectRouter.post("/", userAuth, createProject);
projectRouter.get("/", userAuth, getProjects);
projectRouter.get("/user/notifications", userAuth, getNotifications); // Must be before /:id
projectRouter.get("/:id", userAuth, getProjectDetails);
projectRouter.delete('/:id', userAuth, deleteProject);
projectRouter.post("/:id/invite", userAuth, inviteProjectMember);
projectRouter.post("/invite/respond", userAuth, respondToInvite);
projectRouter.patch("/:id/members/:memberId/role", userAuth, updateMemberRole);
projectRouter.delete("/:id/members/:memberId", userAuth, removeMember);
projectRouter.delete("/:id/leave", userAuth, leaveProject);
projectRouter.get("/:id/messages", userAuth, getProjectMessages);

export default projectRouter;