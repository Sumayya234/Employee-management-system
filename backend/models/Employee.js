const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        match: [/^[A-Z][a-zA-Z ]*$/, "Name must start with a capital letter"]
    },

    email: {
        type: String,
        required: true,
        unique: true

    },

    phone: {
        type: String,
        required: true,
         match: [/^[0-9]{10}$/, "Phone must contain exactly 10 digits"]
    },

    department: {
        type: String,
        required: true,
        match: [/^[a-zA-Z]+$/, "Department must contain only letters"]
    },

    gender: {
        type: String,
        enum: ["Male", "Female", " Other"],
        required: true
    },

    salary: {
        type: Number,
        required: true,
        min: [1, "Salary must be greater than zero"]
    }
});

const Employee = mongoose.model("Employee", employeeSchema);

module.exports = Employee;