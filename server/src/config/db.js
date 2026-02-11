const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas
 * Handles both Atlas (mongodb+srv://) and local (mongodb://) connections
 */
const connectDB = async () => {
    try {
        // MongoDB connection options for better stability
        const options = {
            // useNewUrlParser: true, // Deprecated in Mongoose 6+
            // useUnifiedTopology: true, // Deprecated in Mongoose 6+
            serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
            socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
        };

        // Connect to MongoDB
        const conn = await mongoose.connect(
            process.env.MONGO_URI || 'mongodb://localhost:27017/carely',
            options
        );

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        console.log(`📊 Database: ${conn.connection.name}`);

        // Handle connection events
        mongoose.connection.on('error', (err) => {
            console.error(`❌ MongoDB connection error: ${err}`);
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
        });

        mongoose.connection.on('reconnected', () => {
            console.log('✅ MongoDB reconnected');
        });

    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);

        // Provide helpful error messages
        if (error.message.includes('ECONNREFUSED')) {
            console.error('\n💡 Troubleshooting ECONNREFUSED:');
            console.error('   1. Check if MongoDB Atlas connection string is correct in .env');
            console.error('   2. Verify your IP address is whitelisted in Atlas (Network Access)');
            console.error('   3. Ensure your username and password are correct');
            console.error('   4. Check if you\'re using mongodb+srv:// (not mongodb://)');
        }

        if (error.message.includes('bad auth')) {
            console.error('\n💡 Authentication failed:');
            console.error('   1. Double-check username and password in MONGO_URI');
            console.error('   2. Ensure password doesn\'t contain special characters (or URL-encode them)');
            console.error('   3. Verify database user has correct permissions in Atlas');
        }

        if (error.message.includes('port')) {
            console.error('\n💡 Port number error:');
            console.error('   mongodb+srv:// URIs should NOT include a port number');
            console.error('   Remove :27017 or any port from your connection string');
        }

        // Exit process with failure
        process.exit(1);
    }
};

module.exports = connectDB;
