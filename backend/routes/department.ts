
import { Router } from "express";
import { getAllDepartments } from "../helpers/department";

const departmentRouter = Router();

departmentRouter.get('/get_all_departments', async (req, res) => {
    try {
        const departments = await getAllDepartments();

        res.status(200).json(departments);
        return;

    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

export default departmentRouter;