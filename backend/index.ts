import express from "express";
import cors from "cors";
import billRouter from "./routes/bill";
import { connectDB } from "./db";
import { SERVER_PORT } from "./config";
import projectRouter from "./routes/project";
import departmentRouter from "./routes/department";

const app = express();

app.use(cors());
app.use(express.json());

await connectDB();

app.use('/api/v1/department', departmentRouter);
app.use('/api/v1/project', projectRouter);
app.use('/api/v1/bill', billRouter);

app.listen(SERVER_PORT, () => {
  console.log(`Server is running on port ${SERVER_PORT}`);
});