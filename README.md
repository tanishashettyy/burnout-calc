# 🔥 Burnout Calculator Management System
DBMS Mini Project — Node.js + Express + MySQL + HTML/CSS/JS

---

## 📁 Folder Structure

```
burnout-calculator/
├── server.js          ← Express backend + MySQL APIs
├── package.json       ← Project config + dependencies
├── database.sql       ← Run this in MySQL first!
├── README.md          ← This file
└── public/
    ├── index.html     ← Frontend UI
    ├── style.css      ← Styling
    └── script.js      ← Frontend logic (fetch, validation)
```

---

## ⚙️ Setup Instructions

### Step 1 — Prerequisites
Make sure you have installed:
- [Node.js](https://nodejs.org/) (v16 or higher)
- [MySQL](https://dev.mysql.com/downloads/) (v8 recommended)

### Step 2 — Set up the Database
Open MySQL Workbench (or terminal) and run:
```sql
-- Option A: Copy-paste the contents of database.sql
-- Option B: Run from terminal:
mysql -u root -p < database.sql
```

### Step 3 — Configure MySQL credentials
Open `server.js` and edit lines 21–22:
```js
user     : 'root',   // ← your MySQL username
password : '',       // ← your MySQL password
```

### Step 4 — Install Node.js dependencies
Open a terminal in the project folder and run:
```bash
npm install
```

### Step 5 — Start the server
```bash
node server.js
```
You should see:
```
✅  Connected to MySQL — burnout_db
🚀  Server running →  http://localhost:3000
```

### Step 6 — Open the app
Open your browser and go to:
```
http://localhost:3000
```

---

## 🔌 API Endpoints

| Method | Endpoint         | Description                  |
|--------|-----------------|------------------------------|
| POST   | /api/submit     | Submit form → calculate → save |
| GET    | /api/records    | Fetch all records             |
| DELETE | /api/records/:id| Delete a record by ID         |

### POST /api/submit — Request Body (JSON)
```json
{
  "name": "Arjun Sharma",
  "age": 25,
  "working_hours": 10,
  "stress_level": 8,
  "sleep_hours": 5,
  "satisfaction": 3
}
```

### POST /api/submit — Response (JSON)
```json
{
  "message": "Saved!",
  "user_id": 1,
  "name": "Arjun Sharma",
  "burnout_score": 14.5,
  "burnout_level": "High"
}
```

---

## 🧮 Burnout Formula

```
score = (working_hours × 0.3) + (stress_level × 2) − (sleep_hours × 1.5) − (satisfaction × 1)
```

| Score  | Level    |
|--------|----------|
| 0–5    | Low      |
| 6–10   | Moderate |
| 11+    | High     |

---

## 🛠 Tech Stack

| Layer    | Technology          |
|----------|---------------------|
| Frontend | HTML, CSS, JavaScript (Vanilla) |
| Backend  | Node.js + Express.js |
| Database | MySQL               |

---

## 💡 Testing with Postman

1. Open Postman
2. Set method to **POST**
3. URL: `http://localhost:3000/api/submit`
4. Body → raw → JSON:
```json
{
  "name": "Test User",
  "age": 26,
  "working_hours": 10,
  "stress_level": 8,
  "sleep_hours": 5,
  "satisfaction": 3
}
```
5. Expected response: burnout_score: 14.5, burnout_level: "High"
