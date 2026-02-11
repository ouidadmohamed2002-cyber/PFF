const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Basic route
app.get('/', (req, res) => {
    res.send('Carely API is running...');
});

// Define Routes
app.use('/api/onboarding', require('./routes/onboarding'));
app.use('/api/survey', require('./routes/survey'));
app.use('/api/ai-meals', require('./routes/aiMeals')); // ✅ AI Meals Route

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    console.log(`✅ AI Meals API available at: http://localhost:${PORT}/api/ai-meals/generate`);
});
