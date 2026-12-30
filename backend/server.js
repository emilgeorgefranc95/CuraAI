const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const { pool } = require('./db');
const { chat } = require('./ai');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// --- Avatar Generation ---
app.post('/api/avatar/generate', async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) return res.status(400).json({ error: 'Image data required' });

    const base64Data = image.replace(/^data:image\/\w+;base64,/, '');

    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Data,
        },
      },
      'Look at this photo and describe the person briefly: their approximate age range, gender, hair style/color, and any distinctive features. Respond in exactly this JSON format: {"age":"young/middle-aged/older","gender":"male/female","hair":"description","features":"1-2 key features"}',
    ]);

    const description = result.response.text();
    let parsed;
    try {
      const jsonMatch = description.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch { parsed = null; }

    const avatarStyle = generateAvatarSvg(parsed);

    res.json({
      avatar: avatarStyle.svg,
      avatarData: avatarStyle.data,
      isCartoon: true,
      description: parsed,
    });
  } catch (err) {
    console.error('Avatar generation error:', err);
    res.json({ avatar: null, isCartoon: false, error: 'Could not generate avatar' });
  }
});

function generateAvatarSvg(desc) {
  const skinTones = ['#FFDBB4', '#F1C27D', '#E0AC69', '#C68642', '#8D5524'];
  const hairColors = ['#2C1810', '#4A3728', '#8B6914', '#D4A574', '#1A1A2E', '#C0392B'];
  const bgColors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a'];

  const skin = skinTones[Math.floor(Math.random() * skinTones.length)];
  const hair = hairColors[Math.floor(Math.random() * hairColors.length)];
  const bg1 = bgColors[Math.floor(Math.random() * bgColors.length)];
  const bg2 = bgColors[Math.floor(Math.random() * bgColors.length)];
  const isLongHair = desc?.gender === 'female' || Math.random() > 0.5;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${bg1}"/>
        <stop offset="100%" style="stop-color:${bg2}"/>
      </linearGradient>
    </defs>
    <circle cx="100" cy="100" r="100" fill="url(#bg)"/>
    <circle cx="100" cy="90" r="45" fill="${skin}"/>
    ${isLongHair
      ? `<ellipse cx="100" cy="68" rx="48" ry="35" fill="${hair}"/>
         <ellipse cx="60" cy="90" rx="12" ry="30" fill="${hair}"/>
         <ellipse cx="140" cy="90" rx="12" ry="30" fill="${hair}"/>`
      : `<ellipse cx="100" cy="68" rx="46" ry="30" fill="${hair}"/>`}
    <circle cx="85" cy="88" r="4" fill="#2C1810"/>
    <circle cx="115" cy="88" r="4" fill="#2C1810"/>
    <circle cx="87" cy="86" r="1.5" fill="white"/>
    <circle cx="117" cy="86" r="1.5" fill="white"/>
    <path d="M 92 102 Q 100 110 108 102" stroke="#E8828A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="75" cy="96" r="6" fill="#FFB6C1" opacity="0.4"/>
    <circle cx="125" cy="96" r="6" fill="#FFB6C1" opacity="0.4"/>
    <ellipse cx="100" cy="155" rx="40" ry="30" fill="${bg1}" opacity="0.8"/>
  </svg>`;

  return {
    svg,
    data: { skin, hair, bg1, bg2, isLongHair },
  };
}

// --- Auth ---
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password, age, weight_kg, height_cm, blood_type, allergies } = req.body;
    if (!email || !password || !name) return res.status(400).json({ error: 'Name, email and password are required' });

    const existing = await pool.query('SELECT id FROM "user" WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length) return res.status(409).json({ error: 'An account with this email already exists' });

    const password_hash = await bcrypt.hash(password, 10);
    const defaultComp = await pool.query("SELECT id FROM companion WHERE name = 'Kiora' LIMIT 1");
    const companion_id = defaultComp.rows[0]?.id;
    if (!companion_id) return res.status(500).json({ error: 'Default companion not found' });

    const { rows } = await pool.query(
      `INSERT INTO "user" (name, email, password_hash, auth_provider, companion_id, age, weight_kg, height_cm, blood_type, allergies)
       VALUES ($1, $2, $3, 'email', $4, $5, $6, $7, $8, $9) RETURNING id, name, email, age, weight_kg, height_cm, blood_type, allergies, avatar_url, streak_current, streak_longest`,
      [name, email.toLowerCase(), password_hash, companion_id, age || 30, weight_kg || null, height_cm || null, blood_type || null, allergies || null]
    );
    res.json({ user: rows[0] });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Signup failed' });
  }
});

app.post('/api/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    const { rows } = await pool.query('SELECT * FROM "user" WHERE email = $1', [email.toLowerCase()]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid email or password' });

    const user = rows[0];
    if (!user.password_hash) return res.status(401).json({ error: 'This account uses Google sign-in' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password' });

    const { password_hash, google_id, ...safeUser } = user;
    res.json({ user: safeUser });
  } catch (err) {
    console.error('Signin error:', err);
    res.status(500).json({ error: 'Sign in failed' });
  }
});

app.post('/api/auth/google', async (req, res) => {
  try {
    const { google_id, email, name, avatar_url } = req.body;
    if (!google_id || !email) return res.status(400).json({ error: 'Google ID and email are required' });

    let isNew = false;
    let { rows } = await pool.query('SELECT * FROM "user" WHERE google_id = $1', [google_id]);
    if (!rows.length) {
      ({ rows } = await pool.query('SELECT * FROM "user" WHERE email = $1', [email.toLowerCase()]));
      if (rows.length) {
        ({ rows } = await pool.query(
          'UPDATE "user" SET google_id = $1, avatar_url = COALESCE(avatar_url, $2) WHERE email = $3 RETURNING *',
          [google_id, avatar_url, email.toLowerCase()]
        ));
      } else {
        isNew = true;
        const defComp = await pool.query("SELECT id FROM companion WHERE name = 'Kiora' LIMIT 1");
        ({ rows } = await pool.query(
          `INSERT INTO "user" (name, email, google_id, auth_provider, avatar_url, companion_id)
           VALUES ($1, $2, $3, 'google', $4, $5) RETURNING *`,
          [name, email.toLowerCase(), google_id, avatar_url, defComp.rows[0]?.id]
        ));
      }
    }
    const { password_hash, ...safeUser } = rows[0];
    res.json({ user: safeUser, isNew });
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(500).json({ error: 'Google auth failed' });
  }
});

// --- Companions ---
app.get('/api/companions', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM companion ORDER BY name');
  res.json(rows);
});

// --- Users ---
app.post('/api/users', async (req, res) => {
  const { name, age, wake_time, bed_time, breakfast_time, lunch_time, dinner_time, companion_name } = req.body;
  const comp = await pool.query('SELECT id FROM companion WHERE name = $1', [companion_name || 'Kiora']);
  const companion_id = comp.rows[0]?.id;
  if (!companion_id) return res.status(400).json({ error: 'Invalid companion' });

  const { rows } = await pool.query(
    `INSERT INTO "user" (name, age, wake_time, bed_time, breakfast_time, lunch_time, dinner_time, companion_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [name, age, wake_time || '07:00', bed_time || '22:30', breakfast_time || '08:00', lunch_time || '13:00', dinner_time || '19:30', companion_id]
  );
  res.json(rows[0]);
});

