/**
 * Cloudflare Worker + D1 Backend for Vyapti Ahalawat's 2nd Birthday RSVP
 *
 * Endpoints:
 *   GET  /                     -> Health check
 *   GET  /?action=wishes       -> Public birthday wishes (no phone numbers or headcounts)
 *   GET  /?action=admin        -> Full RSVP list (requires ORGANIZER_PIN secret via X-Organizer-Pin header or ?pin=)
 *   POST /                     -> Save / upsert a guest RSVP into Cloudflare D1
 *   POST /?action=delete       -> Delete an RSVP by id (requires ORGANIZER_PIN secret)
 *
 * Required Bindings:
 *   - DB (D1 Database: vyapti-birthday-rsvps)
 *   - ORGANIZER_PIN (Worker Secret)
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Organizer-Pin',
  'Access-Control-Max-Age': '86400'
};

const MAX_BODY_BYTES = 16384;

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

async function verifyOrganizerPin(providedPin, expectedPin) {
  if (!providedPin || !expectedPin) return false;
  const encoder = new TextEncoder();
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(String(providedPin).trim())),
    crypto.subtle.digest('SHA-256', encoder.encode(String(expectedPin).trim()))
  ]);
  return crypto.subtle.timingSafeEqual(providedHash, expectedHash);
}

function formatIndiaTimestamp() {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date());
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
      const action = url.searchParams.get('action') || '';

      if (request.method === 'GET') {
        if (action === 'wishes' || url.pathname === '/wishes') {
          const { results } = await env.DB.prepare(
            `SELECT guest_name AS author, wish, client_timestamp AS date
             FROM rsvps
             WHERE trim(wish) != ''
             ORDER BY created_at DESC
             LIMIT 200`
          ).all();

          return jsonResponse({ status: 'success', wishes: results || [] });
        }

        if (action === 'admin' || url.pathname === '/admin') {
          const providedPin = request.headers.get('X-Organizer-Pin') || url.searchParams.get('pin') || '';
          const valid = await verifyOrganizerPin(providedPin, env.ORGANIZER_PIN);
          if (!valid) {
            return jsonResponse({ status: 'error', message: 'Unauthorized' }, 401);
          }

          const { results } = await env.DB.prepare(
            `SELECT id,
                    guest_name AS guestName,
                    guest_phone AS guestPhone,
                    attendance,
                    kids_count AS kidsCount,
                    wish,
                    client_timestamp AS timestamp
             FROM rsvps
             ORDER BY created_at DESC`
          ).all();

          return jsonResponse({ status: 'success', rsvps: results || [] });
        }

        return jsonResponse({ status: 'ok', service: 'vyapti-rsvp-api' });
      }

      if (request.method === 'POST') {
        const rawBody = await request.text();
        if (!rawBody || rawBody.length > MAX_BODY_BYTES) {
          return jsonResponse({ status: 'error', message: 'Invalid request payload size' }, 400);
        }

        let data;
        try {
          data = JSON.parse(rawBody);
        } catch {
          return jsonResponse({ status: 'error', message: 'Malformed JSON body' }, 400);
        }

        if (action === 'delete' || url.pathname === '/delete') {
          const providedPin = request.headers.get('X-Organizer-Pin') || url.searchParams.get('pin') || '';
          const valid = await verifyOrganizerPin(providedPin, env.ORGANIZER_PIN);
          if (!valid) {
            return jsonResponse({ status: 'error', message: 'Unauthorized' }, 401);
          }

          const deleteId = String(data.id || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
          if (!deleteId) {
            return jsonResponse({ status: 'error', message: 'RSVP id is required' }, 400);
          }

          await env.DB.prepare('DELETE FROM rsvps WHERE id = ?1').bind(deleteId).run();
          console.log(JSON.stringify({ message: 'rsvp_deleted', id: deleteId }));
          return jsonResponse({ status: 'success', deletedId: deleteId });
        }

        const guestName = String(data.guestName || '').trim().slice(0, 120);
        if (!guestName) {
          return jsonResponse({ status: 'error', message: 'Guest name is required' }, 400);
        }

        const attendance = data.attendance === 'Regretfully No' ? 'Regretfully No' : 'Yes';
        const guestPhone = String(data.guestPhone || '').trim().slice(0, 40);
        const parsedKids = parseInt(data.kidsCount ?? 0, 10);
        const kidsCount = attendance === 'Yes'
          ? Math.max(0, Math.min(20, Number.isFinite(parsedKids) ? parsedKids : 1))
          : 0;
        const wish = String(data.wish || '').trim().slice(0, 600);
        const clientTimestamp = String(data.timestamp || '').trim().slice(0, 80) || formatIndiaTimestamp();
        const sanitizedId = String(data.id || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
        const id = sanitizedId || crypto.randomUUID();

        await env.DB.prepare(
          `INSERT INTO rsvps (id, guest_name, guest_phone, attendance, kids_count, wish, client_timestamp)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
           ON CONFLICT(id) DO UPDATE SET
             guest_name = excluded.guest_name,
             guest_phone = excluded.guest_phone,
             attendance = excluded.attendance,
             kids_count = excluded.kids_count,
             wish = excluded.wish,
             client_timestamp = excluded.client_timestamp`
        )
          .bind(id, guestName, guestPhone, attendance, kidsCount, wish, clientTimestamp)
          .run();

        console.log(JSON.stringify({ message: 'rsvp_saved', id, attendance, hasWish: Boolean(wish) }));
        return jsonResponse({ status: 'success', id });
      }

      return jsonResponse({ status: 'error', message: 'Method not allowed' }, 405);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error(JSON.stringify({ message: 'rsvp_worker_error', path: url.pathname, error: message }));
      return jsonResponse({ status: 'error', message: 'Internal server error' }, 500);
    }
  }
};
