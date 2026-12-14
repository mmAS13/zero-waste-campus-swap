const mongoose = require('mongoose');

const connectDB = async () => {
  mongoose.set('strictQuery', true);

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  return mongoose.connect(process.env.MONGO_URI);
};

module.exports = connectDB;