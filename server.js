
const express = require('express');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to SQLite database
const db = new DatabaseSync(
    path.join(__dirname, 'students.db')
);

// Create students table
db.exec(`
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        roll_number TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        course TEXT NOT NULL,
        year TEXT NOT NULL,
        status TEXT DEFAULT 'Active'
    )
`);

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Validate student details
function validateStudent(data) {
    const fields = [
        'roll_number',
        'name',
        'email',
        'phone',
        'course',
        'year'
    ];

    for (const field of fields) {
        if (
            typeof data[field] !== 'string' ||
            !data[field].trim()
        ) {
            return 'Please complete all student fields.';
        }
    }

    if (
        data.roll_number.length > 30 ||
        data.name.length > 100 ||
        data.email.length > 254 ||
        data.phone.length > 20
    ) {
        return 'One or more fields are too long.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        return 'Please enter a valid email address.';
    }

    return null;
}

// GET all students
app.get('/api/students', (req, res) => {
    try {
        const students = db.prepare(
            'SELECT * FROM students ORDER BY id DESC'
        ).all();

        res.json(students);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Unable to load students.'
        });
    }
});

// ADD student
app.post('/api/students', (req, res) => {
    const error = validateStudent(req.body || {});

    if (error) {
        return res.status(400).json({ error });
    }

    const {
        roll_number,
        name,
        email,
        phone,
        course,
        year
    } = req.body;

    try {
        const result = db.prepare(`
            INSERT INTO students
            (roll_number, name, email, phone, course, year)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            roll_number.trim(),
            name.trim(),
            email.trim(),
            phone.trim(),
            course.trim(),
            year.trim()
        );

        res.status(201).json({
            message: 'Student added successfully!',
            id: Number(result.lastInsertRowid)
        });

    } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({
                error: 'This roll number already exists.'
            });
        }

        console.error(error);
        res.status(500).json({
            error: 'Unable to add student.'
        });
    }
});

// UPDATE student
app.put('/api/students/:id', (req, res) => {
    const error = validateStudent(req.body || {});

    if (error) {
        return res.status(400).json({ error });
    }

    const {
        roll_number,
        name,
        email,
        phone,
        course,
        year
    } = req.body;

    try {
        const result = db.prepare(`
            UPDATE students
            SET roll_number = ?,
                name = ?,
                email = ?,
                phone = ?,
                course = ?,
                year = ?
            WHERE id = ?
        `).run(
            roll_number.trim(),
            name.trim(),
            email.trim(),
            phone.trim(),
            course.trim(),
            year.trim(),
            req.params.id
        );

        if (result.changes === 0) {
            return res.status(404).json({
                error: 'Student not found.'
            });
        }

        res.json({
            message: 'Student updated successfully!'
        });

    } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({
                error: 'This roll number already exists.'
            });
        }

        console.error(error);
        res.status(500).json({
            error: 'Unable to update student.'
        });
    }
});

// DELETE student
app.delete('/api/students/:id', (req, res) => {
    try {
        const result = db.prepare(
            'DELETE FROM students WHERE id = ?'
        ).run(req.params.id);

        if (result.changes === 0) {
            return res.status(404).json({
                error: 'Student not found.'
            });
        }

        res.json({
            message: 'Student deleted successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Unable to delete student.'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(
        `StudentHub running at http://localhost:${PORT}`
    );
});
