import express from "express";
import cookieParser from "cookie-parser";
import { sequelize } from "./config/database.js";
import "./models/expenseModel.js";
import "./models/categoryModel.js";
import "./models/attachmentModel.js";
import "./models/associations.js";
import ExpenseView from "./views/expenseView.js";
import CategoryView from "./views/categoryView.js";
import UserView from "./views/userView.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import childRoutes from "./routes/childRoutes.js";
import attachmentRoutes from "./routes/attachmentRoutes.js";
import errorHandler from "./middlewares/errorHandler.js";
import securityHeaders from "./middlewares/securityHeaders.js";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";

const PORT = 3000;

const app = express();
app.use(securityHeaders);
app.use(express.json());
app.use(cookieParser());
app.use("/api", authRoutes);
app.use("/api", userRoutes);
app.use("/api", expenseRoutes);
app.use("/api", categoryRoutes);
app.use("/api", dashboardRoutes);
app.use("/api", childRoutes);
app.use("/api", attachmentRoutes);
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server running in http://localhost:${PORT} 🤫`);
});

server.on("error", (error) => {
  console.error("There is an error", error.message);
});
