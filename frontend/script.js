const API_URL = "http://localhost:5000/api/employees";

const employeeForm = document.getElementById("employeeForm");
const employeeTable = document.getElementById("employeeTable");
const totalEmployees = document.getElementById("totalEmployees");
const searchInput = document.getElementById("searchInput");

let employeesList = [];

// 1. GET ALL EMPLOYEES

async function getEmployees() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();

        employeesList = Array.isArray(data)
            ? data
            : data.employee || data.employees || [];

        displayEmployees(employeesList);

    } catch (error) {
        console.log("Error:", error);
    }
}


// 2. DISPLAY EMPLOYEES

function displayEmployees(employees) {

    employeeTable.innerHTML = "";

    totalEmployees.textContent = employeesList.length;

    if (employees.length === 0) {
        employeeTable.innerHTML = `
            <tr>
                <td colspan="7">No Employees Found</td>
            </tr>
        `;
        return;
    }

    employees.forEach((employee) => {

        employeeTable.innerHTML += `
            <tr>
                <td>${employee.name}</td>
                <td>${employee.email}</td>
                <td>${employee.phone}</td>
                <td>${employee.department}</td>
                <td>${employee.gender || "Not Available"}</td>
                <td>${employee.salary}</td>

                <td>
                    <button onclick="editEmployee('${employee._id}')">
                        Edit
                    </button>

                    <button onclick="deleteEmployee('${employee._id}')">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}


// 3. ADD EMPLOYEE

employeeForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const employeeData = {

        name: document.getElementById("name").value.trim(),

        email: document.getElementById("email").value.trim(),

        phone: document.getElementById("phone").value.trim(),

        department: document.getElementById("department").value.trim(),

        gender: document.getElementById("gender").value,

        salary: Number(document.getElementById("salary").value)

    };


    // NAME VALIDATION

    if (!/^[A-Z][a-zA-Z ]*$/.test(employeeData.name)) {
        alert("Name must start with a capital letter");
        return;
    }


    // EMAIL VALIDATION

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employeeData.email)) {
        alert("Please enter a valid email");
        return;
    }


    // MOBILE VALIDATION

    if (!/^[0-9]{10}$/.test(employeeData.phone)) {
        alert("Enter only 10 digit mobile number");
        return;
    }


    // DEPARTMENT VALIDATION

    if (!/^[a-zA-Z ]+$/.test(employeeData.department)) {
        alert("Department must contain only letters");
        return;
    }


    // GENDER VALIDATION

    if (!employeeData.gender) {
        alert("Please select gender");
        return;
    }


    // SALARY VALIDATION

    if (!Number.isFinite(employeeData.salary) || employeeData.salary <= 0) {
        alert("Please enter a valid salary");
        return;
    }


    try {

        const response = await fetch(`${API_URL}/add`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(employeeData)

        });

        const data = await response.json();

        if (response.ok) {

            alert("Employee Added Successfully!");

            employeeForm.reset();

            getEmployees();

        } else {

            alert(data.message || "Unable to add employee");

        }

    } catch (error) {

        console.log("Error:", error);

    }

});


// 4. EDIT EMPLOYEE

async function editEmployee(id) {

    const employee = employeesList.find(emp => emp._id === id);

    if (!employee) {
        alert("Employee not found");
        return;
    }

    const name = prompt("Enter Name:", employee.name);
    if (name === null || !/^[A-Z][a-zA-Z ]*$/.test(name.trim())) {
        alert("Name must start with a capital letter");
        return;
    }

    const email = prompt("Enter Email:", employee.email);
    if (email === null || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        alert("Please enter a valid email");
        return;
    }

    const phone = prompt("Enter Phone:", employee.phone);
    if (phone === null || !/^[0-9]{10}$/.test(phone.trim())) {
        alert("Enter only 10 digit mobile number");
        return;
    }

    const department = prompt("Enter Department:", employee.department);
    if (department === null || !/^[a-zA-Z ]+$/.test(department.trim())) {
        alert("Department must contain only letters");
        return;
    }

    const gender = prompt("Enter Gender (Male/Female/Other):", employee.gender || "");
    if (gender === null || !["male", "female", "other"].includes(gender.trim().toLowerCase())) {
        alert("Please enter Male, Female or Other");
        return;
    }

    const salary = prompt("Enter Salary:", employee.salary);

    if (salary === null || salary.trim() === "" ||
        !Number.isFinite(Number(salary)) || Number(salary) <= 0) {
        alert("Please enter a valid salary");
        return;
    }

    const updatedData = {

        name: name.trim(),

        email: email.trim(),

        phone: phone.trim(),

        department: department.trim(),

        gender: gender.trim().charAt(0).toUpperCase() + gender.trim().slice(1).toLowerCase(),

        salary: Number(salary)

    };

    try {

        const response = await fetch(`${API_URL}/${id}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(updatedData)

        });

        const data = await response.json();

        if (response.ok) {

            alert("Employee Updated Successfully!");

            getEmployees();

        } else {

            alert(data.message || "Unable to update employee");

        }

    } catch (error) {

        console.log("Error:", error);

    }

}


// 5. DELETE EMPLOYEE

async function deleteEmployee(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this employee?"
    );

    if (!confirmDelete) return;

    try {

        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (response.ok) {

            alert("Employee Deleted Successfully!");

            getEmployees();

        } else {

            alert(data.message || "Unable to delete employee");

        }

    } catch (error) {

        console.log("Error:", error);

    }

}


// 6. SEARCH EMPLOYEE

searchInput.addEventListener("input", () => {

    const searchValue = searchInput.value.toLowerCase().trim();

    const filteredEmployees = employeesList.filter((employee) => {

        return (

            employee.name.toLowerCase().includes(searchValue) ||

            employee.email.toLowerCase().includes(searchValue) ||

            employee.department.toLowerCase().includes(searchValue) ||

            (employee.gender || "").toLowerCase().includes(searchValue)

        );

    });

    displayEmployees(filteredEmployees);

});


// 7. LOAD EMPLOYEES WHEN PAGE OPENS

getEmployees();