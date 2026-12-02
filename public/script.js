
// ========================================
// STUDENTHUB - STUDENT MANAGEMENT SYSTEM
// ========================================

const API_URL = "/api/students";

// HTML elements
const studentForm = document.getElementById("student-form");
const studentId = document.getElementById("student-id");

const rollNumber = document.getElementById("roll-number");
const studentName = document.getElementById("student-name");
const studentEmail = document.getElementById("student-email");
const studentPhone = document.getElementById("student-phone");
const studentCourse = document.getElementById("student-course");
const studentYear = document.getElementById("student-year");

const tableBody = document.getElementById("student-table-body");
const searchInput = document.getElementById("search-student");
const courseFilter = document.getElementById("filter-course");

const totalStudents = document.getElementById("total-students");
const totalCourses = document.getElementById("total-courses");
const activeStudents = document.getElementById("active-students");

const formHeading = document.getElementById("form-heading");
const submitButton = document.getElementById("submit-btn");
const cancelButton = document.getElementById("cancel-edit");
const formMessage = document.getElementById("form-message");

let students = [];

// ========================================
// API REQUEST FUNCTION
// ========================================

async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Something went wrong.");
    }

    return result;
}

// ========================================
// LOAD STUDENTS FROM DATABASE
// ========================================

async function loadStudents() {
    try {
        students = await apiRequest(API_URL);

        displayStudents();
        updateDashboard();

    } catch (error) {
        console.error(error);
        showMessage(
            "Unable to load students. Please check the server.",
            "error"
        );
    }
}

// ========================================
// DISPLAY STUDENT RECORDS
// ========================================

function displayStudents() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedCourse = courseFilter.value;

    const filteredStudents = students.filter(student => {
        const matchesSearch =
            student.name.toLowerCase().includes(searchText) ||
            student.roll_number.toLowerCase().includes(searchText);

        const matchesCourse =
            selectedCourse === "" ||
            student.course === selectedCourse;

        return matchesSearch && matchesCourse;
    });

    tableBody.replaceChildren();

    if (filteredStudents.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.className = "empty-message";
        cell.textContent = "No student records found.";

        row.appendChild(cell);
        tableBody.appendChild(row);
        return;
    }

    filteredStudents.forEach(student => {
        const row = document.createElement("tr");

        const values = [
            student.roll_number,
            student.name,
            student.email,
            student.course,
            student.year
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editStudent(student.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteStudent(student.id);
        });

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        tableBody.appendChild(row);
    });
}

// ========================================
// UPDATE DASHBOARD STATISTICS
// ========================================

function updateDashboard() {
    totalStudents.textContent = students.length;

    const courses = new Set(
        students.map(student => student.course)
    );

    totalCourses.textContent = courses.size;

    activeStudents.textContent = students.filter(
        student => student.status !== "Inactive"
    ).length;
}

// ========================================
// ADD OR UPDATE STUDENT
// ========================================

studentForm.addEventListener("submit", async event => {
    event.preventDefault();

    const studentData = {
        roll_number: rollNumber.value.trim(),
        name: studentName.value.trim(),
        email: studentEmail.value.trim(),
        phone: studentPhone.value.trim(),
        course: studentCourse.value,
        year: studentYear.value
    };

    const id = studentId.value;

    submitButton.disabled = true;

    try {
        if (id) {
            await apiRequest(`${API_URL}/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            });

            showMessage("Student updated successfully!", "success");

        } else {
            await apiRequest(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(studentData)
            });

            showMessage("Student added successfully!", "success");
        }

        resetForm();
        await loadStudents();

    } catch (error) {
        showMessage(error.message, "error");

    } finally {
        submitButton.disabled = false;
    }
});

// ========================================
// EDIT STUDENT
// ========================================

function editStudent(id) {
    const student = students.find(
        item => String(item.id) === String(id)
    );

    if (!student) return;

    studentId.value = student.id;
    rollNumber.value = student.roll_number;
    studentName.value = student.name;
    studentEmail.value = student.email;
    studentPhone.value = student.phone;
    studentCourse.value = student.course;
    studentYear.value = student.year;

    formHeading.textContent = "Edit Student";
    submitButton.textContent = "Update Student";
    cancelButton.hidden = false;

    showMessage("Editing student record.", "success");

    document.getElementById("add-student").scrollIntoView({
        behavior: "smooth"
    });
}

// ========================================
// DELETE STUDENT
// ========================================

async function deleteStudent(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    try {
        await apiRequest(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        showMessage("Student deleted successfully!", "success");

        if (studentId.value === String(id)) {
            resetForm();
        }

        await loadStudents();

    } catch (error) {
        showMessage(error.message, "error");
    }
}

// ========================================
// RESET FORM
// ========================================

function resetForm() {
    studentForm.reset();
    studentId.value = "";

    formHeading.textContent = "Add New Student";
    submitButton.textContent = "Add Student";
    cancelButton.hidden = true;
}

cancelButton.addEventListener("click", resetForm);

// ========================================
// SEARCH STUDENTS
// ========================================

searchInput.addEventListener("input", displayStudents);

// ========================================
// FILTER STUDENTS BY COURSE
// ========================================

courseFilter.addEventListener("change", displayStudents);

// ========================================
// SHOW FORM MESSAGES
// ========================================

function showMessage(message, type) {
    formMessage.textContent = message;

    formMessage.style.color =
        type === "success" ? "#16803c" : "#c03939";
}

// ========================================
// START APPLICATION
// ========================================

loadStudents();
