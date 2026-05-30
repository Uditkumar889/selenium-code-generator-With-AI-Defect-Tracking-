import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize with the API key from environment variables
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "YOUR_API_KEY";
const genAI = new GoogleGenerativeAI(apiKey);

export async function generateSeleniumCode(prompt, framework, browser) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    
    let frameworkContext = "";
    if (framework === "JUnit") {
      frameworkContext = "Wrap the code using JUnit 5 annotations (@Test, @BeforeEach, @AfterEach).";
    } else if (framework === "TestNG") {
      frameworkContext = "Wrap the code using TestNG annotations (@Test, @BeforeMethod, @AfterMethod).";
    } else {
      frameworkContext = "Write the code as a standard Java class with a public static void main method.";
    }

    let browserContext = `Initialize the Selenium WebDriver for ${browser}.`;

    const systemPrompt = `You are an expert QA automation engineer. The user will give you a natural language instruction. You must return ONLY valid Java Selenium code that accomplishes their task. 
    
Constraint 1: ${frameworkContext}
Constraint 2: ${browserContext}
Constraint 3: The class name MUST be EXACTLY 'GeneratedTest' (public class GeneratedTest).
Constraint 4: You MUST use 'com.aventstack.extentreports.ExtentReports' to generate an HTML report at exactly 'target/extent-reports/report.html'. You MUST create an ExtentTest instance (e.g., ExtentTest test = extent.createTest("Execution");) and use it to log EVERY single Selenium action (e.g., test.info("Opening browser"); test.info("Clicking submit"); test.pass("Verified")). Catch exceptions to log failures (test.fail) to the report before throwing them.

Do not include markdown code block syntax (like \`\`\`java) in the output, just the raw code. If you must use markdown, I will strip it. Return ONLY the Java code, no explanations. Make sure it includes all necessary imports.`;
    
    const result = await model.generateContent(`${systemPrompt}\n\nUser Instruction:\n${prompt}`);
    const response = await result.response;
    let text = response.text();
    
    // Strip markdown formatting if the model includes it
    if (text.startsWith('```')) {
      const lines = text.split('\n');
      if (lines[0].startsWith('```')) lines.shift();
      if (lines[lines.length - 1].startsWith('```')) lines.pop();
      text = lines.join('\n');
    }
    
    return text.trim();
  } catch (error) {
    console.error("Error generating code:", error);
    throw new Error("Failed to generate code. Please check your API key and try again.");
  }
}

export async function modifySeleniumCode(instruction, existingCode) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    const systemPrompt = `You are an expert QA automation engineer. The user will provide existing Java Selenium code and an instruction to modify it.
You MUST return the complete, modified Java code. 
Constraint: Maintain the class name 'GeneratedTest'. 
Constraint: Do not remove ExtentReports logic unless explicitly asked.
Do not include markdown code block syntax (like \`\`\`java) in the output, just the raw code. If you must use markdown, I will strip it. Return ONLY the Java code, no explanations.`;

    const prompt = `${systemPrompt}\n\nExisting Code:\n${existingCode}\n\nUser Instruction:\n${instruction}`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    if (text.startsWith('```')) {
      const lines = text.split('\n');
      if (lines[0].startsWith('```')) lines.shift();
      if (lines[lines.length - 1].startsWith('```')) lines.pop();
      text = lines.join('\n');
    }
    
    return text.trim();
  } catch (error) {
    console.error("Error modifying code:", error);
    throw new Error("Failed to modify code. Please try again.");
  }
}
