import { Router } from "express";
import pool from "../db";
import { verifyToken, requireRole, type AuthRequest } from "../middleware/auth";

const approvalRouter = Router();

const getApprovalLevel = (role: string): number => {
  switch (role) {
    case "clerk":
      return 0;
    case "local":
      return 1;
    case "district":
      return 2;
    case "state":
      return 3;
    default:
      return -1;
  }
};

const getApprovalField = (level: number): { approved: string; approvedBy: string } | null => {
  switch (level) {
    case 1:
      return { approved: "localapproval", approvedBy: "localapprovedby" };
    case 2:
      return { approved: "districtapproval", approvedBy: "districtapprovedby" };
    case 3:
      return { approved: "stateapproval", approvedBy: "stateapprovedby" };
    default:
      return null;
  }
};

const getPreviousApprovalField = (level: number): string | null => {
  switch (level) {
    case 2:
      return "localapproval";
    case 3:
      return "districtapproval";
    default:
      return null;
  }
};

approvalRouter.get("/pending", verifyToken, async (req, res) => {
  try {
    const userRole = req.user!.role;
    const level = getApprovalLevel(userRole);

    if (level <= 0) {
      res.status(403).json({ message: "Only approvers can view pending bills" });
      return;
    }

    const field = getApprovalField(level);
    const previousField = getPreviousApprovalField(level);

    let query = `
      SELECT
        b.id,
        b.billno,
        b.billamount,
        b.billdate,
        b.localapproval,
        b.districtapproval,
        b.stateapproval,
        cu.name AS createdbyname,
        p.name AS projectname,
        d.name AS departmentname
      FROM billmaster b
      LEFT JOIN usermaster cu ON b.createdby = cu.id
      LEFT JOIN projectmaster p ON b.projectid = p.id
      LEFT JOIN departmentmaster d ON p.departmentid = d.id
      WHERE b.${field!.approved} = false
    `;

    if (previousField) {
      query += ` AND b.${previousField} = true`;
    }

    query += ` ORDER BY b.createdat DESC`;

    const result = await pool.query(query);

    res.json({
      bills: result.rows.map(b => ({
        id: b.id,
        billNo: b.billno,
        billAmount: Number(b.billamount),
        billDate: b.billdate,
        createdBy: b.createdbyname,
        projectName: b.projectname,
        departmentName: b.departmentname,
        approvals: {
          local: b.localapproval,
          district: b.districtapproval,
          state: b.stateapproval,
        },
      })),
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

approvalRouter.post("/approve/:billId", verifyToken, requireRole("local", "district", "state"), async (req, res) => {
  try {
    const { billId } = req.params;
    const userRole = req.user!.role;
    const userId = req.user!.id;

    const level = getApprovalLevel(userRole);
    const field = getApprovalField(level);
    const previousField = getPreviousApprovalField(level);

    const billResult = await pool.query(
      "SELECT * FROM billmaster WHERE id = $1",
      [billId]
    );

    if (billResult.rows.length === 0) {
      res.status(404).json({ message: "Bill not found" });
      return;
    }

    const bill = billResult.rows[0];

    if (bill[field!.approved]) {
      res.status(400).json({ message: "Bill already approved at this level" });
      return;
    }

    if (previousField && !bill[previousField]) {
      res.status(400).json({ message: "Previous level approval required" });
      return;
    }

    await pool.query(
      `UPDATE billmaster SET ${field!.approved} = true, ${field!.approvedBy} = $1, updatedat = NOW(), updatedby = $1 WHERE id = $2`,
      [userId, billId]
    );

    res.json({ message: "Bill approved successfully" });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

approvalRouter.post("/reject/:billId", verifyToken, requireRole("local", "district", "state"), async (req, res) => {
  try {
    const { billId } = req.params;
    const { reason } = req.body;
    const userRole = req.user!.role;
    const userId = req.user!.id;

    const level = getApprovalLevel(userRole);
    const field = getApprovalField(level);

    const billResult = await pool.query(
      "SELECT * FROM billmaster WHERE id = $1",
      [billId]
    );

    if (billResult.rows.length === 0) {
      res.status(404).json({ message: "Bill not found" });
      return;
    }

    const bill = billResult.rows[0];

    if (bill[field!.approved]) {
      res.status(400).json({ message: "Bill already approved at this level" });
      return;
    }

    const rejectEntry = {
      role: userRole,
      userId,
      reason: reason || "No reason provided",
      rejectedAt: new Date().toISOString(),
    };

    await pool.query(
      "UPDATE billmaster SET updatedat = NOW(), updatedby = $1 WHERE id = $2",
      [userId, billId]
    );

    res.json({ message: "Bill rejected", details: rejectEntry });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default approvalRouter;