app.get('/api/users/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM "user" WHERE id = $1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

app.put('/api/users/:id', async (req, res) => {
  const fields = req.body;
  const sets = Object.keys(fields).map((k, i) => `"${k}" = $${i + 2}`).join(', ');
  const vals = Object.values(fields);
  const { rows } = await pool.query(`UPDATE "user" SET ${sets} WHERE id = $1 RETURNING *`, [req.params.id, ...vals]);
  res.json(rows[0]);
});

// --- Medicines ---
app.get('/api/users/:userId/medicines', async (req, res) => {
  const { rows: medicines } = await pool.query(
    'SELECT * FROM medicine WHERE user_id = $1 ORDER BY created_at', [req.params.userId]
  );
  for (const med of medicines) {
    const { rows: scheds } = await pool.query('SELECT * FROM schedule WHERE medicine_id = $1 ORDER BY time', [med.id]);
    med.schedules = scheds;
    const slots = scheds.map(s => {
      const anchor = s.meal_anchor ? s.meal_anchor.charAt(0).toUpperCase() + s.meal_anchor.slice(1) : 'Custom';
      return anchor;
    });
    med.scheduleText = `${med.frequency_type === 'daily' ? 'Daily' : med.frequency_type} \u00b7 ${slots.join(' & ')}`;
  }
  res.json(medicines);
});

app.post('/api/users/:userId/medicines', async (req, res) => {
  const { name, type, dosage, frequency_type, interval_hours, days_of_week, photo_url, doctor_name, doctor_phone, stock_count, stock_total, expiry_date, notes, schedules } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO medicine (user_id, name, type, dosage, frequency_type, interval_hours, days_of_week, photo_url, doctor_name, doctor_phone, stock_count, stock_total, expiry_date, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
    [req.params.userId, name, type, dosage, frequency_type || 'daily', interval_hours, days_of_week, photo_url, doctor_name, doctor_phone, stock_count, stock_total, expiry_date, notes]
  );
  const med = rows[0];

  if (schedules?.length) {
    for (const s of schedules) {
      await pool.query(
        'INSERT INTO schedule (medicine_id, time, meal_anchor) VALUES ($1, $2, $3)',
        [med.id, s.time, s.meal_anchor || null]
      );
    }
  }
  res.json(med);
});

app.get('/api/medicines/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM medicine WHERE id = $1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  const med = rows[0];
  const { rows: scheds } = await pool.query('SELECT * FROM schedule WHERE medicine_id = $1 ORDER BY time', [med.id]);
  med.schedules = scheds;
  res.json(med);
});

