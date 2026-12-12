
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/records', require('./routes/recordsRoutes'));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api', (_req, res) => res.status(404).json({ message: 'API route not found' }));

if (process.env.NODE_ENV === 'production') {
  const frontend = path.join(__dirname, '../frontend/dist');
  app.use(express.static(frontend));
  app.get('/{*route}', (_req, res) => res.sendFile(path.join(frontend, 'index.html')));
} else {
  app.get('/', (_req, res) => res.send('FinWise Backend is Running Successfully!'));
}

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`FinWise Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
