const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('Database: Starting connection attempt...');
    console.log('Database: Connection string:', process.env.MONGODB_URI || 'mongodb://localhost/HanTransApp');
    
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost/HanTransApp', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Database: MongoDB Connected successfully');
    console.log('Database: Host:', conn.connection.host);
    console.log('Database: Database name:', conn.connection.name);
    console.log('Database: Connection state:', conn.connection.readyState);
    
    return conn;
  } catch (error) {
    console.error('Database: Connection error details:', error);
    console.error('Database: Error name:', error.name);
    console.error('Database: Error message:', error.message);
    console.error('Database: Error stack:', error.stack);
    process.exit(1);
  }
};

module.exports = connectDB;