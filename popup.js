// popup.js

const statusBadge = document.getElementById("statusBadge");
const toggleButton = document.getElementById("toggleButton");
const infoMessage = document.getElementById("infoMessage");
const routeChip = document.querySelector(".mt-chip");
const pillToggles = document.querySelectorAll("[data-pill-toggle]");

function setUIEnabled(enabled) {
  if (enabled) {
    statusBadge.textContent = "Connected";
    statusBadge.classList.remove("mt-badge-off");
    statusBadge.classList.add("mt-badge-on");

    toggleButton.classList.remove("mt-off");
    toggleButton.classList.add("mt-on");
    toggleButton.querySelector(".mt-toggle-text").textContent = "Tap to disconnect";
  } else {
    statusBadge.textContent = "Disconnected";
    statusBadge.classList.add("mt-badge-off");
    statusBadge.classList.remove("mt-badge-on");

    toggleButton.classList.add("mt-off");
    toggleButton.classList.remove("mt-on");
    toggleButton.querySelector(".mt-toggle-text").textContent = "Tap to connect";
  }

  if (routeChip) {
    routeChip.textContent = enabled ? "US proxy active" : "US proxy idle";
    routeChip.classList.toggle("mt-chip-live", enabled);
    routeChip.classList.toggle("mt-chip-idle", !enabled);
  }
}

function showMessage(msg, isError = false) {
  infoMessage.textContent = msg || "";
  infoMessage.classList.toggle("mt-error", !!isError);
}

// Load state when popup opens
chrome.storage.sync.get({ maskTunnelEnabled: false }, (data) => {
  setUIEnabled(data.maskTunnelEnabled);
});

// Handle toggle click
toggleButton.addEventListener("click", () => {
  const isCurrentlyOn = toggleButton.classList.contains("mt-on");
  showMessage("");

  if (isCurrentlyOn) {
    chrome.runtime.sendMessage({ type: "DISABLE_PROXY" }, (response) => {
      if (response && response.success) {
        setUIEnabled(false);
        showMessage("Tunnel disabled.");
      } else {
        showMessage(response?.error || "Failed to disable proxy.", true);
      }
    });
  } else {
    chrome.runtime.sendMessage({ type: "ENABLE_PROXY" }, (response) => {
      if (response && response.success) {
        setUIEnabled(true);
        showMessage("Tunnel active.");
      } else {
        showMessage(response?.error || "Failed to enable proxy.", true);
      }
    });
  }
});

pillToggles.forEach((pill) => {
  pill.addEventListener("click", () => {
    const isActive = pill.getAttribute("aria-pressed") === "true";
    const nextState = !isActive;
    pill.setAttribute("aria-pressed", String(nextState));
    pill.classList.toggle("is-active", nextState);

    const statusLabel = pill.querySelector(".mt-pill-status");
    if (statusLabel) {
      statusLabel.textContent = nextState ? "ON" : "OFF";
    }
  });
});
