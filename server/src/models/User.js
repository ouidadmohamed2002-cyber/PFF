const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String, // In a real app, hash this
        required: true
    },
    isPregnant: {
        type: Boolean,
        default: true
    },
    pregnancyDetails: {
        dueDate: {
            type: Date
        },
        trimester: {
            type: Number,
            enum: [1, 2, 3],
            default: 1
        },
        weeksPregnant: {
            type: Number
        }
    },
    babyDetails: { // For postpartum
        birthDate: Date,
        name: String,
        gender: String
    },
    healthProfile: {
        activityLevel: {
            type: String,
            enum: ['sedentary', 'moderate', 'active'],
            default: 'moderate'
        },
        medicalConditions: [String], // e.g., 'diabetes', 'hypertension'
        dietaryPreferences: [String], // e.g., 'vegetarian', 'vegan'
        symptoms: [String] // e.g., 'nausea', 'back_pain'
    },
    onboardingCompleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', UserSchema);
