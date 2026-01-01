require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const connectDB = require("./utils/db");

const authRoutes = require("./routes/auth");
const propertyRoutes = require("./routes/properties");
const bookingRoutes = require("./routes/bookings");
const reviewRoutes = require("./routes/reviews");
const uploadRoutes = require("./routes/uploads");
const studentRoutes = require("./routes/students");
// const chatRoutes = require('./routes/chats'); // removed chat system

const app = express();

// Security & parsing
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        "default-src": ["'self'", "https:"],
        "img-src": ["'self'", "data:", "blob:", "https:", "*"],
        "script-src": ["'self'", "https:", "'unsafe-inline'"],
        "script-src-attr": ["'self'", "'unsafe-inline'", "'unsafe-hashes'"],
        "style-src": ["'self'", "https:", "'unsafe-inline'"],
        "font-src": ["'self'", "https:", "data:"],
        "connect-src": ["'self'", "http://localhost:4000", "https:"],
      },
    },
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// CORS
const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",")
  : [];
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true); // allow mobile apps / curl
      if (
        corsOrigins.length === 0 ||
        corsOrigins.includes(origin) ||
        origin.startsWith("http://localhost")
      )
        return cb(null, true);
      return cb(null, true); // in dev allow all
    },
    credentials: true,
  })
);

// Logs
app.use(morgan("dev"));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/memberships", require("./routes/memberships"));
app.use("/api/students", studentRoutes);
// app.use('/api/chats', chatRoutes); // removed chat system

// Health
app.get("/api/health", (req, res) =>
  res.json({ ok: true, time: new Date().toISOString() })
);

// Serve static frontend
const publicDir = path.resolve(__dirname, "../../");
app.use(express.static(publicDir));

const PORT = process.env.PORT || 4000;
connectDB()
  .then(() => {
    app.listen(PORT, () =>
      console.log(`Rentify API running http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("Failed to connect DB", err);
    process.exit(1);
  });
