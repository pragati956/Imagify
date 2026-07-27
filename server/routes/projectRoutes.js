import express from "express";
import { createProject, getProjects, getProjectDetails, addProjectMember } from "../controllers/projectController.js";
import userAuth from "../middleware/auth.js";

const projectRouter = express.Router();

projectRouter.post("/", userAuth, createProject);
projectRouter.get("/", userAuth, getProjects);
projectRouter.get("/:id", userAuth, getProjectDetails);
projectRouter.post("/:id/members", userAuth, addProjectMember);

export default projectRouter;