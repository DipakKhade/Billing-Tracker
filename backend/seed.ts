import bcrypt from "bcryptjs";
import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const seedUsers = async () => {
  console.log("Starting database seed...");

  const users = [
    {
      name: "Clerk User",
      email: "clerk@test.com",
      password: "clerk123",
      roleId: 4,
    },
    {
      name: "Local Approver",
      email: "local@test.com",
      password: "local123",
      roleId: 1,
    },
    {
      name: "District Approver",
      email: "district@test.com",
      password: "district123",
      roleId: 2,
    },
    {
      name: "State Approver",
      email: "state@test.com",
      password: "state123",
      roleId: 3,
    },
  ];

  for (const user of users) {
    const existingUser = await pool.query(
      "SELECT id FROM usermaster WHERE email = $1",
      [user.email]
    );

    if (existingUser.rows.length === 0) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      await pool.query(
        "INSERT INTO usermaster (name, email, password, roleid) VALUES ($1, $2, $3, $4)",
        [user.name, user.email, hashedPassword, user.roleId]
      );
      console.log(`Created user: ${user.email}`);
    } else {
      console.log(`User already exists: ${user.email}`);
    }
  }

  console.log("Database seed completed!");
  process.exit(0);
};

seedUsers().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});