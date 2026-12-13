import mongoose from 'mongoose';

export const dbState = {
  mode: 'local-json', // 'mongodb' | 'local-json'
  uri: '',
  connectedAt: null,
};

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai-resume-analyzer';
  dbState.uri = uri;

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2200,
      maxPoolSize: 20,
    });
    dbState.mode = 'mongodb';
    dbState.connectedAt = new Date().toISOString();
    console.log(`[DB] Connected to MongoDB (${uri})`);
    return 'mongodb';
  } catch (err) {
    dbState.mode = 'local-json';
    dbState.connectedAt = new Date().toISOString();
    console.log(
      `[DB] Local MongoDB daemon not detected on ${uri} (${err.message}).`
    );
    console.log(
      `[DB] Running in Zero-Config Local Persistent Mode (server/data/local-db.json).`
    );
    return 'local-json';
  }
};

export const isValidObjectId = (id) => {
  return typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id);
};

export const generateObjectId = () => {
  return new mongoose.Types.ObjectId().toString();
};
