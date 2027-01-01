require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const requireAdmin = require("./middleware/auth");

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));

app.use("/api/employees", requireAdmin, require("./routes/employeeRoutes"));
app.use("/api/attendance", requireAdmin, require("./routes/attendanceRoutes"));

const startServer = async () => {
  await connectDB();

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || !process.env.JWT_SECRET) {
    throw new Error("Set ADMIN_EMAIL, ADMIN_PASSWORD and JWT_SECRET in .env");
  }

  const existingAdmin = await User.findOne({ email });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ email, password: hashedPassword, role: "admin" });
    console.log("Admin account created");
  }

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

startServer().catch(error => {
  console.error(error);
  process.exit(1);
});