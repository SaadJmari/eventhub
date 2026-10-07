import {Router} from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { auth } from '../middleware/auth.js';
import { validate } from "../middleware/validate.js";
import { loginSchema } from '../schemas/index.js';
import { HttpError } from '../middleware/error.js';

const router = Router();

router.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.data;
  const { rows: [u] } = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
  if (!u) throw new HttpError(401, 'Identifiants invalides');
  const ok = await bcrypt.compare(password, u.password_hash);
  if (!ok) throw new HttpError(401, 'Identifiants invalides');
  const token = jwt.sign({ id: u.id, role: u.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
  res.json({ token, user: { id: u.id, fullName: u.full_name, email: u.email, role: u.role } });
});

router.get('/me', auth, async (req, res) => {
  const { rows: [u] } = await pool.query(
    'SELECT id, full_name AS "fullName", email, role FROM users WHERE id=$1',
    [req.user.id]
  );
  if (!u) throw new HttpError(401, 'Utilisateur introuvable');
  res.json(u);
});

export default router;