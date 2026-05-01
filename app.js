const express = require("express");
const mysql = require("mysql2");
const app = express();

app.use(express.json());

// 1. DATABASE CONNECTION
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "", // Put your MySQL password here
  database: "testdb"
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err.message);
  } else {
    console.log("MySQL Connected...");
    // Auto-create table if it doesn't exist
    const createTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100)
      )`;
    db.query(createTable);
  }
});

// 2. BACKEND API ROUTES
app.post("/users", (req, res) => {
  const { name, email } = req.body;
  const sql = "INSERT INTO users (name, email) VALUES (?, ?)";
  db.query(sql, [name, email], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "User created", id: result.insertId });
  });
});

app.get("/users", (req, res) => {
  db.query("SELECT * FROM users", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result); // This is the READ operation
  });
});

app.delete("/users/:id", (req, res) => {
  db.query("DELETE FROM users WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "User deleted" });
  });
});

// 3. FRONTEND (Served as a string on the root route)
app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Fullstack CRUD App</title>
        <style>
            body { font-family: 'Segoe UI', sans-serif; background: #f0f2f5; padding: 40px; display: flex; justify-content: center; }
            .container { background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); width: 100%; max-width: 500px; }
            h2 { color: #1a73e8; margin-top: 0; }
            .input-box { display: flex; flex-direction: column; gap: 10px; margin-bottom: 25px; }
            input { padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 16px; }
            button { padding: 12px; background: #1a73e8; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; }
            button:hover { background: #1557b0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { text-align: left; padding: 12px; border-bottom: 1px solid #eee; }
            th { color: #5f6368; font-size: 0.9rem; text-transform: uppercase; }
            .delete-btn { color: #d93025; cursor: pointer; font-weight: bold; background: none; border: none; width: auto; padding: 0; }
        </style>
    </head>
    <body>
        <div class="container">
            <h2>User Management</h2>
            
            <div class="input-box">
                <input type="text" id="name" placeholder="Enter Name">
                <input type="email" id="email" placeholder="Enter Email">
                <button onclick="addUser()">Add User</button>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody id="userTable"></tbody>
            </table>
        </div>

        <script>
            // READ: Function to get users from backend
            async function loadUsers() {
                const response = await fetch('/users');
                const users = await response.json();
                const tableBody = document.getElementById('userTable');
                
                tableBody.innerHTML = users.map(user => \`
                    <tr>
                        <td>\${user.name}</td>
                        <td>\${user.email}</td>
                        <td><button class="delete-btn" onclick="deleteUser(\${user.id})">Delete</button></td>
                    </tr>
                \`).join('');
            }

            // CREATE: Function to send data to backend
            async function addUser() {
                const name = document.getElementById('name').value;
                const email = document.getElementById('email').value;

                if (!name || !email) return alert("Fields cannot be empty");

                await fetch('/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email })
                });

                document.getElementById('name').value = '';
                document.getElementById('email').value = '';
                loadUsers(); // Refresh the list
            }

            // DELETE: Function to remove data
            async function deleteUser(id) {
                if (confirm("Are you sure?")) {
                    await fetch('/users/' + id, { method: 'DELETE' });
                    loadUsers(); // Refresh the list
                }
            }

            // Load data when the page opens
            loadUsers();
        </script>
    </body>
    </html>
  `);
});

app.listen(3000, () => {
  console.log("Server active at http://localhost:3000");
});