import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import availabilityRoutes from "./routes/availabilityRoutes.js";
import measurementRoutes from "./routes/measurementRoutes.js";
import customOrderRoutes from "./routes/customOrderRoutes.js";
import portfolioRoutes from "./routes/portfolioRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import customerAuthRoutes from "./routes/customerAuthRoutes.js";
import adminAuthRoutes from "./routes/adminAuthRoutes.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/appointments", appointmentRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/measurements", measurementRoutes);
app.use("/api/custom-orders", customOrderRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/auth/customer", customerAuthRoutes);
app.use("/api/auth/admin", adminAuthRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to Stitch Craft Backend!");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Stitch Craft API is running!",
  });
});

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();

