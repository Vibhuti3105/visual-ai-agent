# Visual AI Browser Monitor

A Manifest V3 Chrome Extension and Express backend built to continuously monitor, capture, and ingest browser activity frames along with metadata for automated analysis.

---

##  Project Architecture

This repository is structured as a monorepo containing both the extension frontend and the telemetry backend server:

```text
visual-ai-agent/
├── background.js           # Manifest V3 service worker (capture loop & host API calls)
├── manifest.json           # Extension config, permissions, and host patterns
├── popup.html              # Extension toggle control panel UI
├── popup.js                # UI logic for enabling/disabling capture intervals
└── visual-ai-backend/      # Telemetry intake server
    ├── server.js           # Express endpoint handling image frame payloads & disk storage
    └── package.json        # Server dependencies (Express, CORS, Body-Parser)
```

---

##  Features

- **Continuous Tab Capture:** Captures active browser tab screenshot frames at configurable intervals using Chrome's `captureVisibleTab` API.
- **Rich Telemetry Metadata:** Packs every captured frame with contextual metadata including page title, URL, and high-precision ISO timestamps.
- **Local Frame Ingestion:** Posts Base64 visual payloads directly to a dedicated local backend server.
- **On-Disk Persistence:** Backend automatically processes intake payloads and saves visual telemetry (`.jpg` files) inside the `uploads/` directory with unique timestamps.
- **User Control UI:** Simple popup interface to start or stop the monitoring agent on demand.

---

##  Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- Google Chrome Browser

---

### 1. Start the Backend Server

Navigate to the backend directory and install dependencies:

```bash
cd visual-ai-backend
npm install
```

Start the Express intake server:

```bash
node server.js
```

The server will run on `http://localhost:3000` (or your configured port) and will automatically create an `uploads/` folder for saved frames.

---

### 2. Load the Chrome Extension

1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** using the toggle switch in the top-right corner.
3. Click **Load unpacked**.
4. Select the `visual-ai-agent` directory from this repository.
5. Click on the extension icon in your Chrome toolbar and toggle the agent **ON**.

---

##  API Endpoint

### `POST /api/telemetry`

Accepts JSON telemetry payloads sent from the service worker.

**Sample Request Body:**

```json
{
  "image": "data:image/jpeg;base64,...",
  "url": "https://example.com",
  "title": "Example Domain",
  "timestamp": "2026-07-31T01:58:10.000Z"
}
```

**Response:**

```json
{
  "status": "success",
  "message": "Telemetry frame received and stored successfully"
}
```

---

## Tech Stack

- **Extension:** JavaScript (ES6+), Chrome Extension Manifest V3, Chrome Alarms API, Chrome Tabs API.
- **Backend:** Node.js, Express.js, CORS middleware, Body-Parser.
- **Storage:** Local file system directory (`uploads/`).