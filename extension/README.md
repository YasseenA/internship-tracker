# InternTracker Chrome Extension

Save Greenhouse and Lever job postings directly to your InternTracker pipeline.

## How it works

1. Navigate to a job posting on **Greenhouse** (`boards.greenhouse.io`) or **Lever** (`jobs.lever.co`).
2. The content script automatically scrapes the job title, company name, and description.
3. Click the InternTracker toolbar icon to open the popup with fields pre-filled.
4. Edit anything if needed, then click **Save to Tracker** to create a Bookmarked application.

## Setup

### 1. Generate icons

Chrome requires PNG icons. Run the generator (needs the `canvas` npm package):

```bash
cd extension
npm install canvas
node generate-icons.js
```

If you don't want to install `canvas`, create your own 16x16, 48x48, and 128x128 PNG files in `extension/icons/`. Running the script without `canvas` will produce SVG placeholders you can convert manually.

### 2. Load the extension in Chrome

1. Open Chrome and go to `chrome://extensions`.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Select the `extension/` folder from this project.
5. The InternTracker icon should appear in your toolbar. Pin it for easy access.

### 3. Connect to your app

1. Make sure your Next.js dev server is running (`npm run dev` from the project root).
2. Log in to InternTracker at `http://localhost:3000`.
3. Click the extension icon, then the gear icon to open Settings.
4. Set the **App URL** to `http://localhost:3000` (or your deployed URL).
5. For the **Auth Token**, open your browser DevTools on the InternTracker app and run:

```js
// Find your Supabase project ref in your .env (the subdomain of your Supabase URL)
// Example: if NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
// then the key is sb-abcdefgh-auth-token

const key = Object.keys(localStorage).find(k => k.startsWith('sb-') && k.endsWith('-auth-token'));
JSON.parse(localStorage.getItem(key)).access_token;
```

6. Paste the token into the extension settings and click **Save Settings**.

### 4. Test it

1. Go to any Greenhouse or Lever job posting page.
2. Click the extension icon -- the job details should be pre-filled.
3. Click **Save to Tracker** -- the application should appear in your tracker as Bookmarked.

## Supported job boards

| Board | URL pattern | Scraped fields |
|-------|-----------|---------------|
| Greenhouse | `boards.greenhouse.io/*/jobs/*` | Job title, company name, full description |
| Lever | `jobs.lever.co/*` | Job title, company name (from URL), description sections |

## Notes

- The auth token expires periodically. If saves start failing with 401 errors, grab a fresh token.
- Scraped job data is stored in `chrome.storage.local` and considered stale after 30 minutes.
- The extension calls `POST /api/applications` on your app with a Bearer token. This endpoint also works with cookie auth from the main app.
- For production use, replace the token-paste flow with a proper OAuth redirect to `/callback`.
