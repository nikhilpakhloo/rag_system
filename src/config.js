import "dotenv/config";

export const config ={
    googleApiKey: (process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY)?.trim(),
  pineconeApiKey: process.env.PINECONE_API_KEY?.trim(),
  pineconeIndex:
  process.env.PINECONE_INDEX ?? process.env.PINECONE_INDEX_NAME,
  pineconeNamespace: process.env.PINECONE_NAMESPACE ?? "default",
  googleModel: process.env.GOOGLE_MODEL ?? "gemini-2.5-flash-lite",
  embeddingModel: process.env.EMBEDDING_MODEL ?? "gemini-embedding-001",
  embeddingDimensions: Number(process.env.EMBEDDING_DIMENSIONS ?? 1024),
};

export function validateConfig() {
  const missing = [];

  if (!config.googleApiKey) missing.push("GEMINI_API_KEY (or GOOGLE_API_KEY)");
  if (!config.pineconeApiKey) missing.push("PINECONE_API_KEY");
  if (!config.pineconeIndex) {
    missing.push("PINECONE_INDEX_NAME (or PINECONE_INDEX)");
  }
  if (!Number.isInteger(config.embeddingDimensions) || config.embeddingDimensions < 1) {
    throw new Error("EMBEDDING_DIMENSIONS must be a positive integer.");
  }

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }

}
