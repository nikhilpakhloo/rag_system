import { startQuestionLoop } from "./ask.js";

startQuestionLoop().catch((error) => {
  console.error("Unable to start the question prompt:", error.message);
  process.exitCode = 1;
});
