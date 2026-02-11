const express = require('express');
const router = express.Router();
const Survey = require('../models/Survey');

// @route   POST /api/survey
// @desc    Save survey response
// @access  Public
router.post('/', async (req, res) => {
    try {
        // Validate required fields (Basic check, Mongoose handles strict typing)
        const { name, email, age } = req.body;
        if (!name || !email || !age) {
            return res.status(400).json({ success: false, error: 'Missing required fields' });
        }

        const newSurvey = new Survey(req.body);
        const savedSurvey = await newSurvey.save();

        res.status(201).json({
            success: true,
            data: savedSurvey,
            message: 'Survey saved successfully'
        });
    } catch (error) {
        console.error('Survey Save Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server Error saving survey'
        });
    }
});

module.exports = router;
