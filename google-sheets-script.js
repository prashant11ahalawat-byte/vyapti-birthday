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

var ORGANIZER_PIN = '2026';

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    sheet.appendRow([
      data.timestamp || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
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
  try {
    var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : '';
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var rows = sheet.getDataRange().getValues();
    
    // Public Birthday Wishes only (no phone numbers or headcounts exposed)
    if (action === 'wishes') {
      var wishes = [];
      for (var i = rows.length - 1; i >= 1; i--) {
        var row = rows[i];
        var wishText = row[6] ? String(row[6]).trim() : '';
        if (wishText) {
          wishes.push({
            author: String(row[1] || 'Safari Friend'),
            wish: wishText,
            date: String(row[0] || '')
          });
        }
      }
      return ContentService
        .createTextOutput(JSON.stringify({ status: "success", wishes: wishes }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Private Organizer Admin data (requires matching PIN)
    if (action === 'admin') {
      var pin = (e && e.parameter && e.parameter.pin) ? String(e.parameter.pin) : '';
      if (pin !== ORGANIZER_PIN) {
        return ContentService
          .createTextOutput(JSON.stringify({ status: "error", message: "Unauthorized" }))
          .setMimeType(ContentService.MimeType.JSON);
      }
      var rsvps = [];
      for (var j = rows.length - 1; j >= 1; j--) {
        var r = rows[j];
        if (!r[1] && !r[3]) continue;
        rsvps.push({
          timestamp: String(r[0] || ''),
          guestName: String(r[1] || ''),
          guestPhone: String(r[2] || ''),
          attendance: String(r[3] || ''),
          kidsCount: Number(r[4] || 0),
          adultsCount: Number(r[5] || 0),
          wish: String(r[6] || '')
        });
      }
      return ContentService
        .createTextOutput(JSON.stringify({ status: "success", rsvps: rsvps }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService
      .createTextOutput("Vyapti 2nd Birthday RSVP Webhook is Active!")
      .setMimeType(ContentService.MimeType.TEXT);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
