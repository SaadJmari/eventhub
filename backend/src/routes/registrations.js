import { Router } from 'express';
import { pool } from '../config/db.js';
import { auth, allow } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { registrationSchema, statusRegSchema } from '../schemas/index.js';
import { HttpError } from '../middleware/error.js';

const router = Router();
router.use(auth, allow('admin', 'staff'));

const countActive = async (c, eventId) =>
  (await c.query(`SELECT COUNT(*)::int n FROM registrations WHERE event_id=$1 AND status <> 'cancelled'`, [eventId])).rows[0].n;

router.post('/', validate(registrationSchema), async (req, res) => {
  const { eventId, participantId } = req.data;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: [ev] } = await client.query('SELECT status, max_participants FROM events WHERE id=$1 FOR UPDATE', [eventId]);
    if (!ev) throw new HttpError(404, 'Événement introuvable');
    if (ev.status !== 'published') throw new HttpError(400, 'Événement non publié');
    const p = await client.query('SELECT 1 FROM participants WHERE id=$1', [participantId]);
    if (!p.rowCount) throw new HttpError(404, 'Participant introuvable');
    if ((await countActive(client, eventId)) >= ev.max_participants) throw new HttpError(400, 'Événement complet');
    const { rows } = await client.query(
      `INSERT INTO registrations(event_id, participant_id) VALUES($1,$2)
       RETURNING id, event_id AS "eventId", participant_id AS "participantId", status, created_at AS "createdAt"`,
      [eventId, participantId]);
    await client.query('COMMIT');
    res.status(201).json(rows[0]);
  } catch (err) { await client.query('ROLLBACK'); throw err; }
  finally { client.release(); }
});

router.get('/', async (req, res) => {
  const { eventId = null, status = null, page = 1, limit = 50 } = req.query;
  const { rows } = await pool.query(
    `SELECT r.id, r.status, r.created_at AS "createdAt",
            r.event_id AS "eventId", e.title AS "eventTitle",
            r.participant_id AS "participantId", p.full_name AS "participantName", p.email AS "participantEmail"
     FROM registrations r
     JOIN events e ON e.id = r.event_id
     JOIN participants p ON p.id = r.participant_id
     WHERE ($1::uuid IS NULL OR r.event_id = $1)
       AND ($2::reg_status IS NULL OR r.status = $2)
     ORDER BY r.created_at DESC
     LIMIT $3 OFFSET $4`,
    [eventId, status, +limit, (+page - 1) * +limit]);
  res.json(rows);
});

router.patch('/:id/status', validate(statusRegSchema), async (req, res) => {
  const { status } = req.data;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: [reg] } = await client.query('SELECT * FROM registrations WHERE id=$1 FOR UPDATE', [req.params.id]);
    if (!reg) throw new HttpError(404, 'Inscription introuvable');
    const { rows: [ev] } = await client.query('SELECT status, max_participants FROM events WHERE id=$1 FOR UPDATE', [reg.event_id]);
    if (ev.status === 'cancelled') throw new HttpError(400, 'Événement annulé');
    if (reg.status === 'cancelled' && status !== 'cancelled' && (await countActive(client, reg.event_id)) >= ev.max_participants)
      throw new HttpError(400, 'Événement complet');
    const { rows: [u] } = await client.query('UPDATE registrations SET status=$1 WHERE id=$2 RETURNING *', [status, req.params.id]);
    await client.query('COMMIT');
    res.json(u);
  } catch (err) { await client.query('ROLLBACK'); throw err; }
  finally { client.release(); }
});

export default router;