import { Router } from 'express';
import { pool } from '../config/db.js';
import { auth, allow } from '../middleware/auth.js';

const router = Router();
router.use(auth, allow('admin', 'staff'));

router.get('/', async (req, res) => {
  const { rows: [stats] } = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM events) AS "totalEvents",
      (SELECT COUNT(*)::int FROM events WHERE status='published') AS "publishedEvents",
      (SELECT COUNT(*)::int FROM registrations WHERE created_at::date = CURRENT_DATE) AS "todayRegistrations"`);
  const { rows: top } = await pool.query(`
    SELECT e.id, e.title, e.max_participants AS "maxParticipants",
           COUNT(r.id) FILTER (WHERE r.status <> 'cancelled')::int AS registered,
           ROUND(100.0 * COUNT(r.id) FILTER (WHERE r.status <> 'cancelled') / e.max_participants, 1) AS "fillRate"
    FROM events e LEFT JOIN registrations r ON r.event_id = e.id
    GROUP BY e.id ORDER BY "fillRate" DESC LIMIT 5`);
  res.json({ ...stats, topEvents: top });
});

export default router;