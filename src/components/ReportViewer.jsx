import React from 'react';
import { FileBarChart, X, Download } from 'lucide-react';

export default function ReportViewer({ reportUrl, logs, onClose }) {
  if (!reportUrl && !logs) return null;

  const handleDownload = async () => {
    if (reportUrl) {
      try {
        const response = await fetch(reportUrl);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'TestExecutionReport.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error("Failed to download report", err);
      }
    }
  };

  return (
    <div className="report-modal-overlay">
      <div className="report-modal">
        <div className="report-header">
          <h2><FileBarChart size={20} color="#3b82f6" /> Test Execution Report</h2>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {reportUrl && (
              <button onClick={handleDownload} className="action-btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}>
                <Download size={14} /> Download Report
              </button>
            )}
            <button onClick={onClose} className="close-btn"><X size={20} /></button>
          </div>
        </div>
        <div className="report-content">
          {reportUrl ? (
            <iframe 
              src={reportUrl} 
              title="Test Report"
              className="report-iframe"
            />
          ) : (
            <div className="logs-viewer">
              <h3>Compilation / Execution Logs (Report generation failed)</h3>
              <pre>{logs}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
