import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PineconeStore } from "@langchain/pinecone";
import readlineSync from "readline-sync";

import { embeddings } from "./embeddings.js";
import { pineconeIndex } from "./pinecone.js";
import { config, validateConfig } from "./config.js";

export async function askQuestion(question) {
  validateConfig();

  const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
    pineconeIndex,
  });
  const relevantDocs = await vectorStore.similaritySearch(question, 4);

  if (relevantDocs.length === 0) {
    return "Hello, Ask me about the Book";
  }

  const context = relevantDocs
    .map((doc) => doc.pageContent)
    .join("\n\n");

  const model = new ChatGoogleGenerativeAI({
    apiKey: config.googleApiKey,
    model: config.googleModel,
    temperature: 0.2,
  });
  try {
    const response = await model.invoke(`
      Answer the question using only the PDF context below.
      If the answer is not in the context, say "Hello, Ask me about the Book."

Context:
${context}

Question: ${question}
`);

    return typeof response.content === "string"
      ? response.content
      : JSON.stringify(response.content);
  } catch (error) {
    if (!error.message.includes("429")) {
      throw error;
    }

    return [
      "Gemini generation quota is unavailable. Here are the most relevant PDF passages:",
      ...relevantDocs.map((doc, index) => {
        const page =
          doc.metadata?.loc?.pageNumber ?? doc.metadata?.page ?? "unknown";
        return `\n[Passage ${index + 1}, page ${page}]\n${doc.pageContent}`;
      }),
    ].join("\n");
  }
}

export async function startQuestionLoop() {
  console.log('Ask questions about the PDF. Type "exit" to stop.');

  while (true) {
    const question = readlineSync.question("\nQuestion: ").trim();

    if (question.toLowerCase() === "exit") {
      console.log("Goodbye.");
      return;
    }

    if (!question) {
      console.log("Please enter a question.");
      continue;
    }

    try {
      const answer = await askQuestion(question);
      console.log(`\nAnswer: ${answer}`);
    } catch (error) {
      console.error(`\nUnable to answer the question: ${error.message}`);
    }
  }
}
