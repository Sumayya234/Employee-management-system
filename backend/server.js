const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Employee Management System API ia running!");
});

const PORT = 5000;

connectDB();

app.use("/api/employees",employeeRoutes);
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
   });

