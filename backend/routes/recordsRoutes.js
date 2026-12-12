const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const router = express.Router();
const Record = mongoose.model('FinanceRecord', new mongoose.Schema({
  _id: String,
  owner: { type: String, required: true, index: true },
  kind: { type: String, required: true },
  recordId: { type: String, required: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
}, { timestamps: true }));

const text = (limit) => (value) => typeof value === 'string' && value.length <= limit;
const requiredText = (value) => text(120)(value) && value.trim().length > 0;
const amount = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const positive = (value) => amount(value) && value > 0;
const date = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const optionalDate = (value) => value === '' || date(value);
const schemas = {
  transactions: {
    title: requiredText, amount: positive, category: requiredText,
    type: (value) => value === 'Income' || value === 'Expense' || value === 'income' || value === 'expense',
    date, note: text(1000),
  },
  budgets: {
    title: requiredText, category: requiredText, limit: positive, spent: amount,
    month: (value) => typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value),
  },
  goals: {
    title: requiredText, targetAmount: positive, savedAmount: amount,
    icon: text(32), deadline: optionalDate, description: text(1000),
  },
};

router.use((req, res, next) => {
  const auth = req.get('Authorization')?.match(/^Bearer (\S+)$/i);
  try {
    const claims = jwt.verify(auth?.[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof claims.id !== 'string' || !/^[a-f0-9]{24}$/i.test(claims.id)) {
      throw new Error('Invalid account');
    }
    req.owner = claims.id;
    next();
  } catch {
    res.status(401).json({ message: 'Sign in again to access your saved data.' });
  }
});

router.get('/', async (req, res) => {
  const rows = await Record.find({ owner: req.owner }).sort({ createdAt: 1, _id: 1 }).lean();
  const records = { transactions: [], budgets: [], goals: [] };
  for (const row of rows) {
    if (Object.hasOwn(records, row.kind)) {
      records[row.kind].push({ ...row.data, id: row.recordId });
    }
  }
  records.transactions.reverse();
  res.set('Cache-Control', 'no-store').json(records);
});

router.param('kind', (req, res, next, kind) => {
  if (!Object.hasOwn(schemas, kind)) return res.sendStatus(404);
  next();
});

router.param('id', (req, res, next, id) => {
  if (!/^[a-z\d-]{1,64}$/i.test(id)) return res.sendStatus(400);
  req.recordKey = `${req.owner}:${req.params.kind}:${id}`;
  next();
});

router.put('/:kind/:id', async (req, res) => {
  const { kind, id } = req.params;
  const data = {};
  for (const [key, validate] of Object.entries(schemas[kind])) {
    const value = req.body?.[key];
    if (!validate(value)) return res.status(400).json({ message: `Invalid ${key}.` });
    data[key] = value;
  }
  if (kind === 'goals' && data.savedAmount > data.targetAmount) {
    return res.status(400).json({ message: 'Saved amount exceeds the target.' });
  }
  const filter = { _id: req.recordKey, owner: req.owner };
  const update = { $set: { data }, $setOnInsert: { kind, recordId: id } };
  try {
    await Record.updateOne(filter, update, { upsert: true });
  } catch (error) {
    if (error.code !== 11000) throw error;
    await Record.updateOne(filter, update);
  }
  res.sendStatus(204);
});

router.delete('/:kind/:id', async (req, res) => {
  await Record.deleteOne({ _id: req.recordKey, owner: req.owner });
  res.sendStatus(204);
});

router.use((error, _req, res, _next) => {
  console.error('Finance records request failed:', error.name);
  res.status(500).json({ message: 'Unable to access your saved data. Try again.' });
});

module.exports = router;
