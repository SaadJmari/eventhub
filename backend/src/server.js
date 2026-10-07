import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { notFound, errorHandler } from './middleware/error.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import eventRoutes from './routes/events.js';
import participantRoutes from './routes/participants.js';
import registrationRoutes from './routes/registrations.js';
import dashboardRoutes from './routes/dashboard.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/participants', participantRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(process.env.PORT, err => {
  if (err) {
    console.error('Listen error:', err);
    process.exit(1);
  }
  console.log('API on', process.env.PORT);
});