app.put('/api/medicines/:id', async (req, res) => {
  const fields = req.body;
  const sets = Object.keys(fields).map((k, i) => `"${k}" = $${i + 2}`).join(', ');
  const vals = Object.values(fields);
  const { rows } = await pool.query(`UPDATE medicine SET ${sets} WHERE id = $1 RETURNING *`, [req.params.id, ...vals]);
  res.json(rows[0]);
});

app.delete('/api/medicines/:id', async (req, res) => {
  await pool.query('DELETE FROM medicine WHERE id = $1', [req.params.id]);
  res.json({ success: true });
});

// --- Schedules ---
app.get('/api/medicines/:medicineId/schedules', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM schedule WHERE medicine_id = $1 ORDER BY time', [req.params.medicineId]);
  res.json(rows);
});

// --- Dose Logs ---
app.get('/api/users/:userId/doses/today', async (req, res) => {
  const userId = req.params.userId;

  // Auto-create today's dose_log entries for all active schedules
  const { rows: schedules } = await pool.query(`
    SELECT s.id as schedule_id, s.medicine_id, s.time
    FROM schedule s
    JOIN medicine m ON s.medicine_id = m.id
    WHERE m.user_id = $1
  `, [userId]);

  for (const sched of schedules) {
    const { rows: existing } = await pool.query(
      `SELECT id FROM dose_log WHERE schedule_id = $1 AND scheduled_at::date = CURRENT_DATE`,
      [sched.schedule_id]
    );
    if (!existing.length) {
      const today = new Date();
      const [h, m] = (sched.time || '08:00').split(':').map(Number);
      today.setHours(h, m, 0, 0);
      await pool.query(
        `INSERT INTO dose_log (medicine_id, schedule_id, scheduled_at, status) VALUES ($1, $2, $3, 'pending')`,
        [sched.medicine_id, sched.schedule_id, today.toISOString()]
      );
    }
  }

  const { rows } = await pool.query(`
    SELECT dl.*, m.name as med_name, m.dosage as med_dosage, m.type as med_type,
           s.time as sched_time, s.meal_anchor
    FROM dose_log dl
    JOIN medicine m ON dl.medicine_id = m.id
    JOIN schedule s ON dl.schedule_id = s.id
    WHERE m.user_id = $1 AND dl.scheduled_at::date = CURRENT_DATE
    ORDER BY dl.scheduled_at
  `, [userId]);

  const doses = rows.map(r => ({
    id: r.id,
    medicine: { name: r.med_name, dosage: r.med_dosage, type: r.med_type },
    schedule: { time: r.sched_time, meal_anchor: r.meal_anchor },
    status: r.status,
    scheduled_at: r.scheduled_at,
    insulin_units: r.insulin_units,
    meal_tag: r.meal_tag,
  }));
  res.json(doses);
});

