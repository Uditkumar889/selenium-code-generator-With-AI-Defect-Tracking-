import React, { useState } from 'react';
import { Send, Settings2, Zap } from 'lucide-react';

export default function PromptInput({ onGenerate, isGenerating }) {
  const [prompt, setPrompt] = useState('');
  const [framework, setFramework] = useState('TestNG');
  const [browser, setBrowser] = useState('Chrome');

  const templates = [
    "Standard Login Flow",
    "Search and Click First Result",
    "Fill Registration Form"
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() && !isGenerating) {
      onGenerate(prompt, framework, browser);
    }
  };

  return (
    <div className="prompt-container">
      <div className="config-panel">
        <div className="config-header">
          <Settings2 size={16} color="var(--primary)" />
          <span>Test Configuration</span>
        </div>
        <div className="config-options">
          <div className="config-group">
            <label>Framework</label>
            <select value={framework} onChange={(e) => setFramework(e.target.value)}>
              <option value="TestNG">TestNG</option>
              <option value="JUnit">JUnit 5</option>
              <option value="Plain Java">Plain Java (main)</option>
            </select>
          </div>
          <div className="config-group">
            <label>Browser</label>
            <select value={browser} onChange={(e) => setBrowser(e.target.value)}>
              <option value="Chrome">Chrome</option>
              <option value="Firefox">Firefox</option>
              <option value="Edge">Edge</option>
            </select>
          </div>
        </div>
      </div>

      <div className="templates-panel">
        <div className="templates-header">
          <Zap size={14} color="#eab308" />
          <span>Quick Templates:</span>
        </div>
        <div className="templates-list">
          {templates.map((temp) => (
            <button 
              key={temp} 
              className="template-chip" 
              onClick={() => setPrompt(temp)}
            >
              {temp}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="prompt-form">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the test steps... e.g. 'Go to login page, enter admin and password, click submit'"
          rows="5"
          disabled={isGenerating}
          className="prompt-textarea"
        />
        <button type="submit" disabled={isGenerating || !prompt.trim()} className="generate-btn">
          {isGenerating ? (
            <div className="loading-dots">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </div>
          ) : (
            <>
              <span>Generate Code</span>
              <Send size={18} />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
