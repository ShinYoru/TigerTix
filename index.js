require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const AUTH_SECRET = process.env.AUTH_SECRET || 'tigertix-dev-secret-key';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================================
// HELPERS: PASSWORD HASHING, TOKENS, ID GENERATION
// ==========================================================

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, key] = stored.split(':');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(hash, 'hex'));
}

function createToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const user = verifyToken(token);
  if (!user || !user.id) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  req.user = user;
  next();
}

async function generateNextId(conn, table, column, prefix, padLen = 5) {
  const [rows] = await conn.query(
    `SELECT ${column} AS id FROM ${table} ORDER BY ${column} DESC LIMIT 1`
  );
  let nextNum = 1;
  if (rows.length > 0 && rows[0].id) {
    const numPart = parseInt(rows[0].id.slice(prefix.length), 10);
    if (!isNaN(numPart)) nextNum = numPart + 1;
  }
  return `${prefix}${String(nextNum).padStart(padLen, '0')}`;
}

function normalizeSeatLabel(label) {
  const m = String(label || '').trim().toUpperCase().match(/^([A-F])0?([1-9]|10)$/);
  if (!m) return null;
  return `${m[1]}${String(m[2]).padStart(2, '0')}`;
}

function formatSeatLabelForUi(dbLabel) {
  const m = String(dbLabel || '').match(/^([A-F])0?([1-9]|10)$/);
  return m ? `${m[1]}${Number(m[2])}` : dbLabel;
}

async function expirePendingReservations(conn = pool) {
  await conn.query(
    `UPDATE RESERVATION SET RES_STATUS = 'Expired' WHERE RES_STATUS = 'Pending' AND RES_EXPIRESAT <= NOW()`
  );
}

// Periodically expire pending reservations (fallback for hosts without EVENT privilege)
setInterval(() => {
  expirePendingReservations().catch(() => {});
}, 60 * 1000);

