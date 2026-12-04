require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/auth');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'Secure Bank API' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/accounts', require('./routes/accounts'));
app.use('/api/transfer', require('./routes/transfer'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/beneficiaries', require('./routes/beneficiaries'));
app.use('/api/loans', require('./routes/loans'));
app.use('/api/cards', require('./routes/cards'));
app.use('/api/deposits', require('./routes/deposits'));
app.use('/api/bills', require('./routes/bills'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/admin', require('./routes/admin'));
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  connectDB().then(() => app.listen(process.env.PORT || 5000, () => console.log(`Secure Bank API on :${process.env.PORT || 5000}`)));
}
module.exports = app;
