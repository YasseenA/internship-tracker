chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['interntracker_api_url'], (result) => {
    if (!result.interntracker_api_url) {
      chrome.storage.local.set({ interntracker_api_url: 'http://localhost:3000' });
    }
  });
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_AUTH') {
    chrome.storage.local.get(['interntracker_token'], (result) => {
      sendResponse({ token: result.interntracker_token || null });
    });
    return true;
  }
});
