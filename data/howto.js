/* How to Use: this app's own guide topics and tour steps. Shared topics (menu, Aa, backup, offline, install, updates) come from js/tour.js.
   Replace the "start" topic with 3 to 6 tasks people do in this app. Format and writing rules: app-howto-tour skill.
   Test after any change: python scripts/check_howto.py <app> (same skill). */
window.HOWTO = {
  prefix: 'dw:v1:',
  quick: ['around', 'add', 'events', 'save', 'display', 'backup'],
  topics: [
    {
      id: 'add', title: 'Add your duties from the table', summary: 'Paste it or use a photo',
      body: ['In Google Sheets, select the table from the month title down to the last From duty row, starting at column A, and copy it.', 'Open **Add schedule**, check your surname, then paste. Compare the list with the table and tap **Add to my schedule**.', 'For a photo or screenshot, use **Choose photo** where Claude is available. Everywhere else, **Copy instructions** gives you a message to send to Claude with the photo; paste its answer back into the box.'],
      tour: [
        { quick: true, at: '#/import', target: '#im-name', title: 'Your surname', text: 'Type it as it appears in the table, so the app can find your duties.' },
        { quick: true, at: '#/import', target: '#im-text', title: 'Paste the table', text: 'Copy the cells from Google Sheets, starting at column A, and paste them here.' },
        { at: '#/import', target: '#im-photo', title: 'Or use a photo', text: 'Claude can read a screenshot of the table. Always check the result.' }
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
      body: ['Open **Wallpaper**, check the preview and tap **Save picture**. You can also press and hold the picture and save it to Photos.', 'On iPhone, open the picture in Photos, tap Share, then **Use as Wallpaper**. If the clock covers the table, raise **Space for the clock and widgets**.'],
      tour: [
        { quick: true, at: '#/wallpaper', target: '#wp-save', title: 'Save the picture', text: 'Then set it as your lock screen from Photos.' },
        { at: '#/wallpaper', target: '#c-top', optional: true, title: 'Room for the clock', text: 'Move this if the clock or your widgets cover the table.' }
      ]
    }
  ]
};
