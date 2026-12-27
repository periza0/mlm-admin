require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { GoogleGenAI } = require("@google/genai");
const knowledgeBase = require("./data/knowledgeBase");

const model = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-2";
const output = path.join(__dirname, "data", "embeddings.json");

async function generateEmbeddings() {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is missing. Add it to backend/.env first.");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const records = [];
  for (const chunk of knowledgeBase) {
    const response = await ai.models.embedContent({
      model,
      contents: `task: question answering | document: ${chunk.title}\n${chunk.text}`,
    });
    const embedding = response.embeddings?.[0]?.values;
    if (!Array.isArray(embedding) || !embedding.length) throw new Error(`No embedding returned for ${chunk.title}.`);
    records.push({ ...chunk, embedding });
    console.log(`Generated: ${chunk.title} (${embedding.length} dimensions)`);
  }
  fs.writeFileSync(`${output}.tmp`, `${JSON.stringify(records, null, 2)}\n`);
  fs.renameSync(`${output}.tmp`, output);
  console.log(`All ${records.length} embeddings were generated with ${model}.`);
}

generateEmbeddings().catch((error) => { console.error("Embedding generation failed:", error.message); process.exitCode = 1; });
