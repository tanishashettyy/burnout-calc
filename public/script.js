// ============================================================
//  script.js — Burnout Calculator (Frontend Logic)
// ============================================================

// ── Burnout helpers (mirrors server formula) ─────────────────
function getLevel(score) {
    if (score <= 5)  return 'Low';
    if (score <= 10) return 'Moderate';
    return 'High';
}

function getLevelMessage(level) {
    const map = {
        Low     : '✅ Great news! Your burnout risk is low. Keep maintaining a healthy work-life balance.',
        Moderate: '⚠️ You are showing moderate burnout signs. Take regular breaks, manage stress, and talk to someone.',
        High    : '🚨 High burnout detected! Please consider reducing your workload and speak to a professional.'
    };
    return map[level] || '';
}

// ── Validation ───────────────────────────────────────────────
function validate(data) {
    if (!data.name.trim()) {
        return 'Please enter your name.';
    }
    if (!data.age || data.age < 10 || data.age > 100) {
        return 'Please enter a valid age between 10 and 100.';
    }
    if (data.working_hours === '' || data.working_hours < 0 || data.working_hours > 24) {
        return 'Working hours must be between 0 and 24.';
    }
    if (data.sleep_hours === '' || data.sleep_hours < 0 || data.sleep_hours > 24) {
        return 'Sleep hours must be between 0 and 24.';
    }
    if (data.stress_level < 1 || data.stress_level > 10) {
        return 'Stress level must be between 1 and 10.';
    }
    if (data.satisfaction < 1 || data.satisfaction > 10) {
        return 'Satisfaction must be between 1 and 10.';
    }
    return null;
}

// ── Submit Form ──────────────────────────────────────────────
async function submitForm() {
    const data = {
        name          : document.getElementById('name').value,
        age           : parseInt(document.getElementById('age').value),
        working_hours : parseFloat(document.getElementById('working_hours').value),
        stress_level  : parseInt(document.getElementById('stress_level').value),
        sleep_hours   : parseFloat(document.getElementById('sleep_hours').value),
        satisfaction  : parseInt(document.getElementById('satisfaction').value)
    };

    // Validate
    const err = validate(data);
    if (err) { alert(err); return; }

    // Loading state
    const btn = document.getElementById('submit-btn');
    btn.disabled    = true;
    btn.textContent = '⏳ Calculating…';

    try {
        const res  = await fetch('/api/submit', {
            method : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body   : JSON.stringify(data)
        });
        const json = await res.json();

        if (!res.ok) {
            alert('Error: ' + (json.error || 'Something went wrong.'));
            return;
        }

        // Show result
        renderResult(json.burnout_score, json.burnout_level);

        // Refresh table
        loadRecords();

        // Reset button text
        btn.textContent = '✅ Submitted! Calculate Again';

    } catch (e) {
        console.error(e);
        alert('Cannot connect to the server.\nMake sure "node server.js" is running on port 3000.');
        btn.textContent = '🔍 Calculate Burnout Score';
    } finally {
        btn.disabled = false;
    }
}

// ── Render Result Section ────────────────────────────────────
function renderResult(score, level) {
    const section  = document.getElementById('result-section');
    const scoreEl  = document.getElementById('result-score');
    const badgeEl  = document.getElementById('result-badge');
    const msgEl    = document.getElementById('result-msg');

    scoreEl.textContent = score;
    badgeEl.textContent = level;
    msgEl.textContent   = getLevelMessage(level);

    // Remove old level classes
    section.classList.remove('level-low', 'level-moderate', 'level-high');
    badgeEl.classList.remove('low', 'moderate', 'high');

    // Add current level class
    const cls = level.toLowerCase();
    section.classList.add('level-' + cls);
    badgeEl.classList.add(cls);

    // Show section
    section.classList.remove('hidden');
    section.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ── Load Records ─────────────────────────────────────────────
async function loadRecords() {
    const tbody = document.getElementById('records-body');
    tbody.innerHTML = '<tr><td colspan="10" class="empty-row">Loading…</td></tr>';

    try {
        const res     = await fetch('/api/records');
        const records = await res.json();

        if (!records.length) {
            tbody.innerHTML = '<tr><td colspan="10" class="empty-row">No records yet. Submit the form above!</td></tr>';
            return;
        }

        tbody.innerHTML = records.map(row => {
            const level = getLevel(row.burnout_score);
            const cls   = level.toLowerCase();
            return `
                <tr>
                    <td>${row.user_id}</td>
                    <td><strong>${escHtml(row.name)}</strong></td>
                    <td>${row.age}</td>
                    <td>${row.working_hours}</td>
                    <td>${row.stress_level}</td>
                    <td>${row.sleep_hours}</td>
                    <td>${row.satisfaction}</td>
                    <td class="score-cell">${row.burnout_score}</td>
                    <td><span class="badge badge-${cls}">${level}</span></td>
                    <td>
                        <button class="btn-delete" onclick="deleteRecord(${row.user_id})">
                            🗑 Delete
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

    } catch (e) {
        console.error(e);
        tbody.innerHTML = '<tr><td colspan="10" class="empty-row">Failed to load records. Is the server running?</td></tr>';
    }
}

// ── Delete Record ────────────────────────────────────────────
async function deleteRecord(id) {
    if (!confirm(`Delete record #${id}? This cannot be undone.`)) return;

    try {
        const res = await fetch(`/api/records/${id}`, { method: 'DELETE' });
        if (res.ok) {
            loadRecords();
        } else {
            alert('Could not delete the record.');
        }
    } catch (e) {
        alert('Server error. Could not delete.');
    }
}

// ── Utility: escape HTML to prevent XSS ──────────────────────
function escHtml(str) {
    const d = document.createElement('div');
    d.appendChild(document.createTextNode(str));
    return d.innerHTML;
}

// ── Auto-load records on page open ───────────────────────────
window.addEventListener('DOMContentLoaded', loadRecords);