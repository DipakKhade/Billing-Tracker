import { Router } from "express";
import { checkOverSpendingForProject, getProjectBillSummaryByProject, updateProjectBilledamount } from "../helpers/project";
import { addBill, checkDuplicateBill } from "../helpers/bill";
import { verifyToken, requireRole, AuthRequest } from "../middleware/auth";


const billRouter = Router();

billRouter.post('/add_bill', verifyToken, requireRole("clerk"), async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.id;
        const { projectId, billNo, billAmount, billDate } = req.body;

        console.log('{ projectId, billNo, billAmount, billDate }', { projectId, billNo, billAmount, billDate });

        if(await checkDuplicateBill(projectId, billNo)) {
            res.status(400).json({ message: 'Duplicate bill' });
            return;
        }

        if(await checkOverSpendingForProject(projectId, billAmount)) {
            res.status(400).json({ message: 'Over spending for project' });
            return;
        }

        const result = await addBill(projectId, billNo, billAmount, billDate, userId);

        await updateProjectBilledamount(projectId, billAmount);

        res.status(201).json(result);
        return;

    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
})

billRouter.get('/summary/:projectId', async (req, res) => {
    try {
        const { projectId } = req.params;

        const summary = await getProjectBillSummaryByProject(Number(projectId));

        res.status(200).json({
            ...summary
        });
        return;

    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});


export default billRouter;