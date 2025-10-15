const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoOptions = {
      // These options are no longer needed in MongoDB driver v4.0.0+
      // but keeping them with a warning for backward compatibility
      // useNewUrlParser: true,
      // useUnifiedTopology: true,
    };

    await mongoose.connect(process.env.DATABASE_URL, mongoOptions);
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = { connectDB };