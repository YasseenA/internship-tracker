(() => {
  const host = location.hostname;
  const url = location.href;
  let company = '';
  let title = '';
  let description = '';
  let source = '';

  if (host.includes('greenhouse.io')) {
    source = 'greenhouse';
    title =
      document.querySelector('.app-title')?.textContent?.trim() ||
      document.querySelector('h1')?.textContent?.trim() ||
      '';
    company =
      document.querySelector('.company-name')?.textContent?.trim() ||
      document.querySelector('[class*="company"]')?.textContent?.trim() ||
      '';
    if (!company) {
      const meta = document.querySelector('meta[property="og:title"]');
      if (meta) {
        const parts = meta.content.split(' at ');
        if (parts.length > 1) company = parts[parts.length - 1].trim();
      }
    }
    const descEl =
      document.querySelector('#content') ||
      document.querySelector('.job-post-content') ||
      document.querySelector('[class*="job_description"]') ||
      document.querySelector('.content');
    description = descEl?.innerText?.trim() || '';
  } else if (host.includes('lever.co')) {
    source = 'lever';
    title =
      document.querySelector('.posting-headline h2')?.textContent?.trim() ||
      document.querySelector('h2')?.textContent?.trim() ||
      '';
    const pathParts = location.pathname.split('/').filter(Boolean);
    company = pathParts[0] || '';
    company = company
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    const sections = document.querySelectorAll('.section.page-centered');
    const textParts = [];
    sections.forEach((s) => {
      const text = s.innerText?.trim();
      if (text) textParts.push(text);
    });
    description = textParts.join('\n\n');
  }

  if (title || company) {
    chrome.storage.local.set({
      scrapedJob: {
        company,
        title,
        description: description.slice(0, 5000),
        url,
        source,
        scrapedAt: Date.now(),
      },
    });
  }
})();
