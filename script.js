
const STORAGE_KEY = "studenthub-public-demo";
let students = [];

const form = document.getElementById("student-form");
const idField = document.getElementById("student-id");
const roll = document.getElementById("roll-number");
const name = document.getElementById("student-name");
const email = document.getElementById("student-email");
const phone = document.getElementById("student-phone");
const course = document.getElementById("student-course");
const year = document.getElementById("student-year");

const table = document.getElementById("student-table-body");
const search = document.getElementById("search-student");
const filter = document.getElementById("filter-course");

const total = document.getElementById("total-students");
const courses = document.getElementById("total-courses");
const active = document.getElementById("active-students");

const heading = document.getElementById("form-heading");
const submit = document.getElementById("submit-btn");
const cancel = document.getElementById("cancel-edit");
const message = document.getElementById("form-message");

function save() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
        return true;
    } catch {
        showMessage("Unable to save data in this browser.", "error");
        return false;
    }
}

function showMessage(text, type) {
    message.textContent = text;
    message.style.color = type === "success" ? "green" : "red";
}

function updateStats() {
    total.textContent = students.length;
    courses.textContent = new Set(students.map(s => s.course)).size;
    active.textContent = students.filter(s => s.status !== "Inactive").length;
}

function cell(value) {
    const td = document.createElement("td");
    td.textContent = value;
    return td;
}

function displayStudents() {
    const query = search.value.trim().toLowerCase();

    const filtered = students.filter(s =>
        (s.name.toLowerCase().includes(query) ||
         s.roll_number.toLowerCase().includes(query)) &&
        (!filter.value || s.course === filter.value)
    );

    table.replaceChildren();

    if (!filtered.length) {
        const row = document.createElement("tr");
        const td = cell("No student records found.");
        td.colSpan = 6;
        td.className = "empty-message";
        row.appendChild(td);
        table.appendChild(row);
    }

    filtered.forEach(s => {
        const row = document.createElement("tr");

        row.append(
            cell(s.roll_number),
            cell(s.name),
            cell(s.email),
            cell(s.course),
            cell(s.year)
        );

        const actions = document.createElement("td");

        const edit = document.createElement("button");
        edit.className = "edit-btn";
        edit.textContent = "Edit";
        edit.onclick = () => editStudent(s.id);

        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.textContent = "Delete";
        remove.onclick = () => deleteStudent(s.id);

        actions.append(edit, remove);
        row.appendChild(actions);
        table.appendChild(row);
    });

    updateStats();
}

function resetForm() {
    form.reset();
    idField.value = "";
    heading.textContent = "Add New Student";
    submit.textContent = "Add Student";
    cancel.hidden = true;
}

form.addEventListener("submit", event => {
    event.preventDefault();

    const record = {
        roll_number: roll.value.trim(),
        name: name.value.trim(),
        email: email.value.trim(),
        phone: phone.value.trim(),
        course: course.value,
        year: year.value,
        status: "Active"
    };

    const existingId = idField.value;

    const duplicate = students.some(s =>
        s.roll_number.toLowerCase() === record.roll_number.toLowerCase() &&
        String(s.id) !== existingId
    );

    if (duplicate) {
        showMessage("Roll number already exists.", "error");
        return;
    }

    if (existingId) {
        students = students.map(s =>
            String(s.id) === existingId ? { ...s, ...record } : s
        );
    } else {
        record.id = Date.now().toString();
        students.unshift(record);
    }

    if (!save()) return;

    showMessage("Student saved successfully!", "success");
    resetForm();
    displayStudents();
});

function editStudent(id) {
    const s = students.find(item => item.id === id);
    if (!s) return;

    idField.value = s.id;
    roll.value = s.roll_number;
    name.value = s.name;
    email.value = s.email;
    phone.value = s.phone;
    course.value = s.course;
    year.value = s.year;

    heading.textContent = "Edit Student";
    submit.textContent = "Update Student";
    cancel.hidden = false;

    document.getElementById("add-student").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteStudent(id) {
    if (!confirm("Delete this student record?")) return;

    students = students.filter(s => s.id !== id);

    if (!save()) return;

    if (idField.value === id) resetForm();

    displayStudents();
    showMessage("Student deleted successfully!", "success");
}

cancel.addEventListener("click", resetForm);
search.addEventListener("input", displayStudents);
filter.addEventListener("change", displayStudents);

try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    students = Array.isArray(saved) ? saved : [];
} catch {
    students = [];
}

displayStudents();
