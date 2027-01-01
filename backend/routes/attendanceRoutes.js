const express = require("express");
const Attendance = require("../models/Attendance");

const router = express.Router();

router.get("/:date", async (req, res) => {
  try {
    const records = await Attendance.find({
      date: req.params.date
    }).populate("employee");

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.post("/", async (req, res) => {
  try {
    const { employee, date, status } = req.body;

    const record = await Attendance.findOneAndUpdate(
      { employee, date },
      { status },
      { new: true, upsert: true, runValidators: true }
    );

    res.json(record);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});


router.put("/:id", async (req, res) => {
  try {
    const { status } = req.body;

    const record = await Attendance.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate("employee");

    if (!record) {
      return res.status(404).json({
        message: "Attendance record not found"
      });
    }

    res.json(record);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const record = await Attendance.findByIdAndDelete(
      req.params.id
    );

    if (!record) {
      return res.status(404).json({
        message: "Attendance record not found"
      });
    }

    res.json({ message: "Attendance deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;