import { Router } from 'express';
import { pool } from '../config/db.js';
import { auth, allow } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { eventSchema, statusEventSchema } from '../schemas/index.js';
import { HttpError } from '../middleware/error.js';

const router = Router();
router.use(auth, allow('admin', 'staff'));

const cols = `id, title, description, location, event_date AS "eventDate",
  max_participants AS "maxParticipants", status, created_by AS "createdBy", created_at AS "createdAt"`;
const count = `(SELECT COUNT(*)::int FROM registrations x WHERE x.event_id = events.id AND x.status <> 'cancelled') AS "registeredCount"`;

router.post('/', validate(eventSchema), async (req, res) => {
  const d = req.data;
  const { rows } = await pool.query(
    `INSERT INTO events(title,description,location,event_date,max_participants,created_by)
     VALUES($1,$2,$3,$4,$5,$6) RETURNING ${cols}`,
    [d.title, d.description, d.location, d.eventDate, d.maxParticipants, req.user.id]);
  res.status(201).json(rows[0]);
});

router.get('/', async (req, res) => {
  const { status = null, date = null, page = 1, limit = 20 } = req.query;
  if (status && !['draft', 'published', 'cancelled'].includes(status)) throw new HttpError(400, 'Statut invalide');
  const { rows } = await pool.query(
    `SELECT ${cols}, ${count}
     FROM events
     WHERE ($1::event_status IS NULL OR status = $1)
       AND ($2::date IS NULL OR event_date::date = $2)
     ORDER BY event_date DESC
     LIMIT $3 OFFSET $4`,
    [status, date, +limit, (+page - 1) * +limit]);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const { rows: [e] } = await pool.query(`SELECT ${cols}, ${count} FROM events WHERE id=$1`, [req.params.id]);
  if (!e) throw new HttpError(404, 'Événement introuvable');
  res.json(e);
});

router.put('/:id', validate(eventSchema), async (req, res) => {
  const d = req.data;
  const { rows: [e] } = await pool.query(
    `UPDATE events SET title=$1, description=$2, location=$3, event_date=$4, max_participants=$5, updated_at=now()
     WHERE id=$6 AND status <> 'cancelled' RETURNING ${cols}`,
    [d.title, d.description, d.location, d.eventDate, d.maxParticipants, req.params.id]);
  if (!e) throw new HttpError(404, 'Événement introuvable ou annulé');
  res.json(e);
});

const transitions = { draft: ['published', 'cancelled'], published: ['cancelled'], cancelled: [] };

router.patch('/:id/status', validate(statusEventSchema), async (req, res) => {
  const { status } = req.data;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: [e] } = await client.query('SELECT status FROM events WHERE id=$1 FOR UPDATE', [req.params.id]);
    if (!e) throw new HttpError(404, 'Événement introuvable');
    if (!transitions[e.status].includes(status)) throw new HttpError(400, `Transition ${e.status} → ${status} interdite`);
    const { rows: [u] } = await client.query(
      `UPDATE events SET status=$1, updated_at=now() WHERE id=$2 RETURNING ${cols}`, [status, req.params.id]);
    if (status === 'cancelled')
      await client.query(`UPDATE registrations SET status='cancelled' WHERE event_id=$1`, [req.params.id]);
    await client.query('COMMIT');
    res.json(u);
  } catch (err) { await client.query('ROLLBACK'); throw err; }
  finally { client.release(); }
});

export default router;