/* What's new. Newest entry FIRST. version = semver string (also the key for the unseen badge),
   date = ISO YYYY-MM-DD. Item type: feature | update | correction | content.
   Optional per item: href (an in-app '#/...' link) shown as "Open". Add an entry for every release,
   then bump APP_META.version, VERSION in sw.js, and "Latest version" in the footer / README. */
window.APP_CHANGELOG = [
  {
    version: '1.7.0',
    date: '2026-12-30',
    title: 'My posts for the year',
    items: [
      { type: 'feature', text: 'My posts for the year: in Add schedule, type your own row of the yearly posts table, a line for each month, such as "Jan 2027: Wards". Every duty day you add from a roster screenshot then shows its post, for example 8H DUTY (Wards).', href: '#/import' },
      { type: 'feature', text: 'A month split in two is read with its dates in brackets, such as "Feb 2027: OPU (1-14), ER/Triage (15-28)". The review of the screenshot shows your post for that month before you add it.', href: '#/import' },
      { type: 'feature', text: 'Put my posts on the days already saved: writes the post on duty days that are already in your schedule. Days off and other activities are left as they are.', href: '#/import' },
      { type: 'update', text: 'On tablets held sideways, a post that does not fit beside the duty goes on its own line under it, so both stay large enough to read.' }
    ]
  },
  {
    version: '1.6.0',
    date: '2026-12-29',
    title: 'On call or leave, and the last screenshot kept',
    items: [
      { type: 'feature', text: 'On call or leave? In the review of a roster screenshot, each consultant cell that has writing but no colour is shown enlarged with a tick box. Remove the tick if it is leave, and that consultant is not shown as on call.', href: '#/import' },
      { type: 'feature', text: 'The last roster screenshot is kept on this device with your corrections, so you can open it again and make the roster pictures later. It is not sent anywhere and is not in the backup file. Delete it removes it.', href: '#/import' },
      { type: 'feature', text: 'Count my 16-hour duties too: a tick box above Make roster pictures.', href: '#/import' },
      { type: 'update', text: 'On tablets, a long activity or holiday name now goes on two or three lines and is no longer cut. PPMH or MMWGH at the start of an activity is left out there, because the heading already says it.' }
    ]
  },
  {
    version: '1.5.0',
    date: '2026-12-29',
    title: 'Pictures of the roster',
    items: [
      { type: 'feature', text: 'After the app reads your roster screenshot, Make roster pictures cuts three smaller pictures from it, with nothing redrawn: your row under the heading and the day numbers; your row with the rows of everyone on shift on your 24-hour duties; and the same rows with only the dates of those duties. Save all saves them together.', href: '#/import' },
      { type: 'update', text: 'Who counts for these pictures: residents on 24 or 16 hours on the date of your 24-hour duty, and consultants on duty or on call that date. Your 8-hour and activity days do not count. Why each person is in the picture is listed under them.' }
    ]
  },
  {
    version: '1.4.2',
    date: '2026-12-28',
    title: 'iPad sideways: a panel for your widgets',
    items: [
      { type: 'update', text: 'iPad held sideways: the lock screen widgets now have their own rounded panel down the left, and the table is a matching card beside it, instead of a black strip. Space on the left for widgets makes the panel wider or narrower; at 0 it is gone and the table fills the whole width.', href: '#/wallpaper' }
    ]
  },
  {
    version: '1.4.1',
    date: '2026-12-28',
    title: 'Tablet pictures are made sideways',
    items: [
      { type: 'update', text: 'Tablet wallpapers are now made Sideways (landscape), in the shape of the tablet\u2019s screen, instead of a square. A square picture chosen before is changed to Sideways once. Upright and Both ways are still under You hold the tablet.', href: '#/wallpaper' },
      { type: 'update', text: 'iPad held sideways: the table now sits to the right of the lock screen widgets, under the clock and above the Focus name. A new slider, Space on the left for widgets, moves it.', href: '#/wallpaper' },
      { type: 'update', text: 'Redmi Pad 2 9.7: a little more space for the clock, so the heading starts under it.', href: '#/wallpaper' }
    ]
  },
  {
    version: '1.4.0',
    date: '2026-12-28',
    title: 'Notes under the table: activities, holidays, on call',
    items: [
      { type: 'feature', text: 'Add schedule: a new box, Notes under the table. Type or paste the Notes/Remarks lines of the month. Your yellow days are then named, for example a bootcamp or a convention, without typing each one.', href: '#/import' },
      { type: 'feature', text: 'A holiday in the notes is added to that day as an event.', href: '#/import' },
      { type: 'correction', text: 'On call now follows the On-Call list in the notes. A consultant named there is shown as on call on the listed days only, so leave is no longer shown as on call. A consultant not named there is still read from the picture.', href: '#/import' },
      { type: 'update', text: 'Consultants on another activity (yellow) are now grouped after the consultants on duty, as Activity: followed by the surnames. A new box in the review leaves them out.', href: '#/import' }
    ]
  },
  {
    version: '1.3.0',
    date: '2026-12-28',
    title: 'Tablets, 4 weeks at once, all your devices',
    items: [
      { type: 'feature', text: 'Tablets: the wallpaper can now be made for an iPad, a Redmi Pad 2 9.7 and other tablets. Choose it under Phone or tablet. On a tablet the consultants have a column of their own.', href: '#/wallpaper' },
      { type: 'feature', text: 'Both ways, Upright or Sideways: a tablet turns, so choose how you hold it. Both ways makes a square picture that reads upright and sideways; the preview shows each.', href: '#/wallpaper' },
      { type: 'feature', text: '4 weeks on one picture, for tablets: a calendar of your duties, who you are with and your events.', href: '#/wallpaper' },
      { type: 'feature', text: 'Several pictures at once: make the pictures for the next 4 weeks, and for all your devices, then save them together. Weeks with no duties entered are left out.', href: '#/wallpaper' },
      { type: 'update', text: 'The second line of the wallpaper heading now reads MMWGH PPMH, without 3rd Batch. Change it under Text on the Wallpaper screen.', href: '#/wallpaper' },
      { type: 'update', text: 'Roster screenshot: a consultant on a yellow day (another activity) is now listed, as the surname followed by act.', href: '#/import' }
    ]
  },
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
