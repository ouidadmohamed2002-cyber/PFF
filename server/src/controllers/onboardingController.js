const User = require('../models/User');

// @desc    Submit onboarding survey data
// @route   POST /api/onboarding
// @access  Public (for MVP, or Private if auth is implemented first)
exports.submitOnboarding = async (req, res) => {
    try {
        const {
            name,
            email,
            isPregnant,
            dueDate,
            birthDate,
            activityLevel,
            medicalConditions
        } = req.body;

        // Simple validation
        if (!email) {
            return res.status(400).json({ success: false, error: 'Email is required' });
        }

        // Calculate pregnancy details if pregnant
        let pregnancyDetails = {};
        if (isPregnant && dueDate) {
            const today = new Date();
            const due = new Date(dueDate);
            const diffTime = due - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const totalPregnancyDays = 280; // 40 weeks
            const daysPregnant = totalPregnancyDays - diffDays;
            const weeksPregnant = Math.floor(daysPregnant / 7);

            let trimester = 1;
            if (weeksPregnant > 12) trimester = 2;
            if (weeksPregnant > 27) trimester = 3;

            pregnancyDetails = {
                dueDate: due,
                trimester,
                weeksPregnant
            };
        }

        // Check if user exists to update, or create new
        let user = await User.findOne({ email });

        if (user) {
            // Update existing
            user.name = name || user.name;
            user.isPregnant = isPregnant !== undefined ? isPregnant : user.isPregnant;
            user.pregnancyDetails = { ...user.pregnancyDetails, ...pregnancyDetails };
            user.healthProfile = {
                activityLevel: activityLevel || user.healthProfile.activityLevel,
                medicalConditions: medicalConditions || user.healthProfile.medicalConditions
            };
            user.onboardingCompleted = true;
        } else {
            // Create new
            user = new User({
                name,
                email,
                password: 'temp_password', // Temporary for MVP flow without full auth
                isPregnant,
                pregnancyDetails,
                healthProfile: {
                    activityLevel,
                    medicalConditions
                },
                onboardingCompleted: true
            });
        }

        await user.save();

        res.status(200).json({
            success: true,
            data: user,
            message: 'Onboarding data saved successfully'
        });

    } catch (error) {
        console.error('Onboarding Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server Error processing onboarding data'
        });
    }
};
