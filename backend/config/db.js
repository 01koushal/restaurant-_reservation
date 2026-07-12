const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas using the connection string in MONGO_URI.
 * The process exits if the connection fails, since the API cannot
 * function without a database connection.
 */
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not configured');
    }

    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
