import bcrypt from 'bcrypt';
import { pool } from './config/db.js';

const hash = await bcrypt.hash('Password123!', 10);
await pool.query('TRUNCATE registrations, participants, events, users CASCADE');

const { rows: users } = await pool.query(
  `INSERT INTO users(full_name,email,password_hash,role) VALUES
   ('Admin','admin@eventhub.com',$1,'admin'),('Staff','staff@eventhub.com',$1,'staff') RETURNING id`, [hash]);

const evDefs = [
  ['Conférence Tech', 'published', 30], ['Workshop React', 'published', 10],
  ['Meetup Node', 'draft', 20], ['Hackathon', 'published', 15], ['Gala annuel', 'cancelled', 25]
];
const events = [];
for (const [i, [title, status, max]] of evDefs.entries()) {
  const { rows } = await pool.query(
    `INSERT INTO events(title,description,location,event_date,max_participants,status,created_by)
     VALUES($1,$2,'Marrakech', now() + ($3 || ' days')::interval, $4, $5, $6) RETURNING id`,
    [title, `Description ${title}`, String(i + 3), max, status, users[0].id]);
  events.push(rows[0].id);
}

const parts = [];
for (let i = 1; i <= 10; i++) {
  const { rows } = await pool.query(
    `INSERT INTO participants(full_name,email,phone) VALUES($1,$2,$3) RETURNING id`,
    [`Participant ${i}`, `p${i}@mail.com`, `06000000${String(i).padStart(2, '0')}`]);
  parts.push(rows[0].id);
}

const statuses = ['confirmed', 'pending', 'cancelled'];
for (let i = 0; i < 20; i++) {
  const ev = i < 8 ? 0 : i < 14 ? 1 : i < 17 ? 3 : 4;
  const st = ev === 4 ? 'cancelled' : statuses[i % 3];
  await pool.query('INSERT INTO registrations(event_id,participant_id,status) VALUES($1,$2,$3)',
    [events[ev], parts[i % 10], st]);
}
console.log('Seed OK');
await pool.end();