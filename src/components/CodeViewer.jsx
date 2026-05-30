import React, { useState, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Check, Copy, Download, Play, Edit2, Save, Sparkles } from 'lucide-react';

export default function CodeViewer({ code, onCodeChange, onAiModify, onRunTest, isRunningTest }) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editableCode, setEditableCode] = useState(code);
  const [modifyInstruction, setModifyInstruction] = useState('');

  useEffect(() => {
    setEditableCode(code);
  }, [code]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'GeneratedTest.java';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleToggleEdit = () => {
    if (isEditing) {
      onCodeChange(editableCode); // Save changes to parent
    }
    setIsEditing(!isEditing);
  };

  if (!code) return null;

  return (
    <div className="code-viewer-container">
      <div className="code-viewer-header">
        <span className="file-name">GeneratedTest.java</span>
        <div className="code-actions">
          <button onClick={handleToggleEdit} className="action-btn">
            {isEditing ? <Save size={14} /> : <Edit2 size={14} />}
            {isEditing ? 'Save' : 'Edit'}
          </button>
          <button onClick={handleCopy} className="action-btn">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button onClick={handleDownload} className="action-btn">
            <Download size={14} />
            Download
          </button>
          <button onClick={onRunTest} disabled={isRunningTest} className="action-btn run-btn">
            {isRunningTest ? (
              <div className="loading-spinner"></div>
            ) : (
              <Play size={14} fill="currentColor" />
            )}
            {isRunningTest ? 'Running...' : 'Run Test'}
          </button>
        </div>
      </div>
      
      {!isEditing && (
        <div className="ai-modify-bar">
          <Sparkles size={16} color="#8b5cf6" />
          <input 
            type="text"
            placeholder="Ask AI to modify this code (e.g. 'Add a 5 second wait here')..."
            value={modifyInstruction}
            onChange={(e) => setModifyInstruction(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && modifyInstruction.trim()) {
                onAiModify(modifyInstruction);
                setModifyInstruction('');
              }
            }}
          />
        </div>
      )}
      
      {isEditing ? (
        <textarea
          value={editableCode}
          onChange={(e) => setEditableCode(e.target.value)}
          className="code-editor-textarea"
          spellCheck="false"
        />
      ) : (
        <SyntaxHighlighter
          language="java"
          style={vscDarkPlus}
          customStyle={{ margin: 0, borderRadius: '0 0 12px 12px', fontSize: '14px' }}
        >
          {editableCode}
        </SyntaxHighlighter>
      )}
    </div>
  );
}
