const $ = (id) => document.getElementById(id);

const settingsPanel = $('settings-panel');
const loginPrompt = $('login-prompt');
const noJob = $('no-job');
const jobForm = $('job-form');
const settingsToggle = $('settings-toggle');
const saveSettingsBtn = $('save-settings');
const saveBtn = $('save-btn');
const settingsMsg = $('settings-msg');
const saveMsg = $('save-msg');
const sourceBadge = $('source-badge');

let settingsOpen = false;

function hideAll() {
  settingsPanel.classList.add('hidden');
  loginPrompt.classList.add('hidden');
  noJob.classList.add('hidden');
  jobForm.classList.add('hidden');
}

function showMsg(el, text, type) {
  el.textContent = text;
  el.className = 'msg ' + type;
}

settingsToggle.addEventListener('click', () => {
  settingsOpen = !settingsOpen;
  if (settingsOpen) {
    hideAll();
    settingsPanel.classList.remove('hidden');
    chrome.storage.local.get(['interntracker_api_url', 'interntracker_token'], (r) => {
      $('api-url').value = r.interntracker_api_url || 'http://localhost:3000';
      $('auth-token').value = r.interntracker_token || '';
    });
  } else {
    init();
  }
});

saveSettingsBtn.addEventListener('click', () => {
  const apiUrl = $('api-url').value.trim().replace(/\/+$/, '');
  const token = $('auth-token').value.trim();

  if (!apiUrl) {
    showMsg(settingsMsg, 'App URL is required', 'error');
    return;
  }
  if (!token) {
    showMsg(settingsMsg, 'Auth token is required', 'error');
    return;
  }

  chrome.storage.local.set(
    { interntracker_api_url: apiUrl, interntracker_token: token },
    () => {
      showMsg(settingsMsg, 'Settings saved', 'success');
      setTimeout(() => {
        settingsOpen = false;
        init();
      }, 800);
    }
  );
});

saveBtn.addEventListener('click', async () => {
  const company = $('company').value.trim();
  const role = $('role').value.trim();
  const description = $('description').value.trim();
  const sourceUrl = $('source-url').value;

  if (!company || !role) {
    showMsg(saveMsg, 'Company and role are required', 'error');
    return;
  }

  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';
  saveMsg.textContent = '';

  const { interntracker_api_url: apiUrl, interntracker_token: token } =
    await chrome.storage.local.get(['interntracker_api_url', 'interntracker_token']);

  try {
    const res = await fetch(`${apiUrl}/api/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        company_name: company,
        role_title: role,
        source_url: sourceUrl || null,
        job_description: description || null,
        status: 'bookmarked',
      }),
    });

    if (res.ok) {
      showMsg(saveMsg, 'Saved to your tracker!', 'success');
      saveBtn.textContent = 'Saved';
      chrome.storage.local.remove('scrapedJob');
    } else {
      const body = await res.json().catch(() => ({}));
      showMsg(saveMsg, body.error || `Failed (${res.status})`, 'error');
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save to Tracker';
    }
  } catch (err) {
    showMsg(saveMsg, 'Network error -- is your app running?', 'error');
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save to Tracker';
  }
});

function init() {
  hideAll();
  settingsMsg.textContent = '';
  saveMsg.textContent = '';
  saveBtn.disabled = false;
  saveBtn.textContent = 'Save to Tracker';

  chrome.storage.local.get(
    ['interntracker_token', 'interntracker_api_url', 'scrapedJob'],
    (result) => {
      const hasAuth = result.interntracker_token && result.interntracker_api_url;

      if (!hasAuth) {
        loginPrompt.classList.remove('hidden');
        return;
      }

      const job = result.scrapedJob;
      const isStale = job && Date.now() - job.scrapedAt > 30 * 60 * 1000;

      if (!job || isStale) {
        noJob.classList.remove('hidden');
        return;
      }

      $('company').value = job.company || '';
      $('role').value = job.title || '';
      $('description').value = job.description || '';
      $('source-url').value = job.url || '';

      if (job.source) {
        sourceBadge.textContent = job.source === 'greenhouse' ? 'Greenhouse' : 'Lever';
        sourceBadge.className = 'source-badge ' + job.source;
      } else {
        sourceBadge.className = 'source-badge hidden';
      }

      jobForm.classList.remove('hidden');
    }
  );
}

init();
