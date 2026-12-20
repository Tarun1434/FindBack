import mongoose from 'mongoose';

const STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

const sanitizeError = (message = '') =>
  message.replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, 'mongodb$1://***:***@');

const registerConnectionListeners = () => {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.log('Mongoose connection event: connected');
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('Mongoose connection event: disconnected');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`Mongoose connection event error: ${sanitizeError(err.message)}`);
  });
};

export const getDatabaseStatus = () => {
  return STATE_LABELS[mongoose.connection.readyState] || 'unknown';
};

export const isDatabaseConnected = () => {
  return mongoose.connection.readyState === 1;
};

const connectDB = async () => {
  registerConnectionListeners();

  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.warn('Warning: MONGODB_URI is not set in server/.env.');
    console.warn('Add your MongoDB Atlas or local MongoDB URI as MONGODB_URI to enable database features.');
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      dbName: 'findback',
      serverSelectionTimeoutMS: 5000,
    });
    // Only log host and database name — never log the URI or credentials
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (error) {
    // Sanitize error output so credentials can never leak in logs
    console.error(`MongoDB connection failed: ${sanitizeError(error.message)}`);
    console.error('Check MONGODB_URI in server/.env (and your MongoDB Atlas IP whitelist or local MongoDB service).');
    return false;
  }
};

export default connectDB;
