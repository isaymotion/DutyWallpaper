/* What's new. Newest entry FIRST. version = semver string (also the key for the unseen badge),
   date = ISO YYYY-MM-DD. Item type: feature | update | correction | content.
   Optional per item: href (an in-app '#/...' link) shown as "Open". Add an entry for every release,
   then bump APP_META.version, VERSION in sw.js, and "Latest version" in the footer / README. */
window.APP_CHANGELOG = [
  {
    version: '1.0.0',
    date: '2026-12-26',
    title: 'First release',
    items: [
      { type: 'feature', text: 'Paste the duty table from Google Sheets or Excel and it finds your duties and who you are with.', href: '#/import' },
      { type: 'feature', text: 'Read a photo or screenshot of the table with Claude.', href: '#/import' },
      { type: 'feature', text: 'Save a colour-coded wallpaper sized for iPhone 14 Pro Max and other phones, with room for the clock.', href: '#/wallpaper' }
    ]
  }
];
