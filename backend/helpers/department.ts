import pool from "../db";

export const getAllDepartments = async () => {
    const query = `
        SELECT
            id,
            name
        FROM departmentmaster
        ORDER BY name ASC
    `;

    const result = await pool.query(query);

    return result.rows.map(d => ({
        id: d.id,
        name: d.name,
    }));
};
