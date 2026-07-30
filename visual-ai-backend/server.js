const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Create folder to store incoming screenshots
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Enable CORS and increase body size limit to handle base64 image strings
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Ingestion endpoint
app.post('/v1/telemetry', (req, res) => {
  try {
    const { timestamp, tabId, url, title, screenshotBase64 } = req.body;

    if (!screenshotBase64) {
      return res.status(400).json({ error: 'Missing screenshotBase64 payload' });
    }

    console.log(`[${timestamp}] Tab ${tabId} | Title: "${title}" | URL: ${url}`);

    // Strip data URL prefix and save image to disk
    const base64Data = screenshotBase64.replace(/^data:image\/jpeg;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    const filename = `frame_${Date.now()}_tab${tabId}.jpg`;
    const filePath = path.join(UPLOADS_DIR, filename);

    fs.writeFileSync(filePath, buffer);
    console.log(`  └─ Saved frame to: ${filePath}`);

    return res.status(200).json({
      success: true,
      message: 'Telemetry recorded',
      filename: filename
    });

  } catch (error) {
    console.error('Error processing telemetry:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Telemetry Server running on http://localhost:${PORT}`);
  console.log(`📸 Images saved to: ${UPLOADS_DIR}`);
});