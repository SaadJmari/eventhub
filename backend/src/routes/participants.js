import { Router } from 'express';
import { pool } from '../config/db.js';
import { auth, allow } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { participantSchema } from '../schemas/index.js';
import { HttpError } from '../middleware/error.js';

const router = Router();
router.use(auth, allow('admin', 'staff'));
const cols = `id, full_name AS "fullName", email, phone, created_at AS "createdAt"`;

router.post('/', validate(participantSchema), async (req, res) => {
  const { fullName, email, phone } = req.data;
  const { rows } = await pool.query(
    `INSERT INTO participants(full_name,email,phone) VALUES($1,$2,$3) RETURNING ${cols}`, [fullName, email, phone]);
  res.status(201).json(rows[0]);
});

router.get('/', async (req, res) => {
  const s = `%${req.query.search || ''}%`;
  const { rows } = await pool.query(
    `SELECT ${cols} FROM participants WHERE full_name ILIKE $1 OR email ILIKE $1 ORDER BY created_at DESC`, [s]);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const { rows: [p] } = await pool.query(`SELECT ${cols} FROM participants WHERE id=$1`, [req.params.id]);
  if (!p) throw new HttpError(404, 'Participant introuvable');
  res.json(p);
});

router.put('/:id', validate(participantSchema), async (req, res) => {
  const { fullName, email, phone } = req.data;
  const { rows: [p] } = await pool.query(
    `UPDATE participants SET full_name=$1, email=$2, phone=$3 WHERE id=$4 RETURNING ${cols}`,
    [fullName, email, phone, req.params.id]);
  if (!p) throw new HttpError(404, 'Participant introuvable');
  res.json(p);
});

router.delete('/:id', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM participants WHERE id=$1', [req.params.id]);
  if (!rowCount) throw new HttpError(404, 'Participant introuvable');
  res.status(204).end();
});

export default router;