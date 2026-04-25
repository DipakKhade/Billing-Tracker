
import pool from "../db";

export const addBill = async (projectId: number, billNo: number, billAmount: number, billDate: Date, createdBy: number) => {
    const query = `INSERT INTO billmaster (projectId, billNo, billAmount, billDate, localApproval, localApprovedBy, districtApproval, districtApprovedBy, stateApproval, stateapprovedby, createdBy, createdAt, updatedBy, updatedAt) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *`;
    const result = await pool.query(query, [projectId, billNo, billAmount, billDate, false, null, false, null, false, null, createdBy, new Date(), createdBy, new Date()]);
    return result.rows[0];
}

export const checkDuplicateBill = async (projectId: number, billNo: number) => {
    const query = `SELECT id FROM billmaster WHERE projectId = $1 AND billNo = $2`;
    const result = await pool.query(query, [projectId, billNo]);
    return result.rows.length > 0;
}