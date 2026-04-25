
import { Router } from "express";
import { getAllProjects } from "../helpers/project";

const projectRouter = Router();

projectRouter.get('/get_all_projects', async (req, res) => {
    try {
        const projects = await getAllProjects();

        res.status(200).json(projects);
        return;

    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

export default projectRouter;