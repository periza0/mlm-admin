const fs = require("fs");
const path = require("path");
const selectFixedFacts = require("./selectFixedFacts");

const embeddingsPath = path.join(__dirname, "../data/embeddings.json");
const records = fs.existsSync(embeddingsPath)
  ? JSON.parse(fs.readFileSync(embeddingsPath, "utf8"))
  : [];

function isEmbedding(vector) {
  return Array.isArray(vector) && vector.length > 0 && vector.every(Number.isFinite);
}

function cosineSimilarity(a, b) {
  if (!isEmbedding(a) || !isEmbedding(b) || a.length !== b.length) return null;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let index = 0; index < a.length; index += 1) {
    dot += a[index] * b[index];
    normA += a[index] ** 2;
    normB += b[index] ** 2;
  }
  return normA && normB ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0;
}

function retrieveKnowledge(question, questionEmbedding, topK = 3) {
  if (!records.length) {
    const error = new Error("EMBEDDINGS_NOT_GENERATED");
    error.code = "EMBEDDINGS_NOT_GENERATED";
    throw error;
  }
  const matches = records.map((record) => {
    const score = cosineSimilarity(questionEmbedding, record.embedding);
    if (score === null) {
      const error = new Error("EMBEDDING_DIMENSION_MISMATCH");
      error.code = "EMBEDDING_DIMENSION_MISMATCH";
      throw error;
    }
    return { id: record.id, title: record.title, text: record.text, score };
  }).sort((a, b) => b.score - a.score).slice(0, topK);

  return { fixedFacts: selectFixedFacts(question), matches };
}

module.exports = retrieveKnowledge;
