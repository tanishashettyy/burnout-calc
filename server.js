// ============================================================
//  server.js — Burnout Calculator Management System
//  Run:  node server.js
//  Then open: http://localhost:3000
// ============================================================

const express    = require('express');
const mysql      = require('mysql2');
const cors       = require('cors');
const bodyParser = require('body-parser');
const path       = require('path');

const app  = express();
const PORT = 3000;

// ── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));   // serves index.html, style.css, script.js

// ── Database Connection ──────────────────────────────────────

const db = mysql.createConnection({
    host     : 'localhost',
    user     : 'root',       
    password : '123456',           
    database : 'burnout_db'
});

db.connect((err) => {
    if (err) {
        console.error('❌  Database connection failed:', err.message);
        console.error('    Make sure MySQL is running and burnout_db exists.');
        process.exit(1);
    }
    console.log('✅  Connected to MySQL — burnout_db');
});

// ── Burnout Formula ──────────────────────────────────────────
// score = (working_hours * 0.3) + (stress * 2) - (sleep * 1.5) - (satisfaction * 1)
function calcScore(wh, sl, sh, sat) {
    return parseFloat(((wh * 0.3) + (sl * 2) - (sh * 1.5) - (sat * 1)).toFixed(2));
}

function getLevel(score) {
    if (score <= 5)  return 'Low';
    if (score <= 10) return 'Moderate';
    return 'High';
}

// ── POST /api/submit ─────────────────────────────────────────
app.post('/api/submit', (req, res) => {
    const { name, age, working_hours, stress_level, sleep_hours, satisfaction } = req.body;

    // Validation
    if (!name || !age || working_hours == null || !stress_level || sleep_hours == null || !satisfaction) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    const wh  = parseFloat(working_hours);
    const sl  = parseInt(stress_level);
    const sh  = parseFloat(sleep_hours);
    const sat = parseInt(satisfaction);
    const ag  = parseInt(age);

    if (sl  < 1  || sl  > 10) return res.status(400).json({ error: 'Stress level must be 1–10.' });
    if (sat < 1  || sat > 10) return res.status(400).json({ error: 'Satisfaction must be 1–10.' });
    if (wh  < 0  || wh  > 24) return res.status(400).json({ error: 'Working hours must be 0–24.' });
    if (sh  < 0  || sh  > 24) return res.status(400).json({ error: 'Sleep hours must be 0–24.' });
    if (ag  < 10 || ag  > 100) return res.status(400).json({ error: 'Age must be 10–100.' });

    const burnout_score = calcScore(wh, sl, sh, sat);
    const burnout_level = getLevel(burnout_score);

    const sql    = `INSERT INTO users
                    (name, age, working_hours, stress_level, sleep_hours, satisfaction, burnout_score)
                    VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const values = [name.trim(), ag, wh, sl, sh, sat, burnout_score];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('❌  DB insert error:', err.message);
            return res.status(500).json({ error: 'Database error. Could not save record.' });
        }
        console.log(`✅  Saved — ID: ${result.insertId}  |  ${name}  |  Score: ${burnout_score}  |  Level: ${burnout_level}`);
        res.status(201).json({ message: 'Saved!', user_id: result.insertId, name, burnout_score, burnout_level });
    });
});

// ── GET /api/records ─────────────────────────────────────────
app.get('/api/records', (req, res) => {
    db.query('SELECT * FROM users ORDER BY user_id DESC', (err, rows) => {
        if (err) {
            console.error('❌  DB fetch error:', err.message);
            return res.status(500).json({ error: 'Could not fetch records.' });
        }
        res.json(rows);
    });
});

// ── DELETE /api/records/:id ──────────────────────────────────
app.delete('/api/records/:id', (req, res) => {
    db.query('DELETE FROM users WHERE user_id = ?', [req.params.id], (err) => {
        if (err) {
            console.error('❌  DB delete error:', err.message);
            return res.status(500).json({ error: 'Could not delete record.' });
        }
        res.json({ message: 'Deleted.' });
    });
});

// ── Fallback → index.html ─────────────────────────────────────
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🚀  Server running →  http://localhost:${PORT}\n`);
});
