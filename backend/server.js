const cors = require("cors");
const express = require("express");

require("dotenv").config();
const connectDB = require("./config/db");
const authRoutes = require(
  "./routes/authroutes"
);
const achievementRoutes = require(
  "./routes/achroutes"
);
const uploadroutes = require(
  "./routes/uploadroutes"
);
const requireAuth = require("./middleware/requireAuth");
const galleryRoutes = require(
  "./routes/galleryroutes"
);
const generateAnswer = require("./utils/generateAnswer");
const retrieveKnowledge = require("./utils/retrieveKnowledge");
const embedQuestion = require("./utils/embedQuestion");
const chatRateLimit = require("./middleware/chatRateLimit");
const app = express();
app.use(cors());
app.use(express.json({ limit: "20kb" }));

app.post("/api/chat", chatRateLimit, async (req, res) => {
  const question = typeof req.body?.question === "string"
    ? req.body.question.trim()
    : "";

  if (!question) {
    return res.status(400).json({ error: "Please provide a question." });
  }

  if (question.length > 1200) {
    return res.status(400).json({
      error: "Please keep your question under 1,200 characters.",
    });
  }

  try {
    const questionEmbedding = await embedQuestion(question);
    const retrieved = retrieveKnowledge(question, questionEmbedding, 3);
    const answer = await generateAnswer(
      question,
      retrieved.fixedFacts,
      retrieved.matches
    );

    return res.json({ question, answer });
  } catch (error) {
    // Do not log secrets or the visitor's question.
    console.error("Chat request failed:", error.code || "CHAT_REQUEST_FAILED");
    return res.status(error.code ? 503 : 500).json({
      error: "Sorry, I couldn't process your question right now.",
    });
  }
});

const requireDB = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB connection error:", error);
    res.status(500).json({
      message: "Database connection failed",
    });
  }
};

app.use(requireDB);

app.use("/api/upload", requireAuth, uploadroutes);

app.use(
  "/api/ach",
  achievementRoutes
);
app.use(
  "/api/gallery",
  galleryRoutes
);
app.use(
  "/api/auth",
  authRoutes
);

const PORT = process.env.PORT || 8000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
