import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "dotenv";
import { errorHandler } from "./middleware/error.middleware.js";
import routes from "./routes/index.js";
import { connectDB } from "./database/connection.js";
import syncDatabase from "./database/sync.js";
import seedDatabase, { ensureBookingDefaults } from "./database/seed.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables
config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve uploaded files (case documents, lawyer verification files) so the
// frontend can link to them directly as VITE_API_URL + "/" + storedPath
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Welcome route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Digital Court & Legal Service Platform API",
    version: "1.0.0",
  });
});

// API Routes
app.use("/api/v1", routes);

// Global error handler
app.use(errorHandler);

// Handle 404 routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Database connection and server startup
const startServer = async () => {
  try {
    app.listen(PORT, async () => {
      await connectDB();
      await syncDatabase();
      if (process.env.NODE_ENV === "development") {
        await seedDatabase();
      }
      await ensureBookingDefaults();
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to connect to the database:", error);
    process.exit(1);
  }
};

startServer();

export default app;
