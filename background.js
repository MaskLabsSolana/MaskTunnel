// background.js

// 🔐 Your proxy details (HTTP mode)
const PROXY_HOST = "45.159.126.141";
const PROXY_PORT = 64480;        // HTTP port
const PROXY_SCHEME = "http";     // or "socks5" + 64481 if you switch later

// 🔐 Auth credentials (baked into the extension)
const PROXY_USERNAME = "eKe3sv91y";
const PROXY_PASSWORD = "76VWyA64Z";

// Track whether tunnel is active
let isProxyEnabled = false;

// Enable the proxy
async function enableMaskTunnel() {
  const config = {
    mode: "fixed_servers",
    rules: {
      singleProxy: {
        scheme: PROXY_SCHEME,
        host: PROXY_HOST,
        port: PROXY_PORT
      },
      bypassList: [
        "<local>",
        "localhost",
        "127.0.0.1",
        "chrome://*",
        "chrome-extension://*"
      ]
    }
  };

  return new Promise((resolve) => {
    chrome.proxy.settings.set(
      { value: config, scope: "regular" },
      () => {
        if (chrome.runtime.lastError) {
          console.error("Mask Tunnel: Failed to set proxy", chrome.runtime.lastError);
          resolve({ success: false, error: chrome.runtime.lastError.message });
        } else {
          console.log("Mask Tunnel: Proxy enabled", config);
          isProxyEnabled = true;
          chrome.storage.sync.set({ maskTunnelEnabled: true });
          resolve({ success: true });
        }
      }
    );
  });
}

// Disable the proxy (restore system settings)
async function disableMaskTunnel() {
  return new Promise((resolve) => {
    chrome.proxy.settings.clear({ scope: "regular" }, () => {
      if (chrome.runtime.lastError) {
        console.error("Mask Tunnel: Failed to clear proxy", chrome.runtime.lastError);
        resolve({ success: false, error: chrome.runtime.lastError.message });
      } else {
        console.log("Mask Tunnel: Proxy disabled");
        isProxyEnabled = false;
        chrome.storage.sync.set({ maskTunnelEnabled: false });
        resolve({ success: true });
      }
    });
  });
}

// Auto-reapply on browser startup if it was ON
chrome.runtime.onStartup.addListener(() => {
  chrome.storage.sync.get({ maskTunnelEnabled: false }, (data) => {
    if (data.maskTunnelEnabled) {
      enableMaskTunnel();
    }
  });
});

// Handle messages from popup (Connect / Disconnect)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "ENABLE_PROXY") {
    enableMaskTunnel().then(sendResponse);
    return true; // async
  }

  if (message.type === "DISABLE_PROXY") {
    disableMaskTunnel().then(sendResponse);
    return true; // async
  }
});

// 🔑 Automatically supply proxy credentials (no user prompt)
chrome.webRequest.onAuthRequired.addListener(
  (details, asyncCallback) => {
    // Only handle proxy auth when our tunnel is enabled
    if (!details.isProxy || !isProxyEnabled) {
      asyncCallback({});
      return;
    }

    console.log("Mask Tunnel: Supplying proxy credentials");

    asyncCallback({
      authCredentials: {
        username: PROXY_USERNAME,
        password: PROXY_PASSWORD
      }
    });
  },
  { urls: ["<all_urls>"] },
  ["asyncBlocking"]
);
