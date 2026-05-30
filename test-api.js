import { GoogleGenerativeAI } from '@google/generative-ai';

async function test() {
  // Read from .env if available, or replace this string
  const apiKey = process.env.VITE_GEMINI_API_KEY || "YOUR_API_KEY";
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    console.log(data.models.map(m => m.name).join('\n'));
  } catch (error) {
    console.error("ERROR:", error.message);
  }
}
test();
