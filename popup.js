document.addEventListener("DOMContentLoaded", async () => {
  const toggleBtn = document.getElementById("toggleBtn");
  const statusText = document.getElementById("statusText");

  const { isMonitoring } = await chrome.storage.local.get("isMonitoring");
  updateUI(!!isMonitoring);

  toggleBtn.addEventListener("click", async () => {
    const { isMonitoring: currentState } = await chrome.storage.local.get("isMonitoring");
    const newState = !currentState;

    chrome.runtime.sendMessage({ action: "toggleMonitoring", status: newState }, (response) => {
      if (response && response.success) {
        updateUI(newState);
      }
    });
  });

  function updateUI(active) {
    statusText.innerText = `Status: ${active ? "Monitoring" : "Inactive"}`;
    toggleBtn.innerText = active ? "Stop Monitoring" : "Start Monitoring";
  }
});