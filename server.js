const dotenv = require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const userRoute = require("./routes/userRoute");
const projectRoute = require("./routes/projectRoute");
const videoRoute = require("./routes/videoRoute");
const contactRoute = require("./routes/contactRoute");
const blogRoute = require("./routes/blogRoute");
const certificateRoute = require("./routes/certificateRoute");
const taskRoute = require("./routes/taskRoute");
const assignmentRoute = require("./routes/assignmentRoute");
const errorHandler = require("./middleWare/errorMiddleware");
const cors = require('cors');
const cookieParser = require("cookie-parser");
const path = require("path");
const cloudinary = require("cloudinary").v2;
const passport = require('passport');
const session = require('express-session');


const app = express();
const PORT = process.env.PORT || 5000;
const mongoUri = process.env.MONGODB_URI || process.env.DATABASE;
app.locals.maintenanceMode = false;


const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "https://alsaaeid-ellithy.vercel.app",
];

// Middlewares
app.use((req, res, next) => {
  if (!app.locals.maintenanceMode) {
    return next();
  }

  const requestOrigin = req.headers.origin;
  if (requestOrigin) {
    res.setHeader("Access-Control-Allow-Origin", requestOrigin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, PUT, OPTIONS");

  if (req.path.startsWith("/api/")) {
    return res.status(503).json({
      maintenance: true,
      message: "Service temporarily under maintenance",
    });
  }

  const frontendUrl = process.env.FRONTEND_URL || "https://alsaaeid-ellithy.vercel.app";
  return res.redirect(302, `${frontendUrl}/maintenance`);
});

app.use(cookieParser());
app.use(session({ secret: process.env.JWT_SECRET, resave: false, saveUninitialized: true }));
app.use(passport.initialize());
app.use(passport.session());
app.use(express.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.indexOf(origin) !== -1 || origin.endsWith(".vercel.app")) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  credentials: true,
}));

app.options("*", cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.indexOf(origin) !== -1 || origin.endsWith(".vercel.app")) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  credentials: true,
}));

app.use(express.json()); // This makes sure Express can parse JSON bodies
// Routes Middleware
app.use("/api/users", userRoute);
app.use("/api/projects", projectRoute);
app.use("/api/contactus", contactRoute);
app.use("/api/videos", videoRoute);
app.use("/api/blogs", blogRoute);
app.use("/api/certificates", certificateRoute);
app.use("/api/tasks", taskRoute);
app.use("/api/assignments", assignmentRoute);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api", (req, res) => {
  const requestOrigin = req.headers.origin;
  if (requestOrigin) {
    res.setHeader("Access-Control-Allow-Origin", requestOrigin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, PUT, OPTIONS");

  return res.status(503).json({
    maintenance: true,
    message: "Service temporarily under maintenance",
  });
});



cloudinary.config({
  cloud_name : process.env.CLOUD_NAME,//process.env.CLOUDINARY_NAME
  api_key    : process.env.CLOUD_API_KEY,//process.env.CLOUDINARY_API_KEY
  api_secret : process.env.CLOUD_API_SECRET,//process.env.CLOUDINARY_API_SECRET
});



// Routes
app.get("*", (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE'); // If needed
  res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type'); // If needed
  res.setHeader('Access-Control-Allow-Credentials', true); // If needed
  // Add Content Security Policy header
  res.setHeader('Content-Security-Policy', "frame-ancestors 'self' https://www.google.com;");
  res.send("Home Page");
});

// Error Middleware
app.use(errorHandler);
mongoose.set('strictQuery', true);

const connectDatabase = async () => {
  if (!mongoUri) {
    console.warn("No MongoDB URI configured. Set MONGODB_URI or DATABASE before starting the server.");
    app.locals.maintenanceMode = true;
    return;
  }

  try {
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      minPoolSize: 2,
      maxPoolSize: 10,
    });
    console.log("MongoDB connected");
  } catch (err) {
    console.error("Database connection error:", err.message || err);
    console.error("If this is MongoDB Atlas, make sure the current IP address is whitelisted and the URI credentials are valid.");
    app.locals.maintenanceMode = true;
  }
};

app.listen(PORT, () => {
  console.log(`Server Running on port ${PORT}`);
});

connectDatabase();