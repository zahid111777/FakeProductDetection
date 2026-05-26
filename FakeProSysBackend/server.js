const express = require("express");
// Express is a framework for Node.js.
// It helps you create servers and APIs easily instead of writing everything from scratch.
const cors = require("cors");
// CORS stands for Cross-Origin Resource Sharing.
// It allows your frontend (like a React app running on localhost:3000) to talk to your backend (running on localhost:5000).
require("dotenv").config();
// Loads variables from a .env file.
// Example: DB password, JWT secret, PORT number.
// Makes your sensitive info secure.
const app = express();
// This creates your server application.
// app will be used to define routes, middleware, and server behavior
require("./config(DbConnection)/db");

// Middleware
app.use(cors());
app.use(express.json());
// What middleware does:
// Middleware is code that runs before your route handlers.
// app.use(cors()) → enables CORS so frontend can call your APIs.
// app.use(express.json()) → allows your backend to parse incoming JSON data.

app.get("/", (req, res) => {
  res.send("Fake Product Detection Backend Running");
});
// app.get() → defines a GET API endpoint.
// "/" → the URL path. Here it’s the root URL (http://localhost:5000).
// (req, res) => {...} → function that runs when this endpoint is called.
// req → request from client (browser, Postman)
// res → response we send back
// res.send("Fake Product Detection Backend Running") → sends text back to the client.
// ✅ This is how i test my server is working.

// users APIs
app.get("/users", (req, res) => {

  const db = require("./config(DbConnection)/db");   // import database connection

  const query = "SELECT * FROM users"; // SQL query

  db.query(query, (err, result) => {

    if (err) {
      console.log(err);
      return res.status(500).send("Database error");
    }

    res.json(result); // send data as JSON

  });
});
const PORT = 5000;  //defines the port number my server will run on.

app.listen(PORT, () => {  //starts the server.
  console.log(`Server running on port ${PORT}`);   //runs a message when the server is live.
});
// now the server is running we check that by browsing http://localhost:5000

// post/add-product api
const db = require("./config(DbConnection)/db");
app.post("/add-product", (req, res) => {
  const { name, manufacturer_id } = req.body;
  // Step 1: Validation
  if (!name || !manufacturer_id) {
    return res.status(400).json({
      message: "Name and manufacturer_id are required"
    });
  }
  // Step 2: Generate unique serial number
  const serial = "P-" + Math.floor(100000 + Math.random() * 900000);
  // Step 3: Insert into database
  const query = `
    INSERT INTO products (name, serial_number, manufacturer_id)
    VALUES (?, ?, ?)
  `;
  db.query(query, [name, serial, manufacturer_id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Database error" });
    }

    // Step 4: Send response
    res.status(201).json({
      message: "Product added successfully",
      serial_number: serial
    });

  });

});