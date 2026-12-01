# 🎂 Vyapti Ahalawat’s 2nd Birthday RSVP Website

A colorful, interactive, mobile-friendly digital RSVP website for Vyapti Ahalawat's 2nd Birthday Kids Party on **Wednesday, December 9, 2026**.

## 🌟 What's Included:

1. **Identity & Playful Birthday Theme Updates:**
   - Exclusively dedicated to **Vyapti Ahalawat** (*"Our Naughty Little Chatterbox is Turning Two!"*), with layered pastel hills, playhouse slide, splash lagoon, and animated party animals!
   - Cropped birthday star portrait of Vyapti inside a framed spotlight (no dress code card).

2. **Interactive Animations & Real Sound Effects (Web Audio API):**
   - **Clickable Hero CTA:** *"Join Vyapti's 2nd Birthday Party"* smoothly scrolls directly to the RSVP form.
   - **Full-Body Roaming Party Animals, Playhouse Slide & Splash Lagoon:** Tap Milo the Monkey swinging on the top canopy vines 🐵, Pip the Dolphin splashing in the Lagoon 🐬, Ellie the Elephant 🐘, Leo the Jungle Cat 🐆, Penny the Pig 🐷, Barnaby the Bear 🐻, or the Playhouse Slide 🎪 to hear synthesized sound effects and trigger localized confetti!
   - **Foreground Poppable Balloons:** Pastel balloons drift in front of cards so guests can tap any balloon to pop it right in place with confetti!
   - **Party Popper & Sound Toggle:** Quick top-right controls to blast party confetti/fanfare or mute sound.

3. **Cleaned Up Kids-Only RSVP Form:**
   - Clearly marked as a **Kids-Only Party** with a fixed **All-Vegetarian Menu** note.
   - Clean kids-only stepper counter (no adults headcount, no dress code clutter).
   - Chatterbox-themed quick wishes + custom blessing box.

4. **Public Guestbook vs Private Admin Split (Live Cloudflare D1 Cloud Sync):**
   - **Public Birthday Wishes Wall:** Loads everyone's wishes cleanly across phones via Cloudflare Workers + D1 (`cloudflare-rsvp-worker.js`).
   - **Private Organizer View (PIN Protected):** Headcounts, guest contact numbers, live cloud sync status, and CSV export stay locked behind the Organizer PIN (`ORGANIZER_PIN` verified server-side on Cloudflare Workers).

5. **Cloud Sync (Cloudflare Workers + D1 & WhatsApp):**
   - Deployed at `https://vyapti-rsvp-api.vyapti-rsvp.workers.dev` backed by Cloudflare D1 (`vyapti-birthday-rsvps`) so every mobile/desktop RSVP saves centrally in real time!
   - 1-tap WhatsApp confirmation button pre-filled with the RSVP details to send directly to Mom & Dad.

---

## 🚀 How to Preview & Host

### Preview Locally on your Mac:
```bash
open "/Users/prashantahalawat/Documents/PRASHANT/VYAPTI'S BIRTHDAY/index.html"
```

### Free Instant Hosting (10 seconds):
Drag and drop this folder onto [drop.netlify.com](https://app.netlify.com/drop) to get a live URL to share with family and friends on WhatsApp!
