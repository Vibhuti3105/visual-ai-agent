const BACKEND_ENDPOINT = "https://api.yourdomain.com/v1/telemetry"; // Replace with your endpoint

chrome.runtime.onInstalled.addListener(() => {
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
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab || !activeTab.id || activeTab.url.startsWith("chrome://")) {
      return;
    }

    const dataUrl = await chrome.tabs.captureVisibleTab(activeTab.windowId, { format: "jpeg", quality: 60 });

    const payload = {
      timestamp: new Date().toISOString(),
      tabId: activeTab.id,
      url: activeTab.url,
      title: activeTab.title,
      screenshotBase64: dataUrl
    };

    await fetch(BACKEND_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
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