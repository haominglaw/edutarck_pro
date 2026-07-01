import { Router } from 'express';
import pool from './db.ts';
import { isAdmin, AuthRequest } from './auth.ts';
import { z } from 'zod';
import { logAction } from './logs.ts';

export const studentRouter = Router();

// Validation schema with specific error checking for symbols and spaces
const studentSchema = z.object({
  firstName: z.string()
    .min(1)
    .max(100)
    .regex(/^[a-zA-Z]+$/, { message: "First name must only contain letters (no spaces or symbols). Please try again." }),
  lastName: z.string()
    .min(1)
    .max(100)
    .regex(/^[a-zA-Z]+$/, { message: "Last name must only contain letters (no spaces or symbols). Please try again." }),
  email: z.string().email().max(150),
  gpa: z.number().min(0).max(4.0),
  department: z.string().max(100).optional(),
  enrollmentDate: z.string().optional(),
});

// GET all students
studentRouter.get('/', (req, res) => {
  try {
    const rows = pool.prepare('SELECT * FROM students ORDER BY id ASC').all();
    res.json(rows);
  } catch (error) {
    console.error('Fetch students error:', error);
    res.status(500).json({ error: 'Failed to fetch student records' });
  }
});

// POST new student (Admin only)
studentRouter.post('/', isAdmin, (req, res) => {
  console.log('[POST /api/students] Request body:', req.body);
  try {
    const data = studentSchema.parse(req.body);
    console.log('[POST /api/students] Data parsed successfully');

    // SQLite Insert
    const stmt = pool.prepare(`
      INSERT INTO students (first_name, last_name, email, gpa, department, enrollment_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      data.firstName,
      data.lastName,
      data.email,
      data.gpa,
      data.department || null,
      data.enrollmentDate || null,
    );

    const username = (req as AuthRequest).user?.username || 'admin';
    logAction(
      username,
      'CREATE_STUDENT',
      `Added student ${data.firstName} ${data.lastName} (GPA: ${data.gpa}, Dept: ${data.department || 'N/A'})`
    );

    res.status(201).json({
      message: 'Student record created successfully',
      id: result.lastInsertRowid,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      // FIX: Extract the specific error messages into a single text string for the frontend
      const errorMessage = error.issues.map(issue => issue.message).join(' ');
      return res.status(400).json({ error: errorMessage });
    }
    console.error('Insert student error:', error);
    res.status(500).json({ error: 'Failed to insert student record' });
  }
});

// DELETE student (Admin only)
studentRouter.delete('/:id', isAdmin, (req, res) => {
  const { id } = req.params;

  try {
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return res.status(400).json({ error: 'Invalid student ID. Please try again.' });
    }

    const student = pool.prepare('SELECT first_name, last_name FROM students WHERE id = ?').get(numericId) as any;
    const result = pool.prepare('DELETE FROM students WHERE id = ?').run(numericId);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Student record not found' });
    }

    const username = (req as AuthRequest).user?.username || 'admin';
    const studentName = student ? `${student.first_name} ${student.last_name}` : `ID ${numericId}`;
    logAction(username, 'DELETE_STUDENT', `Deleted student record: ${studentName}`);

    res.json({ message: 'Student record deleted successfully' });
  } catch (error) {
    console.error('[Backend] Delete student error:', error);
    res.status(500).json({ error: 'Failed to delete student record' });
  }
});