app.put('/api/doses/:id', async (req, res) => {
  const { status, skip_reason, insulin_units, meal_tag } = req.body;
  const { rows } = await pool.query(
    `UPDATE dose_log SET status = $1, logged_at = NOW(), skip_reason = $2, insulin_units = $3, meal_tag = $4
     WHERE id = $5 RETURNING *`,
    [status, skip_reason, insulin_units, meal_tag, req.params.id]
  );
  const dose = rows[0];

  if (status === 'taken' && dose) {
    try {
      // Decrement stock count if tracked
      await pool.query(
        'UPDATE medicine SET stock_count = GREATEST(0, stock_count - 1) WHERE id = $1 AND stock_count IS NOT NULL',
        [dose.medicine_id]
      );
      // Update streak: check if all of today's doses for this user are taken
      const { rows: userId } = await pool.query('SELECT user_id FROM medicine WHERE id = $1', [dose.medicine_id]);
      if (userId.length) {
        const uid = userId[0].user_id;
        const { rows: pending } = await pool.query(`
          SELECT COUNT(*) as cnt FROM dose_log dl JOIN medicine m ON dl.medicine_id = m.id
          WHERE m.user_id = $1 AND dl.scheduled_at::date = CURRENT_DATE AND dl.status = 'pending'
        `, [uid]);
        if (parseInt(pending[0].cnt) === 0) {
          await pool.query(`
            UPDATE "user" SET streak_current = streak_current + 1,
            streak_longest = GREATEST(streak_longest, streak_current + 1) WHERE id = $1
          `, [uid]);
        }
      }
    } catch {}
  }

  res.json(dose);
});

// --- Refill Tracking ---
app.get('/api/users/:userId/refills', async (req, res) => {
  const { rows } = await pool.query(`
    SELECT id, name, type, stock_count, stock_total, expiry_date
    FROM medicine WHERE user_id = $1 AND (stock_count IS NOT NULL OR expiry_date IS NOT NULL)
    ORDER BY COALESCE(stock_count, 999)
  `, [req.params.userId]);
  const alerts = rows.map(m => ({
    ...m,
    low_stock: m.stock_count !== null && m.stock_total !== null && m.stock_count <= Math.ceil(m.stock_total * 0.15),
    expired: m.expiry_date && new Date(m.expiry_date) < new Date(),
    expiring_soon: m.expiry_date && new Date(m.expiry_date) < new Date(Date.now() + 30 * 86400000) && new Date(m.expiry_date) >= new Date(),
  }));
  res.json(alerts);
});

app.put('/api/medicines/:id/refill', async (req, res) => {
  const { stock_count } = req.body;
  const { rows } = await pool.query(
    'UPDATE medicine SET stock_count = $1 WHERE id = $2 RETURNING id, name, stock_count, stock_total',
    [stock_count, req.params.id]
  );
  res.json(rows[0]);
});

app.get('/api/users/:userId/doses/history', async (req, res) => {
  const { month } = req.query;
  const { rows } = await pool.query(`
    SELECT dl.*, m.name as med_name, m.dosage as med_dosage
    FROM dose_log dl
    JOIN medicine m ON dl.medicine_id = m.id
    WHERE m.user_id = $1 AND to_char(dl.scheduled_at, 'YYYY-MM') = $2
    ORDER BY dl.scheduled_at
  `, [req.params.userId, month]);
  res.json(rows);
});

