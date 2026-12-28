/* What's new. Newest entry FIRST. version = semver string (also the key for the unseen badge),
   date = ISO YYYY-MM-DD. Item type: feature | update | correction | content.
   Optional per item: href (an in-app '#/...' link) shown as "Open". Add an entry for every release,
   then bump APP_META.version, VERSION in sw.js, and "Latest version" in the footer / README. */
window.APP_CHANGELOG = [
  {
    version: '1.2.1',
    date: '2026-12-28',
    title: 'Clock-out after a 24-hour duty',
    items: [
      { type: 'correction', text: 'A 24-hour duty now ends at 5:00 PM whenever the next day is a weekday, even if that day is your day off. It ends at 8:00 AM only when the next day is a Saturday or Sunday. Days already added keep their old times: open the day in Schedule to change one.', href: '#/schedule' },
      { type: 'correction', text: 'Wallpaper: the words On call no longer appear with nothing after them on days when no consultant is on call.', href: '#/wallpaper' }
    ]
  },
  {
    version: '1.2.0',
    date: '2026-12-28',
    title: 'Consultants on every duty day, and on call',
    items: [
      { type: 'feature', text: 'On call: consultants marked on call in the roster are now shown on the wallpaper, in Schedule and in the review, after the consultants on duty.', href: '#/import' },
      { type: 'update', text: 'Consultants are now listed on your 8-hour and activity days too, without ticking a box. Untick the box in the review to list them on 24-hour and 16-hour days only.', href: '#/import' },
      { type: 'update', text: 'Residents on duty with you are listed on your 24-hour and 16-hour days only.', href: '#/import' },
      { type: 'feature', text: 'Edit a day: a new Consultants on call box, to correct the list when someone was on leave.', href: '#/schedule' }
    ]
  },
  {
    version: '1.1.0',
    date: '2026-12-28',
    title: 'Monthly roster screenshots',
    items: [
      { type: 'feature', text: 'Roster screenshot: choose a screenshot of the monthly table with one row per doctor, and the app reads your row by colour on your phone, without Claude.', href: '#/import' },
      { type: 'feature', text: 'Check before adding: your row is enlarged under the dates, every day can be tapped to correct it, and the total is shown beside the Total column.', href: '#/import' },
      { type: 'feature', text: 'Duty mates and consultants: 24-hour and 16-hour days list the residents on duty with you and every consultant on duty, with their hours.', href: '#/import' },
      { type: 'update', text: 'Duty types: 8 hours, 16 hours, 24 hours and Activity, in the colours of the roster.', href: '#/schedule' },
      { type: 'update', text: 'Hours: 7:00 AM to 5:00 PM for 8 hours. A 24-hour duty starts at 8:00 AM on Saturday and Sunday, and ends at 8:00 AM before a weekend or a day off.', href: '#/wallpaper' },
      { type: 'update', text: 'Wallpaper title: the line after your name now starts as First year.', href: '#/wallpaper' }
    ]
  },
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
