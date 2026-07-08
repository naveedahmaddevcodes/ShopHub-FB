// src/config/db.js
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    console.log("MONGO_URI: ", process.env.MONGO_URI); // Log to check if the URI is loaded correctly
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // useNewUrlParser, useUnifiedTopology not needed with modern mongoose
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    throw error;
  }
};

export default connectDB;
