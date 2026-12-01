/**
 * =======================================================================
 * GOOGLE APPS SCRIPT WEBHOOK FOR VYAPTI AHALAWAT'S 2ND BIRTHDAY RSVP
 * Automatically logs every RSVP directly into your private Google Sheet!
 * =======================================================================
 * 
 * 📋 2-MINUTE SETUP INSTRUCTIONS:
 * ----------------------------
 * 1. Open your pre-created Google Sheet ("Vyapti 2nd Birthday RSVPs"):
 *    https://docs.google.com/spreadsheets/d/1VJuAAaxiNJ8IbE2mjumrM6b_77bvUCNAav-MSh7bVeE/edit
 *    (Already formatted with Row 1 headers:
 *     Timestamp | Child Name | Parent Phone / WhatsApp | Attendance (Yes / Regretfully No) | Kids Count | Birthday Wish)
 * 
 * 2. In the Google Sheets top menu, click:
 *    Extensions > Apps Script
 * 
 * 3. Delete any template code inside the editor, paste this entire file,
 *    and click the floppy disk Save icon 💾.
 * 
 * 4. Click the blue "Deploy" button (top right) > "New deployment":
 *    - Select type (gear icon): "Web app"
 *    - Description: "RSVP Webhook"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone" (Required so your RSVP website can submit to it)
 *    - Click "Deploy" (Grant permissions if prompted by Google).
 * 
 * 5. Copy the generated "Web app URL" (starts with: https://script.google.com/macros/s/.../exec).
 * 
 * 6. Paste that URL into `CONFIG.GOOGLE_SHEETS_WEB_APP_URL` in `app.js`:
 *    GOOGLE_SHEETS_WEB_APP_URL: 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec'
 * 
 * 7. Commit & Push to GitHub:
 *    git add app.js && git commit -m "Connected Google Sheets webhook" && git push
 * 
 * Done! Every RSVP will now instantly create a new row in your personal Google Sheet!
 */

var ORGANIZER_PIN = '2026';

/** Preserve leading zeros, '+91', dates, and formula-like text cleanly as plain text cells. */
function safeSheetText_(val) {
  var str = String(val || '').trim();
  return str ? "'" + str : '';
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.tryLock(10000);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    var ts = data.timestamp || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    sheet.appendRow([
      safeSheetText_(ts),
      safeSheetText_(data.guestName),
      safeSheetText_(data.guestPhone),
      safeSheetText_(data.attendance),
      Number(data.kidsCount || 0),
      safeSheetText_(data.wish)
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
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
        var wishText = row[5] ? String(row[5]).trim() : '';
        if (wishText) {
          wishes.push({
            author: String(row[1] || 'Birthday Friend'),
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
          wish: String(r[5] || '')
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
