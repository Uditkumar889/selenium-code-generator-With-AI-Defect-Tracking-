import React, { useState, useEffect } from 'react';
import PromptInput from './components/PromptInput';
import CodeViewer from './components/CodeViewer';
import ReportViewer from './components/ReportViewer';
import { generateSeleniumCode, modifySeleniumCode } from './services/aiService';
import './App.css';
import { Bot, Sparkles, Code2, Edit2 } from 'lucide-react';

function App() {
  const [generatedCode, setGeneratedCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  
  // Execution state
  const [isRunningTest, setIsRunningTest] = useState(false);
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
        document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
      });
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleGenerate = async (prompt, framework, browser) => {
    setIsGenerating(true);
    setError('');
    setGeneratedCode('');
    setReportData(null);
    try {
      const code = await generateSeleniumCode(prompt, framework, browser);
      setGeneratedCode(code);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAiModify = async (instruction) => {
    setIsGenerating(true);
    setError('');
    try {
      const code = await modifySeleniumCode(instruction, generatedCode);
      setGeneratedCode(code);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRunTest = async () => {
    setIsRunningTest(true);
    setReportData(null);
    try {
      const response = await fetch('http://localhost:3000/run-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: generatedCode })
      });
      const data = await response.json();
      setReportData(data); // { success, report, logs, error }
    } catch (err) {
      setReportData({ error: 'Failed to connect to execution backend. Is the server running on port 3000?' });
    } finally {
      setIsRunningTest(false);
    }
  };

  const handleWriteCustom = () => {
    setGeneratedCode(`import org.openqa.selenium.*;
import org.openqa.selenium.chrome.ChromeDriver;
import org.testng.annotations.Test;
import com.aventstack.extentreports.ExtentReports;
import com.aventstack.extentreports.ExtentTest;
import com.aventstack.extentreports.reporter.ExtentSparkReporter;

public class GeneratedTest {
    @Test
    public void myCustomTest() {
        ExtentSparkReporter spark = new ExtentSparkReporter("target/extent-reports/report.html");
        ExtentReports extent = new ExtentReports();
        extent.attachReporter(spark);
        
        ExtentTest test = extent.createTest("Custom Execution");

        WebDriver driver = new ChromeDriver();
        try {
            test.info("Opening Chrome browser");
            driver.get("https://google.com");
            test.info("Navigated to google.com");
            
            // Write your custom test logic here...
            
            test.pass("Test completed successfully");
        } catch (Exception e) {
            test.fail("Test failed: " + e.getMessage());
            throw e;
        } finally {
            driver.quit();
            extent.flush();
        }
    }
}`);
  };

  return (
    <div className="app-container">
      <div className="cursor-dot"></div>
      <header className="app-header">
        <div className="logo-container">
          <div className="logo-icon"><Bot size={36} color="white" /></div>
          <h1>Selenium Code Generator</h1>
        </div>
        <p className="subtitle">Convert natural language into precise Java Selenium scripts instantly.</p>
      </header>

      <main className="main-content">
        <div className="card prompt-card">
          <h2><Sparkles size={20} color="#8b5cf6" /> Describe your test</h2>
          <PromptInput onGenerate={handleGenerate} isGenerating={isGenerating} />
          {error && <div className="error-message">{error}</div>}
        </div>

        <div className="card code-card" style={{ position: 'relative' }}>
          <h2><Code2 size={20} color="#3b82f6" /> Generated Java Code</h2>
          {isGenerating ? (
            <div className="generation-progress-container">
              <div className="skeleton-loader">
                <div className="skeleton-line" style={{width: '60%'}}></div>
                <div className="skeleton-line" style={{width: '80%'}}></div>
                <div className="skeleton-line" style={{width: '40%'}}></div>
                <div className="skeleton-line" style={{width: '90%'}}></div>
                <div className="skeleton-line" style={{width: '70%'}}></div>
              </div>
              <div className="progress-bar-wrapper">
                <div className="progress-bar"></div>
              </div>
              <p className="generation-text">AI is engineering your test script...</p>
            </div>
          ) : generatedCode ? (
            <CodeViewer 
              code={generatedCode} 
              onCodeChange={setGeneratedCode}
              onAiModify={handleAiModify}
              onRunTest={handleRunTest} 
              isRunningTest={isRunningTest} 
            />
          ) : (
            <div className="empty-state">
              <Code2 size={48} color="rgba(255,255,255,0.08)" />
              <p>Your generated code will appear here.</p>
              <button onClick={handleWriteCustom} className="action-btn" style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.1)' }}>
                <Edit2 size={16} /> Write Custom Code
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Report Modal */}
      {reportData && (
        <ReportViewer 
          reportUrl={reportData.reportUrl} 
          logs={reportData.logs} 
          onClose={() => setReportData(null)} 
        />
      )}
      
      {/* Backend error notification */}
      {reportData?.error && !reportData.report && (
        <div className="error-message fixed-bottom">
          <strong>Execution Error: </strong> {reportData.error}
        </div>
      )}
    </div>
  );
}

export default App;
