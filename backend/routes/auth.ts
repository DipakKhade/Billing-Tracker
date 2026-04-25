import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db";
import { JWT_SECRET, verifyToken, type AuthRequest } from "../middleware/auth";

const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  try {
    const { name, email, password, roleId } = req.body;

    if (!name || !email || !password || !roleId) {
      res.status(400).json({ message: "All fields are required" });
      return;
    }

    const existingUser = await pool.query(
      "SELECT id FROM usermaster WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      res.status(400).json({ message: "User already exists" });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      "INSERT INTO usermaster (name, email, password, roleid) VALUES ($1, $2, $3, $4) RETURNING id, name, email, roleid",
      [name, email, hashedPassword, roleId]
    );

    const user = result.rows[0];

    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      roleId: user.roleid,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: "Email and password are required" });
      return;
    }

    const result = await pool.query(
      "SELECT u.id, u.name, u.email, u.password, r.name as role FROM usermaster u JOIN rolemaster r ON u.roleid = r.id WHERE u.email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    const user = result.rows[0];

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        roleId: user.roleid,
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        roleId: user.roleid,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

authRouter.get("/me", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT u.id, u.name, u.email, r.name as role, r.id as roleId FROM usermaster u JOIN rolemaster r ON u.roleid = r.id WHERE u.id = $1",
      [req.user!.id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const user = result.rows[0];
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      roleId: user.roleid,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default authRouter;