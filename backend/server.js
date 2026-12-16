
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./db");
const authRoutes = require("./routes/authRoutes");
const teamRoutes = require("./routes/teamRoutes");
const taskRoutes = require("./routes/taskRoutes");
const progressRoutes = require("./routes/progressRoutes");
const missionRoutes = require("./routes/missionRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Team management routes
app.use("/api/teams", teamRoutes);

// Task management routes
app.use("/api/tasks", taskRoutes);

// Progress tracking routes
app.use("/api/progress", progressRoutes);

// Mission management routes
app.use("/api/missions", missionRoutes);

// Connect database and start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
