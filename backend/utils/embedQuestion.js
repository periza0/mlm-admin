const { GoogleGenAI } = require("@google/genai");

const EMBEDDING_MODEL = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-2";

function createError(code) {
  const error = new Error(code);
  error.code = code;
  return error;
}

async function embedQuestion(question) {
  if (!question || typeof question !== "string" || !question.trim()) {
    throw createError("INVALID_QUESTION");
  }
  if (!process.env.GEMINI_API_KEY) {
    throw createError("GEMINI_NOT_CONFIGURED");
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { timeout: 15_000 },
    });
    const response = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: `task: question answering | query: ${question.trim()}`,
    });
    const embedding = response.embeddings?.[0]?.values;

    if (!Array.isArray(embedding) || !embedding.length || !embedding.every(Number.isFinite)) {
      throw createError("INVALID_EMBEDDING_RESPONSE");
    }
    return embedding;
  } catch (error) {
    if (error.code) throw error;
    throw createError("QUESTION_EMBEDDING_FAILED");
  }
}

module.exports = embedQuestion;
