// const express = require("express");
// const mongoose = require("mongoose");
// const bcrypt = require("bcrypt");
// const jwt = require("jsonwebtoken");

// // Load environment variables from .env
// // Install with: npm install dotenv
// require("dotenv").config();

// const User = require("./models/User");
// const { requireAuth } = require("./middleware/auth");

// const app = express();
// app.use(express.json());

// const PORT = process.env.PORT || 3000;

// // Basic “is this server running?” route
// app.get("/", (req, res) => {
//   res.status(200).json({ message: "Lab 15 server is running" });
// });

// // Connect to MongoDB
// mongoose
//   .connect(process.env.MONGO_URI)
//   .then(() => console.log("Connected to MongoDB"))
//   .catch((err) => console.error("MongoDB connection error:", err));

// // Helper function to keep responses consistent
// function ok(res, message, data = null) {
//   return res.status(200).json({ message, data });
// }

// // REGISTER
// // POST /register
// // body: { email, password }
// app.post("/register", async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({ error: "Email and password are required" });
//     }

//     const existing = await User.findOne({ email });
//     if (existing) {
//       return res.status(400).json({ error: "An account with that email already exists" });
//     }

//     if (typeof title !== "string" || title.trim() === "") {
//   return res.status(400).json({ error: "title is required" });
//     }


//     const passwordHash = await bcrypt.hash(password, 10);

//     const user = await User.create({ email, passwordHash });

//     return res.status(201).json({
      
//     //return res.status(200).json({
//     //message: "Short success message here",
//     //data: somethingUsefulHere
//     //});
      
//       message: "User registered successfully",
//       data: { userId: user._id, email: user.email }
//     });
//   } catch (err) {
//     return res.status(500).json({ error: "Server error", details: err.message });
//   }
// });

// // LOGIN
// // POST /login
// // body: { email, password }
// app.post("/login", async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password) {
      
//       return res.status(400).json({ error: "Email and password are required" });
//     }

//     const user = await User.findOne({ email });
//     if (!user) {
//       return res.status(401).json({ error: "Invalid email or password" });
//     }

//     if (typeof title !== "string" || title.trim() === "") {
//   return res.status(400).json({ error: "title is required" });
//     }


    
//     const match = await bcrypt.compare(password, user.passwordHash);
//     if (!match) {
      
//       //return res.status(200).json({
//       //message: "Short success message here",
//       //data: somethingUsefulHere
//      //});
      
//       return res.status(401).json({ error: "Invalid email or password" });
//     }

//     // Token contains identity info, not the password
//     const token = jwt.sign(
//       { userId: user._id.toString(), email: user.email },
//       process.env.JWT_SECRET,
//       { expiresIn: "2h" }
//     );

//     return ok(res, "Login successful", { token });
//   } catch (err) {
//     return res.status(500).json({ error: "Server error", details: err.message });
//   }
// });

// // PROTECTED ROUTE EXAMPLE
// // GET /profile
// app.get("/profile", requireAuth, async (req, res) => {
//   // At this point, middleware already verified token
//   return ok(res, "You are authenticated", { userId: req.userId, email: req.email });
// });

// app.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
// });

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const entryRoutes = require("./routes/entryRoutes");

require("dotenv").config();

const User = require("./models/User");
const { requireAuth } = require("./middleware/auth");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Connect to MongoDB
  mongoose
   .connect(process.env.MONGO_URI)
   .then(() => console.log("Connected to MongoDB"))
   .catch((err) => console.error("MongoDB connection error:", err));

// Helper for consistent success responses
function ok(res, message, data = null) {
  return res.status(200).json({ message, data });
}

// Basic health check
app.get("/", (req, res) => {
  res.status(200).json({ message: "Lab 15 server is running" });
});

// ====================== REGISTER ======================
app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || typeof email !== "string" || email.trim() === "" ||
        !password || typeof password !== "string" || password.trim() === "") {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: "An account with that email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, passwordHash });

    return res.status(201).json({
      message: "User registered successfully",
      data: { userId: user._id, email: user.email }
    });
  } catch (err) {
    console.error("🔥 REGISTER ERROR:", err);
    return res.status(500).json({ error: "Server error during registration" });
  }
});

// ====================== LOGIN ======================
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || typeof email !== "string" || email.trim() === "" ||
        !password || typeof password !== "string" || password.trim() === "") {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    return ok(res, "Login successful", { token });
  } catch (err) {
    console.error("🔥 LOGIN ERROR:", err);   // ← This will print the REAL problem
    return res.status(500).json({ error: "Server error during login" });
  }
});

app.use("/entries", requireAuth, entryRoutes);

// ====================== PROTECTED PROFILE ======================
app.get("/profile", requireAuth, async (req, res) => {
  return ok(res, "You are authenticated", { userId: req.userId, email: req.email });
});

// Temporary test route for Failure Test 5 (invalid id / not found)
app.get("/items/:id", requireAuth, (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "Invalid id format" });
  }
  return res.status(404).json({ error: "Item not found" });
});

const logger = require("./middleware/logger");
app.use(logger);


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
