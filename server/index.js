import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  // readyState 1 means connected
  res.json({ ok: true, mongo: mongoose.connection.readyState === 1 });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("Mongo error:", err.message));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Express on http://localhost:${PORT}`));