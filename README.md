# 🤖 AI-Powered Selenium Generator & Executor

A modern, full-stack web application that leverages Google's **Gemini AI** to instantly generate, modify, and execute robust Java Selenium automation scripts based on simple natural language prompts.

## ✨ Key Features

- **Natural Language to Code:** Simply type what you want to test (e.g., *"Login to demo site and verify the dashboard"*), and the AI instantly generates a complete, production-ready Java Selenium script.
- **Interactive Code Editor:** Features a built-in, syntax-highlighted code editor. You can write your own tests from scratch, edit AI-generated code, or ask the AI to modify specific parts of your code on the fly.
- **One-Click Execution Engine:** Run your Selenium tests directly from the browser! The built-in Node.js backend seamlessly compiles your Java code and executes it using an embedded Maven engine.
- **Interactive Graphical Reports:** Automatically tracks every browser action (clicks, navigation, text input) and generates a beautiful, interactive **ExtentReport**. View the report directly in the app or download it as an HTML file.
- **Multi-Framework Support:** Dynamically supports both **TestNG** and **JUnit 5**, intelligently configuring the testing environment based on the AI's output.
- **Premium UI/UX:** Built with React and Vite, featuring a sleek, responsive, glassmorphism design with an elegant animated ambient mesh gradient background.

## 🛠️ Technology Stack

- **Frontend:** React.js, Vite, Vanilla CSS3, Lucide-React
- **Backend:** Node.js, Express.js, Child Processes
- **AI Integration:** Google Generative AI (Gemini 3.5 Flash)
- **Execution Engine:** Java (JDK), Apache Maven, Selenium WebDriver
- **Reporting:** ExtentReports 5

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- Java Development Kit (JDK 11 or higher) installed
- Chrome or Edge browser installed

### Setup

1. **Clone the repository**
   \`\`\`bash
   git clone https://github.com/Uditkumar889/selenium-generator.git
   cd selenium-generator
   \`\`\`

2. **Configure your API Key**
   Create a `.env` file in the root directory and add your Google Gemini API key:
   \`\`\`env
   VITE_GEMINI_API_KEY=your_actual_api_key_here
   \`\`\`

3. **Install Dependencies**
   \`\`\`bash
   npm install
   cd backend && npm install
   cd ..
   \`\`\`

4. **Start the Application**
   Run the development environment (starts both the React frontend and Node backend):
   \`\`\`bash
   npm run dev
   \`\`\`

## 🔒 Security Note
This project securely handles API keys using environment variables. The `.env` file is explicitly ignored in the `.gitignore` to prevent accidental credential leakage. Ensure you never commit your raw API key to version control.
