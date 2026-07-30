const BACKEND_ENDPOINT = "http://localhost:3000/v1/telemetry";

chrome.runtime.onInstalled.addListener(() => {
  // Set alarm interval (~10s)
  chrome.alarms.create("visualMonitorAlarm", { periodInMinutes: 0.16 });
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "visualMonitorAlarm") {
    const { isMonitoring } = await chrome.storage.local.get("isMonitoring");
    if (isMonitoring) {
      await captureAndIngest();
    }
  }
});

async function captureAndIngest() {
  try {
    // 1. Get current active tab
    const [activeTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });

    // Skip restricted chrome:// or system pages, or if no tab is active
    if (!activeTab || !activeTab.id || !activeTab.url || activeTab.url.startsWith("chrome://") || activeTab.url.startsWith("edge://") || activeTab.url.startsWith("about:")) {
      return;
    }

    // 2. Capture tab image
    const dataUrl = await chrome.tabs.captureVisibleTab(activeTab.windowId, {
      format: "jpeg",
      quality: 60
    });

    if (!dataUrl) {
      console.warn("captureVisibleTab returned empty string. Ensure the browser window is active.");
      return;
    }

    const payload = {
      timestamp: new Date().toISOString(),
      tabId: activeTab.id,
      url: activeTab.url,
      title: activeTab.title || "",
      screenshotBase64: dataUrl
    };

    // 3. Post to backend
    const response = await fetch(BACKEND_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      console.error(`Backend returned status ${response.status}: ${response.statusText}`);
    }

  } catch (error) {
    console.error("Monitoring capture failed:", error);
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "toggleMonitoring") {
    chrome.storage.local.set({ isMonitoring: message.status }, () => {
      sendResponse({ success: true, status: message.status });
    });
    return true;
  }
});