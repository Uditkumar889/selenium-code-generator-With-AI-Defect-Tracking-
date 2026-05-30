const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const { exec } = require('child_process');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve the reports directory statically
app.use('/reports', express.static(path.join(__dirname, 'target', 'extent-reports')));

app.post('/run-test', async (req, res) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ error: "No code provided" });
  }

  try {
    // Ensure directory exists
    const javaDir = path.join(__dirname, 'src', 'test', 'java');
    await fs.mkdir(javaDir, { recursive: true });

    // Write code to file
    const filePath = path.join(javaDir, 'GeneratedTest.java');
    await fs.writeFile(filePath, code, 'utf-8');

    // Dynamically write pom.xml based on the framework used
    const isTestNG = code.includes('org.testng');
    const pomXml = `<?xml version="1.0" encoding="UTF-8"?>
<project>
    <modelVersion>4.0.0</modelVersion>
    <groupId>com.seleniumgen</groupId>
    <artifactId>test-runner</artifactId>
    <version>1.0-SNAPSHOT</version>
    <properties>
        <maven.compiler.source>11</maven.compiler.source>
        <maven.compiler.target>11</maven.compiler.target>
    </properties>
    <dependencies>
        <dependency>
            <groupId>org.seleniumhq.selenium</groupId>
            <artifactId>selenium-java</artifactId>
            <version>4.20.0</version>
        </dependency>
        <dependency>
            <groupId>com.aventstack</groupId>
            <artifactId>extentreports</artifactId>
            <version>5.1.1</version>
        </dependency>
        ${isTestNG ? `
        <dependency>
            <groupId>org.testng</groupId>
            <artifactId>testng</artifactId>
            <version>7.10.1</version>
            <scope>test</scope>
        </dependency>
        ` : `
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter-api</artifactId>
            <version>5.10.2</version>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter-engine</artifactId>
            <version>5.10.2</version>
            <scope>test</scope>
        </dependency>
        `}
    </dependencies>
</project>`;
    await fs.writeFile(path.join(__dirname, 'pom.xml'), pomXml, 'utf-8');

    // Run maven test
    console.log("Running maven test...");
    exec('".\\apache-maven-3.9.6\\bin\\mvn.cmd" test', { cwd: __dirname }, async (error, stdout, stderr) => {
      console.log("Maven finished.");
      const reportPath = path.join(__dirname, 'target', 'extent-reports', 'report.html');
      try {
        // Just verify the file exists
        await fs.access(reportPath);
        res.json({ success: true, logs: stdout, reportUrl: `http://localhost:3000/reports/report.html?t=${Date.now()}` });
      } catch (readError) {
        const allLogs = stdout + "\n" + stderr;
        const filteredLogs = allLogs
          .split('\n')
          .filter(line => !line.includes('Downloading from central:') && 
                          !line.includes('Downloaded from central:') && 
                          !line.startsWith('Progress (1):') &&
                          !line.trim().match(/^[\s]*$/))
          .join('\n');
          
        res.status(500).json({ 
          error: "Failed to generate report. The Java code likely has compilation errors.",
          logs: filteredLogs
        });
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Backend execution engine running on port ${PORT}`));
