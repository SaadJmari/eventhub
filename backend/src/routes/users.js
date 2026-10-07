import { Router } from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';
import { auth, allow } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { userSchema } from '../schemas/index.js';
import { HttpError } from '../middleware/error.js';

const router = Router();
router.use(auth, allow('admin'));
const cols = `id, full_name AS "fullName", email, role, created_at AS "createdAt"`;

router.get('/', async (req, res) => {
  const { rows } = await pool.query(`SELECT ${cols} FROM users ORDER BY created_at DESC`);
  res.json(rows);
});

router.post('/', validate(userSchema), async (req, res) => {
  const { fullName, email, password, role } = req.data;
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    `INSERT INTO users(full_name,email,password_hash,role) VALUES($1,$2,$3,$4) RETURNING ${cols}`,
    [fullName, email, hash, role]);
  res.status(201).json(rows[0]);
});

router.put('/:id', validate(userSchema), async (req, res) => {
  const { fullName, email, password, role } = req.data;
  const hash = await bcrypt.hash(password, 10);
  const { rows: [u] } = await pool.query(
    `UPDATE users SET full_name=$1, email=$2, password_hash=$3, role=$4 WHERE id=$5 RETURNING ${cols}`,
    [fullName, email, hash, role, req.params.id]);
  if (!u) throw new HttpError(404, 'Utilisateur introuvable');
  res.json(u);
});

router.delete('/:id', async (req, res) => {
  if (req.params.id === req.user.id) throw new HttpError(400, 'Suppression de soi-même interdite');
  const { rowCount } = await pool.query('DELETE FROM users WHERE id=$1', [req.params.id]);
  if (!rowCount) throw new HttpError(404, 'Utilisateur introuvable');
  res.status(204).end();
});

export default router;