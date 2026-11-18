/**
 * =======================================================================
 * GOOGLE APPS SCRIPT WEBHOOK FOR VYAPTI AHALAWAT'S 2ND BIRTHDAY RSVP
 * Automatically logs every RSVP directly into your private Google Sheet!
 * =======================================================================
 * 
 * 📋 2-MINUTE SETUP INSTRUCTIONS:
 * ----------------------------
 * 1. Open Google Sheets (https://sheets.new) and title the sheet:
 *    "Vyapti 2nd Birthday RSVPs"
 * 
 * 2. In Row 1, add these exact column headers:
 *    A1: Timestamp
 *    B1: Family Name
 *    C1: Phone / WhatsApp
 *    D1: Attendance (Yes / Regretfully No)
 *    E1: Kids Count
 *    F1: Adults Count
 *    G1: Birthday Wish
 * 
 * 3. In the Google Sheets top menu, click:
 *    Extensions > Apps Script
 * 
 * 4. Delete any template code inside the editor, paste the script below,
 *    and click the floppy disk Save icon 💾.
 * 
 * 5. Click the blue "Deploy" button (top right) > "New deployment":
 *    - Select type (gear icon): "Web app"
 *    - Description: "RSVP Webhook"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone" (Required so your RSVP website can submit to it)
 *    - Click "Deploy" (Grant permissions if prompted by Google).
 * 
 * 6. Copy the generated "Web app URL" (starts with: https://script.google.com/macros/s/.../exec).
 * 
 * 7. Open `app.js` in your birthday folder, paste that URL into `GOOGLE_SHEETS_WEB_APP_URL`:
 *    GOOGLE_SHEETS_WEB_APP_URL: 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec'
 * 
 * 8. Commit & Push to GitHub:
 *    git add . && git commit -m "Connected Google Sheets webhook" && git push
 * 
 * Done! Every RSVP will now instantly create a new row in your personal Google Sheet!
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    sheet.appendRow([
      data.timestamp || new Date().toLocaleString(),
      data.guestName || '',
      data.guestPhone || '',
      data.attendance || '',
      data.kidsCount || 0,
      data.adultsCount || 0,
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

function doGet(e) {
  return ContentService
    .createTextOutput("Vyapti 2nd Birthday RSVP Webhook is Active!")
    .setMimeType(ContentService.MimeType.TEXT);
}
