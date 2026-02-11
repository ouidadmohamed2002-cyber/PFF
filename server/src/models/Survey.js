const mongoose = require('mongoose');

const SurveySchema = new mongoose.Schema({
    // Mom Personal
    name: { type: String, required: true },
    email: { type: String, required: true },
    age: { type: Number, required: true },
    height: Number,
    weight: Number,
    bloodType: String,

    // Baby / Pregnancy
    isPregnant: { type: Boolean, default: true },
    dueDate: Date,
    isTwins: { type: Boolean, default: false },
    calculatedWeeks: Number,

    // Dynamic Baby Fields
    babyWeight: String,
    babyLength: String,
    kickCount: Number,
    movementPattern: String,
    babyPosition: String,
    checkupFrequency: String,
    babyHealthConditions: String,

    // Health & Lifestyle
    activityLevel: { type: String, enum: ['sedentary', 'moderate', 'active'], default: 'moderate' },
    smokingStatus: { type: String, enum: ['never', 'quit', 'current'], default: 'never' },
    allergies: String,
    medicalConditions: String,

    submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Survey', SurveySchema);