// ==========================================================
// 1. AUTHENTICATION & CUSTOMER PROFILE ROUTES
// ==========================================================

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Invalid email address format.' });
  }
  const cleanPhone = phone ? String(phone).trim() : null;
  if (cleanPhone && !/^09[0-9]{9}$/.test(cleanPhone)) {
    return res.status(400).json({ error: 'Phone number must be 11 digits starting with 09.' });
  }

  const conn = await pool.getConnection();
  try {
    const [existing] = await conn.query('SELECT CUS_IDNUMBER FROM CUSTOMER WHERE CUS_EMAIL = ?', [cleanEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const id = await generateNextId(conn, 'CUSTOMER', 'CUS_IDNUMBER', 'C');
    const hashed = hashPassword(password);
    await conn.query(
      'INSERT INTO CUSTOMER (CUS_IDNUMBER, CUS_NAME, CUS_EMAIL, CUS_PASSWORD, CUS_PHONENUMBER) VALUES (?, ?, ?, ?, ?)',
      [id, String(name).trim().slice(0, 50), cleanEmail, hashed, cleanPhone]
    );
    const user = { id, name: String(name).trim().slice(0, 50), email: cleanEmail, phone: cleanPhone };
    const token = createToken({ id: user.id, email: user.email });
    res.status(201).json({ token, user });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Failed to create account.' });
  } finally {
    conn.release();
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  try {
    const [rows] = await pool.query(
      'SELECT CUS_IDNUMBER, CUS_NAME, CUS_EMAIL, CUS_PASSWORD, CUS_PHONENUMBER FROM CUSTOMER WHERE CUS_EMAIL = ?',
      [cleanEmail]
    );
    if (rows.length === 0 || !verifyPassword(password, rows[0].CUS_PASSWORD)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const c = rows[0];
    const user = {
      id: c.CUS_IDNUMBER,
      name: c.CUS_NAME,
      email: c.CUS_EMAIL,
      phone: c.CUS_PHONENUMBER || null
    };
    const token = createToken({ id: user.id, email: user.email });
    res.json({ token, user });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT CUS_IDNUMBER, CUS_NAME, CUS_EMAIL, CUS_PHONENUMBER FROM CUSTOMER WHERE CUS_IDNUMBER = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Customer not found.' });
    const c = rows[0];
    res.json({
      user: {
        id: c.CUS_IDNUMBER,
        name: c.CUS_NAME,
        email: c.CUS_EMAIL,
        phone: c.CUS_PHONENUMBER || null
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load profile.' });
  }
});

app.put('/api/auth/profile', requireAuth, async (req, res) => {
  const { name, email, phone } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Invalid email address format.' });
  }
  const cleanPhone = phone ? String(phone).trim() : null;
  if (cleanPhone && !/^09[0-9]{9}$/.test(cleanPhone)) {
    return res.status(400).json({ error: 'Phone number must be 11 digits starting with 09.' });
  }

  try {
    const [dup] = await pool.query(
      'SELECT CUS_IDNUMBER FROM CUSTOMER WHERE CUS_EMAIL = ? AND CUS_IDNUMBER <> ?',
      [cleanEmail, req.user.id]
    );
    if (dup.length > 0) {
      return res.status(409).json({ error: 'Email is already in use by another account.' });
    }
    await pool.query(
      'UPDATE CUSTOMER SET CUS_NAME = ?, CUS_EMAIL = ?, CUS_PHONENUMBER = ? WHERE CUS_IDNUMBER = ?',
      [String(name).trim().slice(0, 50), cleanEmail, cleanPhone, req.user.id]
    );
    res.json({
      user: {
        id: req.user.id,
        name: String(name).trim().slice(0, 50),
        email: cleanEmail,
        phone: cleanPhone
      }
    });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

app.put('/api/auth/password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new password are required.' });
  }
  try {
    const [rows] = await pool.query(
      'SELECT CUS_PASSWORD FROM CUSTOMER WHERE CUS_IDNUMBER = ?',
      [req.user.id]
    );
    if (rows.length === 0 || !verifyPassword(currentPassword, rows[0].CUS_PASSWORD)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    const hashed = hashPassword(newPassword);
    await pool.query('UPDATE CUSTOMER SET CUS_PASSWORD = ? WHERE CUS_IDNUMBER = ?', [hashed, req.user.id]);
    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Password update error:', err);
    res.status(500).json({ error: 'Failed to update password.' });
  }
});

// ==========================================================
// 2. CATALOG ROUTES (MOVIES, CINEMAS, SCREENINGS)
// ==========================================================

app.get('/api/movies', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT MOV_IDNUMBER, MOV_TITLE, MOV_DESCRIPTION, MOV_GENRE, MOV_DURATION, MOV_RATING, MOV_STATUS
       FROM MOVIE
       WHERE MOV_STATUS IN ('Now Showing', 'Coming Soon')
       ORDER BY MOV_STATUS, MOV_TITLE`
    );
    res.json({ movies: rows });
  } catch (err) {
    console.error('Movies error:', err);
    res.status(500).json({ error: 'Failed to load movies.' });
  }
});

app.get('/api/cinemas', async (req, res) => {
  try {
    const [cinemas] = await pool.query('SELECT CIN_IDNUMBER, CIN_NAME, CIN_LOCATION FROM CINEMA ORDER BY CIN_IDNUMBER');
    const [rooms] = await pool.query(
      `SELECT cn.CNUM_IDNUMBER, cn.CIN_IDNUMBER, cn.CNUM_NAME, et.EXP_IDNUMBER, et.EXP_NAME, et.EXP_PRICE
       FROM CINEMA_NUMBER cn
       INNER JOIN EXPERIENCE_TYPE et ON cn.EXP_IDNUMBER = et.EXP_IDNUMBER`
    );
    res.json({ cinemas, rooms });
  } catch (err) {
    console.error('Cinemas error:', err);
    res.status(500).json({ error: 'Failed to load cinemas.' });
  }
});

app.get('/api/screenings', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT sc.SCR_IDNUMBER, sc.MOV_IDNUMBER, m.MOV_TITLE, m.MOV_RATING, m.MOV_STATUS,
              sc.CNUM_IDNUMBER, cn.CNUM_NAME, c.CIN_IDNUMBER, c.CIN_NAME, c.CIN_LOCATION,
              et.EXP_NAME, et.EXP_PRICE, sc.SCR_DATE, sc.SCR_STARTTIME
       FROM SCREENING sc
       INNER JOIN MOVIE m ON sc.MOV_IDNUMBER = m.MOV_IDNUMBER
       INNER JOIN CINEMA_NUMBER cn ON sc.CNUM_IDNUMBER = cn.CNUM_IDNUMBER
       INNER JOIN CINEMA c ON cn.CIN_IDNUMBER = c.CIN_IDNUMBER
       INNER JOIN EXPERIENCE_TYPE et ON cn.EXP_IDNUMBER = et.EXP_IDNUMBER
       WHERE m.MOV_STATUS = 'Now Showing'
       ORDER BY sc.SCR_DATE, sc.SCR_STARTTIME`
    );
    res.json({ screenings: rows });
  } catch (err) {
    console.error('Screenings error:', err);
    res.status(500).json({ error: 'Failed to load screenings.' });
  }
});

// ==========================================================
// 3. SEATS, RESERVATIONS & PAYMENTS
// ==========================================================

app.get('/api/screenings/:scrId/seats', async (req, res) => {
  const { scrId } = req.params;
  try {
    await expirePendingReservations();
    const [scrRows] = await pool.query(
      `SELECT sc.SCR_IDNUMBER, sc.CNUM_IDNUMBER, et.EXP_PRICE
       FROM SCREENING sc
       INNER JOIN CINEMA_NUMBER cn ON sc.CNUM_IDNUMBER = cn.CNUM_IDNUMBER
       INNER JOIN EXPERIENCE_TYPE et ON cn.EXP_IDNUMBER = et.EXP_IDNUMBER
       WHERE sc.SCR_IDNUMBER = ?`,
      [scrId]
    );
    if (scrRows.length === 0) {
      return res.status(404).json({ error: 'Screening not found.' });
    }
    const room = scrRows[0].CNUM_IDNUMBER;
    const price = Number(scrRows[0].EXP_PRICE);

    const [takenRows] = await pool.query(
      `SELECT st.SEAT_NUMBER
       FROM RESERVATION_SEAT rs
       INNER JOIN RESERVATION r ON rs.RES_IDNUMBER = r.RES_IDNUMBER
       INNER JOIN SEAT st ON rs.SEAT_IDNUMBER = st.SEAT_IDNUMBER
       WHERE r.SCR_IDNUMBER = ?
         AND (r.RES_STATUS = 'Confirmed' OR (r.RES_STATUS = 'Pending' AND r.RES_EXPIRESAT > NOW()))`,
      [scrId]
    );
    const reservedSeats = takenRows.map(r => formatSeatLabelForUi(r.SEAT_NUMBER));
    res.json({ screeningId: scrId, room, price, reservedSeats });
  } catch (err) {
    console.error('Seats error:', err);
    res.status(500).json({ error: 'Failed to load seat availability.' });
  }
});

app.post('/api/reservations', requireAuth, async (req, res) => {
  const { screeningId, seats } = req.body || {};
  if (!screeningId || !Array.isArray(seats) || seats.length === 0) {
    return res.status(400).json({ error: 'Screening ID and at least one seat are required.' });
  }
  if (seats.length > 8) {
    return res.status(400).json({ error: 'Maximum of 8 seats per reservation.' });
  }

  const normalizedSeats = seats.map(normalizeSeatLabel);
  if (normalizedSeats.some(s => !s)) {
    return res.status(400).json({ error: 'Invalid seat label format.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await expirePendingReservations(conn);

    const [scrRows] = await conn.query(
      `SELECT sc.SCR_IDNUMBER, sc.CNUM_IDNUMBER, m.MOV_STATUS, et.EXP_PRICE
       FROM SCREENING sc
       INNER JOIN MOVIE m ON sc.MOV_IDNUMBER = m.MOV_IDNUMBER
       INNER JOIN CINEMA_NUMBER cn ON sc.CNUM_IDNUMBER = cn.CNUM_IDNUMBER
       INNER JOIN EXPERIENCE_TYPE et ON cn.EXP_IDNUMBER = et.EXP_IDNUMBER
       WHERE sc.SCR_IDNUMBER = ?`,
      [screeningId]
    );
    if (scrRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Screening not found.' });
    }
    if (scrRows[0].MOV_STATUS !== 'Now Showing') {
      await conn.rollback();
      return res.status(400).json({ error: 'Reservations are only allowed for Now Showing movies.' });
    }

    const room = scrRows[0].CNUM_IDNUMBER;
    const price = Number(scrRows[0].EXP_PRICE);

    const [seatRows] = await conn.query(
      'SELECT SEAT_IDNUMBER, SEAT_NUMBER FROM SEAT WHERE CNUM_IDNUMBER = ? AND SEAT_NUMBER IN (?)',
      [room, normalizedSeats]
    );
    if (seatRows.length !== normalizedSeats.length) {
      await conn.rollback();
      return res.status(400).json({ error: 'One or more seats do not belong to this screening room.' });
    }

    const seatIds = seatRows.map(s => s.SEAT_IDNUMBER);
    const [conflictRows] = await conn.query(
      `SELECT st.SEAT_NUMBER
       FROM RESERVATION_SEAT rs
       INNER JOIN RESERVATION r ON rs.RES_IDNUMBER = r.RES_IDNUMBER
       INNER JOIN SEAT st ON rs.SEAT_IDNUMBER = st.SEAT_IDNUMBER
       WHERE r.SCR_IDNUMBER = ?
         AND rs.SEAT_IDNUMBER IN (?)
         AND (r.RES_STATUS = 'Confirmed' OR (r.RES_STATUS = 'Pending' AND r.RES_EXPIRESAT > NOW()))`,
      [screeningId, seatIds]
    );
    if (conflictRows.length > 0) {
      await conn.rollback();
      return res.status(409).json({
        error: `Seat ${formatSeatLabelForUi(conflictRows[0].SEAT_NUMBER)} was just taken.`,
        takenSeat: formatSeatLabelForUi(conflictRows[0].SEAT_NUMBER)
      });
    }

    const resId = await generateNextId(conn, 'RESERVATION', 'RES_IDNUMBER', 'R');
    await conn.query(
      `INSERT INTO RESERVATION (RES_IDNUMBER, CUS_IDNUMBER, SCR_IDNUMBER, RES_STATUS, RES_DATETIME, RES_EXPIRESAT, RES_REFCODE)
       VALUES (?, ?, ?, 'Pending', NOW(), DATE_ADD(NOW(), INTERVAL 15 MINUTE), NULL)`,
      [resId, req.user.id, screeningId]
    );

    const [lastRseat] = await conn.query('SELECT RSEAT_IDNUMBER FROM RESERVATION_SEAT ORDER BY RSEAT_IDNUMBER DESC LIMIT 1');
    let nextRseatNum = lastRseat.length > 0 ? parseInt(lastRseat[0].RSEAT_IDNUMBER.slice(2), 10) + 1 : 1;

    for (const s of seatRows) {
      const rseatId = `RS${String(nextRseatNum++).padStart(5, '0')}`;
      await conn.query(
        'INSERT INTO RESERVATION_SEAT (RSEAT_IDNUMBER, RES_IDNUMBER, SEAT_IDNUMBER, RSEAT_PRICE) VALUES (?, ?, ?, ?)',
        [rseatId, resId, s.SEAT_IDNUMBER, price]
      );
    }

    const [resRow] = await conn.query('SELECT RES_EXPIRESAT FROM RESERVATION WHERE RES_IDNUMBER = ?', [resId]);
    await conn.commit();

    res.status(201).json({
      reservationId: resId,
      expiresAt: resRow[0].RES_EXPIRESAT,
      totalAmount: price * seatRows.length,
      seats: seatRows.map(s => formatSeatLabelForUi(s.SEAT_NUMBER))
    });
  } catch (err) {
    await conn.rollback();
    console.error('Create reservation error:', err);
    res.status(500).json({ error: err.sqlMessage || 'Failed to create reservation.' });
  } finally {
    conn.release();
  }
});

app.post('/api/reservations/:resId/abandon', requireAuth, async (req, res) => {
  const { resId } = req.params;
  try {
    await pool.query(
      `UPDATE RESERVATION SET RES_STATUS = 'Expired'
       WHERE RES_IDNUMBER = ? AND CUS_IDNUMBER = ? AND RES_STATUS = 'Pending'`,
      [resId, req.user.id]
    );
    res.json({ message: 'Pending reservation expired.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to abandon reservation.' });
  }
});

app.post('/api/reservations/:resId/pay', requireAuth, async (req, res) => {
  const { resId } = req.params;
  const { method, simulateFail } = req.body || {};
  const allowedMethods = ['Credit/Debit Card', 'GCash', 'Maya', 'GrabPay'];
  if (!allowedMethods.includes(method)) {
    return res.status(400).json({ error: 'Invalid payment method.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await expirePendingReservations(conn);

    const [resRows] = await conn.query(
      `SELECT RES_IDNUMBER, CUS_IDNUMBER, RES_STATUS, (RES_EXPIRESAT <= NOW()) AS isExpired
       FROM RESERVATION WHERE RES_IDNUMBER = ? AND CUS_IDNUMBER = ?`,
      [resId, req.user.id]
    );
    if (resRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Reservation not found.' });
    }
    const reservation = resRows[0];
    if (reservation.RES_STATUS !== 'Pending' || reservation.isExpired) {
      await conn.rollback();
      return res.status(410).json({ error: 'Reservation has expired.' });
    }

    const [sumRows] = await conn.query(
      'SELECT SUM(RSEAT_PRICE) AS total FROM RESERVATION_SEAT WHERE RES_IDNUMBER = ?',
      [resId]
    );
    const totalAmount = Number(sumRows[0].total || 0);
    if (totalAmount <= 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'Reservation has no seats.' });
    }

    const payId = await generateNextId(conn, 'PAYMENT', 'PAY_IDNUMBER', 'P');
    const payStatus = simulateFail ? 'Failed' : 'Paid';

    await conn.query(
      'INSERT INTO PAYMENT (PAY_IDNUMBER, RES_IDNUMBER, PAY_METHOD, PAY_AMOUNT, PAY_STATUS) VALUES (?, ?, ?, ?, ?)',
      [payId, resId, method, totalAmount, payStatus]
    );

    if (payStatus === 'Failed') {
      await conn.commit();
      return res.status(402).json({ error: 'Payment failed. Please try again.' });
    }

    // Generate unique TIX-XXXXX reference code
    let refCode;
    for (let i = 0; i < 10; i++) {
      const candidate = `TIX-${String(Math.floor(10000 + Math.random() * 90000))}`;
      const [dup] = await conn.query('SELECT RES_IDNUMBER FROM RESERVATION WHERE RES_REFCODE = ?', [candidate]);
      if (dup.length === 0) {
        refCode = candidate;
        break;
      }
    }

    await conn.query(
      `UPDATE RESERVATION SET RES_STATUS = 'Confirmed', RES_EXPIRESAT = NULL, RES_REFCODE = ? WHERE RES_IDNUMBER = ?`,
      [refCode, resId]
    );

    await conn.commit();
    res.json({
      reservationId: resId,
      refCode,
      status: 'Confirmed',
      totalAmount,
      paymentMethod: method
    });
  } catch (err) {
    await conn.rollback();
    console.error('Payment error:', err);
    res.status(500).json({ error: err.sqlMessage || 'Payment processing failed.' });
  } finally {
    conn.release();
  }
});

app.get('/api/reservations/my', requireAuth, async (req, res) => {
  try {
    await expirePendingReservations();
    const [rows] = await pool.query(
      `SELECT r.RES_IDNUMBER, r.RES_REFCODE, r.RES_STATUS, r.RES_DATETIME,
              m.MOV_TITLE, c.CIN_NAME, cn.CNUM_NAME, et.EXP_NAME,
              sc.SCR_DATE, sc.SCR_STARTTIME,
              GROUP_CONCAT(st.SEAT_NUMBER ORDER BY st.SEAT_NUMBER SEPARATOR ', ') AS SEATS,
              SUM(rs.RSEAT_PRICE) AS TOTAL_AMOUNT,
              p.PAY_METHOD, COALESCE(p.PAY_STATUS, 'Unpaid') AS PAYMENT_STATUS
       FROM RESERVATION r
       INNER JOIN SCREENING sc ON r.SCR_IDNUMBER = sc.SCR_IDNUMBER
       INNER JOIN MOVIE m ON sc.MOV_IDNUMBER = m.MOV_IDNUMBER
       INNER JOIN CINEMA_NUMBER cn ON sc.CNUM_IDNUMBER = cn.CNUM_IDNUMBER
       INNER JOIN CINEMA c ON cn.CIN_IDNUMBER = c.CIN_IDNUMBER
       INNER JOIN EXPERIENCE_TYPE et ON cn.EXP_IDNUMBER = et.EXP_IDNUMBER
       INNER JOIN RESERVATION_SEAT rs ON r.RES_IDNUMBER = rs.RES_IDNUMBER
       INNER JOIN SEAT st ON rs.SEAT_IDNUMBER = st.SEAT_IDNUMBER
       LEFT JOIN PAYMENT p ON r.RES_IDNUMBER = p.RES_IDNUMBER AND p.PAY_STATUS = 'Paid'
       WHERE r.CUS_IDNUMBER = ?
       GROUP BY r.RES_IDNUMBER, r.RES_REFCODE, r.RES_STATUS, r.RES_DATETIME,
                m.MOV_TITLE, c.CIN_NAME, cn.CNUM_NAME, et.EXP_NAME,
                sc.SCR_DATE, sc.SCR_STARTTIME, p.PAY_METHOD, p.PAY_STATUS
       ORDER BY r.RES_DATETIME DESC`,
      [req.user.id]
    );
    res.json({ reservations: rows });
  } catch (err) {
    console.error('My reservations error:', err);
    res.status(500).json({ error: 'Failed to load reservations.' });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`TigerTix server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
