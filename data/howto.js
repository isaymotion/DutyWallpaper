/* How to Use: this app's own guide topics and tour steps. Shared topics (menu, Aa, backup, offline, install, updates) come from js/tour.js.
   Replace the "start" topic with 3 to 6 tasks people do in this app. Format and writing rules: app-howto-tour skill.
   Test after any change: python scripts/check_howto.py <app> (same skill). */
window.HOWTO = {
  prefix: 'dw:v1:',
  quick: ['around', 'add', 'events', 'save', 'display', 'backup'],
  topics: [
    {
      id: 'add', title: 'Add your duties from the roster', summary: 'Use a screenshot or paste the table',
      body: ['For the monthly roster with one row per doctor, open **Add schedule**, check the month, and tap **Choose screenshot**. The colours are read on your phone: blue is 24 hours, purple 16, red 8, yellow other activities.', 'Your row is shown enlarged under the dates. Compare every day with the picture, tap a day to correct it, and check that the total matches the Total column. Then tap **Add to my schedule**.', 'Put the names of the table in **Names in the table**, one per line, once. The app then lists the residents on 24 or 16 hours with you, and the consultants on duty and on call on each of your duty days.', 'Open **Notes under the table** and type or paste the Notes/Remarks lines of the month, one per line, such as Jan 8-10: Residency Bootcamp, and the On-Call lines such as Jan 2 - Dr. Santos. On iPhone you can copy the writing from the screenshot in Photos: press and hold it, tap Select All, then Copy. Your yellow days are then named, holidays are added as events, and the consultants named in the On-Call list are shown as on call on those days only.', 'Open **My posts for the year** and type your own row of the yearly posts table, a line for each month, such as Jan 2027: Wards. For a month split in two, put the dates in brackets: Feb 2027: OPU (1-14), ER/Triage (15-28). Each duty day you add then shows its post. **Put my posts on the days already saved** writes them on the duty days already in your schedule.', 'The app cannot tell on call from leave by itself, because both are writing in a white cell. The cells it is not sure of are shown enlarged under **On call or leave?** Remove the tick from any that say leave.', '**Make roster pictures** cuts three small pictures from your screenshot: your row, your row with everyone on shift on your 24-hour duties, and the same with only those dates. Tick **Count my 16-hour duties too** to include those. Tap **Save all 3 pictures** to keep them.', 'The last screenshot is kept on this device with your corrections. At the top of **Add schedule**, **Open it again** brings it back and **Delete it** removes it. It is not in the backup file.', 'For the weekly table with Pre-duty, Duty and From duty rows, copy the cells from Google Sheets and paste them, or use a photo with Claude.'],
      tour: [
        { quick: true, at: '#/import', target: '#im-name', title: 'Your surname', text: 'Type it as it appears in the table, so the app can find your row.' },
        { quick: true, at: '#/import', target: '#gr-month', title: 'Month of the table', text: 'Choose the month the roster is for, then choose the screenshot.' },
        { at: '#/import', target: '#gr-nm', title: 'Names in the table', text: 'List the names once, top to bottom, to see who is on duty with you.' },
        { at: '#/import', target: '#gr-ps', title: 'My posts for the year', text: 'Type your post for each month once. Each duty day then shows it.' },
        { at: '#/import', target: '#im-text', title: 'Weekly table', text: 'Copy the cells from Google Sheets, starting at column A, and paste them here.' }
      ]
    },
    {
      id: 'events', title: 'Edit a day or add an event', summary: 'Didactics, exams, changes',
      body: ['Open **Schedule** and tap a day. Change the duty, post, time or names, and add up to two events such as didactics or a case presentation.', 'Changes are saved as you type.'],
      tour: [
        { quick: true, at: '#/schedule', target: '.dayrow', title: 'Tap a day', text: 'Change the duty there, or add didactics, exams and other events.' },
        { at: '#/schedule', target: '#w-start', title: 'Choose the dates', text: 'Pick the first day and how many days go on the wallpaper.' }
      ]
    },
    {
      id: 'save', title: 'Save the wallpaper', summary: 'Put it on your lock screen',
      body: ['Open **Wallpaper**, check the preview and tap **Save picture**. You can also press and hold the picture and save it to Photos.', 'On iPhone, open the picture in Photos, tap Share, then **Use as Wallpaper**. If the clock covers the table, raise **Space for the clock and widgets**.', 'For a tablet, choose it under **Phone or tablet**. The picture is made **Sideways**, wide like the tablet on its side, with a column for each day. On an iPad the table keeps clear of the widgets down the left; move **Space on the left for widgets** to fit yours, or to 0 if you have none. Choose **Upright** if you hold the tablet that way. **Both ways** makes a square picture that reads upright and sideways, with a smaller table. When you set the picture as wallpaper, keep it centred and do not zoom. **4 weeks on one picture** shows a calendar instead of one week.', 'To make many pictures in one go, open **Several pictures at once**, choose **The next 4 weeks**, tick your other devices, and tap **Make the pictures**, then **Save all**. Weeks with no duties entered are left out. Your phone does not change its wallpaper by itself: set the new picture each week.'],
      tour: [
        { quick: true, at: '#/wallpaper', target: '#wp-save', title: 'Save the picture', text: 'Then set it as your lock screen from Photos.' },
        { at: '#/wallpaper', target: '#c-top', optional: true, title: 'Room for the clock', text: 'Move this if the clock or your widgets cover the table.' },
        { at: '#/wallpaper', target: '#c-phone', optional: true, title: 'Phone or tablet', text: 'Choose your device. Tablets are at the end of the list.' },
        { at: '#/wallpaper', target: '#b-go', optional: true, title: 'Several at once', text: 'Makes the pictures for the next 4 weeks and for the devices you tick, to save together.' }
      ]
    }
  ]
};
