document.addEventListener("DOMContentLoaded", () => {
  const copyAllBtn = document.getElementById("copy-all");
  const copyCurrentWindowBtn = document.getElementById("copy-current-window");
  const includeTitlesCheckbox = document.getElementById("include-titles");
  const tabCountEl = document.querySelector(".tab-count");
  const tabListEl = document.getElementById("tab-list");
  const toastEl = document.getElementById("toast");

  let allTabs = [];

  // Load all tabs on popup open
  chrome.tabs.query({}, (tabs) => {
    allTabs = tabs;
    tabCountEl.textContent = `${tabs.length} open tab${tabs.length !== 1 ? "s" : ""}`;
    renderTabList(tabs);
  });

  // Copy all tabs
  copyAllBtn.addEventListener("click", () => {
    chrome.tabs.query({}, (tabs) => {
      const text = formatTabs(tabs);
      copyToClipboard(text, tabs.length);
    });
  });

  // Copy current window tabs only
  copyCurrentWindowBtn.addEventListener("click", () => {
    chrome.tabs.query({ currentWindow: true }, (tabs) => {
      const text = formatTabs(tabs);
      copyToClipboard(text, tabs.length);
    });
  });

  function formatTabs(tabs) {
    const includeTitles = includeTitlesCheckbox.checked;
    return tabs
      .map((tab) => {
        if (includeTitles) {
          return `${tab.title}\n${tab.url}`;
        }
        return tab.url;
      })
      .join("\n");
  }

  function copyToClipboard(text, count) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`✅ Copied ${count} link${count !== 1 ? "s" : ""}!`);
    }).catch(() => {
      // Fallback for older browsers
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      showToast(`✅ Copied ${count} link${count !== 1 ? "s" : ""}!`);
    });
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 2000);
  }

  function renderTabList(tabs) {
    tabListEl.innerHTML = "";
    tabs.forEach((tab) => {
      const item = document.createElement("div");
      item.className = "tab-item";

      const favicon = document.createElement("img");
      favicon.className = "tab-favicon";
      favicon.src = tab.favIconUrl || "icons/icon16.png";
      favicon.onerror = () => { favicon.src = "icons/icon16.png"; };

      const info = document.createElement("div");
      info.className = "tab-info";

      const title = document.createElement("div");
      title.className = "tab-title";
      title.textContent = tab.title || "Untitled";

      const url = document.createElement("div");
      url.className = "tab-url";
      url.textContent = tab.url;

      info.appendChild(title);
      info.appendChild(url);
      item.appendChild(favicon);
      item.appendChild(info);
      tabListEl.appendChild(item);
    });
  }
});