// --- Chat ---
app.post('/api/users/:userId/chat', async (req, res) => {
  const { message } = req.body;
  const userId = req.params.userId;

  let medicines = [];
  let companionName = 'Kiora';
  try {
    const { rows: meds } = await pool.query('SELECT name, dosage, type, frequency_type FROM medicine WHERE user_id = $1', [userId]);
    medicines = meds;
    const { rows: users } = await pool.query(`
      SELECT c.name as companion_name FROM "user" u JOIN companion c ON u.companion_id = c.id WHERE u.id = $1
    `, [userId]);
    if (users.length) companionName = users[0].companion_name;
  } catch {}

  const reply = await chat(message, medicines, companionName);

  try {
    await pool.query('INSERT INTO chat_message (user_id, role, content) VALUES ($1, $2, $3)', [userId, 'user', message]);
    await pool.query('INSERT INTO chat_message (user_id, role, content) VALUES ($1, $2, $3)', [userId, 'assistant', reply]);
  } catch {}

  res.json({ reply });
});

app.get('/api/users/:userId/chat', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM chat_message WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
    [req.params.userId]
  );
  res.json(rows.reverse());
});

// --- Prescription Scan ---
app.post('/api/prescriptions/scan', async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) return res.status(400).json({ error: 'Image data required' });

    const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Data,
        },
      },
      `Extract medication details from this prescription label or medicine packaging. Return a JSON array of medicines found. Each medicine should have: name, type (one of: tablet, injection, capsule, syrup, inhaler), dosage (e.g. "500mg"), frequency_type ("daily" or "twice_daily" or "weekly"), and notes (any special instructions like "take with food"). If you can't read it clearly, make your best guess and add a note. Example format: [{"name":"Metformin","type":"tablet","dosage":"500mg","frequency_type":"daily","notes":"Take with meals"}]. Return ONLY the JSON array, no other text.`,
    ]);

    const responseText = result.response.text();
    let medicines;
    try {
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      medicines = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
    } catch {
      medicines = [];
    }

    res.json({ medicines, raw: responseText });
  } catch (err) {
    console.error('Prescription scan error:', err);
    res.status(500).json({ error: 'Could not scan prescription' });
  }
});

// --- Caregiver ---
app.put('/api/users/:id/caregiver', async (req, res) => {
  const { caregiver_name, caregiver_phone, caregiver_email, caregiver_notify_after_min } = req.body;
  const { rows } = await pool.query(
    `UPDATE "user" SET caregiver_name = $1, caregiver_phone = $2, caregiver_email = $3, caregiver_notify_after_min = $4 WHERE id = $5 RETURNING caregiver_name, caregiver_phone, caregiver_email, caregiver_notify_after_min`,
    [caregiver_name || null, caregiver_phone || null, caregiver_email || null, caregiver_notify_after_min || 30, req.params.id]
  );
  res.json(rows[0]);
});

app.get('/api/users/:id/caregiver', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT caregiver_name, caregiver_phone, caregiver_email, caregiver_notify_after_min FROM "user" WHERE id = $1',
    [req.params.id]
  );
  res.json(rows[0] || {});
});

// --- Weekly Summary ---
app.get('/api/users/:userId/summary/weekly', async (req, res) => {
  try {
    const userId = req.params.userId;
    const { rows: doses } = await pool.query(`
      SELECT dl.status FROM dose_log dl
      JOIN medicine m ON dl.medicine_id = m.id
      WHERE m.user_id = $1 AND dl.scheduled_at >= NOW() - INTERVAL '7 days'
    `, [userId]);

    const total = doses.length;
    const taken = doses.filter(d => d.status === 'taken').length;
    const missed = doses.filter(d => d.status === 'missed').length;
    const skipped = doses.filter(d => d.status === 'skipped').length;
    const adherence = total > 0 ? Math.round((taken / total) * 100) : 0;

    const { rows: user } = await pool.query('SELECT streak_current, streak_longest FROM "user" WHERE id = $1', [userId]);

    res.json({
      total, taken, missed, skipped, adherence,
      streak_current: user[0]?.streak_current || 0,
      streak_longest: user[0]?.streak_longest || 0,
    });
  } catch (err) {
    console.error('Weekly summary error:', err);
    res.json({ total: 0, taken: 0, missed: 0, skipped: 0, adherence: 0, streak_current: 0, streak_longest: 0 });
  }
});

// --- Health check ---
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

const PORT = process.env.PORT || 3000;
if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CuraAI backend running on port ${PORT}`);
  });
}

module.exports = app;
