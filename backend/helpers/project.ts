import pool from "../db";


export const checkOverSpendingForProject = async (projectId: number, billAmount: number) => {
    const projectQuery = `SELECT assignedAmount, billedAmount FROM projectmaster WHERE id = $1`;
    const {rows} = await pool.query(projectQuery, [projectId]);
    console.log('rows', rows);
    if(!rows.length) {
        throw new Error('Project not found');
    }

    const [{assignedamount, billedamount}] = rows;
    
    if (billAmount > (assignedamount - billedamount)) {
        return true;
    }

    return false;

}

export const updateProjectBilledamount = async (projectId: number, billAmount: number) => {
    const query = `UPDATE projectmaster SET billedAmount = billedAmount + $1 WHERE id = $2`;
    await pool.query(query, [billAmount, projectId]);
}


export const getProjectBillSummaryByProject = async (projectId: number) => {
    const summaryQuery = `
        SELECT
            COUNT(*) FILTER (WHERE localapproval = true AND districtapproval = true AND stateapproval = true) AS approved,
            COUNT(*) FILTER (WHERE localapproval = false OR districtapproval = false OR stateapproval = false) AS pending,
            COUNT(*) AS total
        FROM billmaster
        WHERE projectid = $1
    `;

    const billsQuery = `
        SELECT
            b.id,
            b.billno,
            b.billamount,
            b.billdate,
            b.localapproval,
            b.districtapproval,
            b.stateapproval,
            b.createdat,
            lu.name AS localapprovedbyname,
            du.name AS districtapprovedbyname,
            su.name AS stateapprovedbyname,
            cu.name AS createdbyname
        FROM billmaster b
        LEFT JOIN usermaster lu ON b.localapprovedby = lu.id
        LEFT JOIN usermaster du ON b.districtapprovedby = du.id
        LEFT JOIN usermaster su ON b.stateapprovedby = su.id
        LEFT JOIN usermaster cu ON b.createdby = cu.id
        WHERE b.projectid = $1
        ORDER BY b.createdat DESC
    `;

    const [summaryResult, billsResult] = await Promise.all([
        pool.query(summaryQuery, [projectId]),
        pool.query(billsQuery, [projectId]),
    ]);

    const summary = summaryResult.rows[0];

    return {
        counts: {
            approved: Number(summary.approved),
            pending: Number(summary.pending),
            total: Number(summary.total),
        },
        bills: billsResult.rows.map(b => ({
            id: b.id,
            billNo: b.billno,
            billAmount: Number(b.billamount),
            billDate: b.billdate,
            createdAt: b.createdat,
            createdBy: b.createdbyname,
            status: b.localapproval && b.districtapproval && b.stateapproval ? 'approved' : 'pending',
            approvals: {
                local: { approved: b.localapproval, approvedBy: b.localapprovedbyname },
                district: { approved: b.districtapproval, approvedBy: b.districtapprovedbyname },
                state: { approved: b.stateapproval, approvedBy: b.stateapprovedbyname },
            },
        })),
    };
};

export const getAllProjects = async () => {
    const query = `
        SELECT
            p.id,
            p.name,
            p.departmentid
        FROM projectmaster p
        ORDER BY p.name ASC
    `;

    const result = await pool.query(query);

    return result.rows.map(p => ({
        id: p.id,
        name: p.name,
        departmentId: p.departmentid,
    }));
};