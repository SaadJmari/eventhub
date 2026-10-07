import fs from 'fs';
import { pool } from './config/db.js';

const sql = fs.readFileSync(new URL('../../db/schema.sql', import.meta.url), 'utf8');
await pool.query(sql);
console.log('Migration OK');
await pool.end();