const tools = new Map([
  ['chatgpt.com', 'ChatGPT'],
  ['chat.openai.com', 'ChatGPT'],
  ['claude.ai', 'Claude'],
  ['gemini.google.com', 'Gemini'],
  ['midjourney.com', 'Midjourney'],
  ['www.midjourney.com', 'Midjourney'],
  ['cursor.com', 'Cursor'],
  ['github.com', 'GitHub Copilot'],
]);

// Only inspect the tab the user explicitly opened us on. Never store the URL.
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
  const host = tab.url?.startsWith('https://') ? new URL(tab.url).hostname : '';
  chrome.storage.session.set({ ['tool-' + tab.windowId]: tools.get(host) || '' });
});
