/**
 * =======================================================================
 * GOOGLE APPS SCRIPT FOR VYAPTI AHALAWAT'S 2ND BIRTHDAY RSVP
 * Automatically records every RSVP submission into a private Google Sheet!
 * =======================================================================
 * 
 * 2-MINUTE SETUP INSTRUCTIONS:
 * ----------------------------
 * 1. Open Google Sheets (https://sheets.new) and name the spreadsheet:
 *    "Vyapti 2nd Birthday RSVPs"
 * 
 * 2. In Row 1, add these column headers:
 *    A1: Timestamp
 *    B1: Family Name
 *    C1: Phone / WhatsApp
 *    D1: Attendance (Yes / Decline)
 *    E1: Kids Count
 *    F1: Adults Count
 *    G1: Menu
 *    H1: Birthday Wish
 * 
 * 3. In the top menu of Google Sheets, click:
 *    Extensions > Apps Script
 * 
 * 4. Delete any code in the editor, paste the script below, and click the Save icon 💾.
 * 
 * 5. Click the blue "Deploy" button (top right) > "New deployment":
 *    - Select type: "Web app"
 *    - Description: "RSVP Webhook"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone" (Required so your RSVP website can submit to it)
 *    - Click "Deploy", authorize permissions when prompted.
 * 
 * 6. Copy the "Web app URL" (looks like: https://script.google.com/macros/s/.../exec).
 * 
 * 7. Open `app.js` in this folder and paste that URL into `GOOGLE_SHEETS_WEB_APP_URL`:
 *    GOOGLE_SHEETS_WEB_APP_URL: 'https://script.google.com/macros/s/.../exec'
 * 
 * That's it! Every RSVP will now instantly appear in your Google Sheet in real time!
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    sheet.appendRow([
      data.timestamp || new Date(),
      data.guestName || '',
      data.guestPhone || '',
      data.attendance || '',
      data.kidsCount || 0,
      data.adultsCount || 0,
      data.menu || 'Pure Vegetarian',
      data.wish || ''
    ]);
    
    return ContentService
      .createTextOutput(JSON.stringify({ status: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
