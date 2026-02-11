/**
 * AI Meal Suggestions API Route - Google Gemini Integration
 * Uses Official @google/generative-ai SDK
 * 
 * Model: gemini-1.5-flash
 * SDK: @google/generative-ai
 */

const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const router = express.Router();

/**
 * POST /api/ai-meals/generate
 * Generate AI-powered meal plan using Google Gemini API
 */
router.post('/generate', async (req, res) => {
    console.log('\n🍽️  ===== AI MEAL GENERATION REQUEST =====');
    console.log('📥 Request body:', JSON.stringify(req.body, null, 2));
    console.log('⏰ Timestamp:', new Date().toISOString());

    try {
        const {
            week,
            preferences = [],
            allergies = '',
            dietType = 'balanced',
            trimester = 1,
            calorieTarget = 2000
        } = req.body;

        // Validate required fields
        if (!week) {
            console.error('❌ Validation Error: Week is required');
            return res.status(400).json({
                success: false,
                error: 'Week is required'
            });
        }

        // Check Gemini API key
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error('⚠️  CRITICAL: GEMINI_API_KEY not found in environment');
            console.error('📍 Current env keys:', Object.keys(process.env).filter(k => k.includes('GEMINI')));
            console.log('📦 Using fallback meal plan');
            return res.status(200).json({
                success: true,
                fallback: true,
                data: getFallbackMealPlan(week, trimester),
                metadata: {
                    reason: 'GEMINI_API_KEY not configured',
                    week,
                    trimester
                }
            });
        }

        console.log('✅ Gemini API key found (length:', apiKey.length, 'chars)');
        console.log(`📊 Parameters: Week ${week}, Trimester ${trimester}, Calories ${calorieTarget}`);

        // Build pregnancy stage context
        const stageContext = trimester === 'postpartum'
            ? `postpartum (${week} weeks after birth)`
            : `pregnant (week ${week}, trimester ${trimester})`;

        // Build dietary restrictions
        const restrictions = [];
        if (preferences.includes('vegetarian')) restrictions.push('vegetarian');
        if (preferences.includes('vegan')) restrictions.push('vegan');
        if (preferences.includes('glutenFree')) restrictions.push('gluten-free');
        if (preferences.includes('dairyFree')) restrictions.push('dairy-free');
        if (allergies) restrictions.push(`allergic to: ${allergies}`);

        const restrictionsText = restrictions.length > 0
            ? `Dietary restrictions: ${restrictions.join(', ')}.`
            : 'No dietary restrictions.';

        console.log(`🥗 Dietary info: ${restrictionsText}`);

        // Create prompt for Gemini
        const prompt = `You are a certified prenatal nutritionist. Generate a meal plan for a mom who is ${stageContext}.

${restrictionsText}
Target: ${calorieTarget} calories/day.

CRITICAL: Return ONLY valid JSON with this EXACT structure:
{
  "meals": [
    {"type": "breakfast", "name": "Oatmeal with Berries", "description": "Fiber-rich oats provide energy. Berries add antioxidants.", "emoji": "🥣", "calories": 350},
    {"type": "lunch", "name": "Grilled Chicken Salad", "description": "Lean protein supports growth. Greens provide folate.", "emoji": "🥗", "calories": 450},
    {"type": "dinner", "name": "Salmon with Quinoa", "description": "Omega-3 for brain development. Quinoa adds protein.", "emoji": "🍗", "calories": 500},
    {"type": "snack", "name": "Greek Yogurt", "description": "Calcium for bones. Probiotics for digestion.", "emoji": "🥛", "calories": 150}
  ],
  "tips": ["Stay hydrated with 8-10 glasses daily", "Include iron-rich foods with vitamin C", "Eat small, frequent meals"]
}

Return ONLY the JSON object. No markdown, no code blocks, no explanatory text.`;

        console.log('🤖 Initializing Google Gemini AI SDK...');
        console.log(`📡 Model: gemini-1.5-flash`);

        // Initialize Gemini AI with official SDK
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        console.log('📤 Sending request to Gemini...');

        // Generate content using SDK
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log('✅ Gemini API responded successfully');
        console.log('📝 Raw response (first 200 chars):', text.substring(0, 200));

        // Parse JSON response with robust error handling
        let mealPlan;
        try {
            // Clean any potential markdown artifacts
            let cleanedText = text.trim();

            // Remove markdown code blocks if present
            cleanedText = cleanedText
                .replace(/^```json\s*/i, '')
                .replace(/^```\s*/i, '')
                .replace(/```\s*$/i, '')
                .trim();

            console.log('🧹 Cleaned text (first 200 chars):', cleanedText.substring(0, 200));

            // Parse JSON
            mealPlan = JSON.parse(cleanedText);
            console.log('✅ Successfully parsed JSON');

        } catch (parseError) {
            console.error('❌ JSON Parse Error:', parseError.message);
            console.error('📄 Failed to parse text:', text.substring(0, 500));
            throw new Error(`JSON parsing failed: ${parseError.message}`);
        }

        // Validate meal plan structure
        if (!mealPlan.meals || !Array.isArray(mealPlan.meals)) {
            console.error('❌ Invalid structure: meals is not an array');
            console.error('📦 Received:', JSON.stringify(mealPlan, null, 2));
            throw new Error('Invalid meal plan structure: meals must be an array');
        }

        if (mealPlan.meals.length !== 4) {
            console.error(`❌ Invalid structure: Expected 4 meals, got ${mealPlan.meals.length}`);
            throw new Error(`Expected 4 meals, got ${mealPlan.meals.length}`);
        }

        // Validate each meal has required fields
        const requiredFields = ['type', 'name', 'description', 'emoji', 'calories'];
        for (let i = 0; i < mealPlan.meals.length; i++) {
            const meal = mealPlan.meals[i];
            for (const field of requiredFields) {
                if (!meal[field] && meal[field] !== 0) {
                    console.error(`❌ Meal ${i} missing field: ${field}`);
                    console.error('Meal data:', JSON.stringify(meal, null, 2));
                    throw new Error(`Meal ${i} missing required field: ${field}`);
                }
            }
        }

        // Validate tips
        if (!mealPlan.tips || !Array.isArray(mealPlan.tips) || mealPlan.tips.length === 0) {
            console.warn('⚠️  Tips missing or invalid, adding defaults');
            mealPlan.tips = [
                'Stay hydrated throughout the day',
                'Eat small, frequent meals',
                'Include protein in every meal'
            ];
        }

        console.log('✅ Meal plan validated successfully');
        console.log(`🍽️  Generated: ${mealPlan.meals.length} meals, ${mealPlan.tips.length} tips`);
        console.log('Meals:', mealPlan.meals.map(m => `${m.emoji} ${m.name}`).join(', '));

        // Return successful response
        return res.status(200).json({
            success: true,
            data: mealPlan,
            metadata: {
                week,
                trimester,
                preferences,
                calorieTarget,
                generatedAt: new Date().toISOString(),
                provider: 'Google Gemini (gemini-1.5-flash)',
                sdk: '@google/generative-ai'
            }
        });

    } catch (error) {
        console.error('\n❌ ===== ERROR IN AI MEAL GENERATION =====');
        console.error('Error type:', error.name);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);

        // Log specific Gemini API errors
        if (error.message.includes('API key')) {
            console.error('💡 API Key Issue: Check if GEMINI_API_KEY is valid');
            console.error('   Get a new key at: https://aistudio.google.com/app/apikey');
        } else if (error.message.includes('quota')) {
            console.error('💡 Quota Exceeded: Free tier limit reached');
        } else if (error.message.includes('model')) {
            console.error('💡 Model Error: gemini-1.5-flash may not be available');
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
            console.error('💡 Network Error: Check internet connection');
        }

        // ALWAYS return 200 with fallback meal plan
        console.log('📦 Returning fallback meal plan to ensure UI works');

        return res.status(200).json({
            success: true,
            fallback: true,
            data: getFallbackMealPlan(req.body.week || 20, req.body.trimester || 2),
            metadata: {
                week: req.body.week || 20,
                trimester: req.body.trimester || 2,
                note: 'Using fallback meal plan due to AI service error',
                error: error.message,
                errorType: error.name
            }
        });
    }
});

/**
 * Fallback meal plan when AI service is unavailable
 * GUARANTEED to work and return valid structure
 */
function getFallbackMealPlan(week, trimester) {
    const isPostpartum = trimester === 'postpartum';

    console.log(`📦 Generating fallback meal plan for week ${week}, trimester ${trimester}`);

    return {
        meals: [
            {
                type: 'breakfast',
                name: 'Oatmeal with Berries & Almonds',
                description: 'Whole grain oats provide sustained energy and fiber. Fresh berries add antioxidants and vitamins. Almonds offer healthy fats and protein essential for baby\'s development.',
                emoji: '🥣',
                calories: 380
            },
            {
                type: 'lunch',
                name: 'Grilled Salmon Salad',
                description: 'Omega-3 rich salmon supports baby\'s brain development. Mixed greens provide folate and iron. Light vinaigrette adds healthy fats without excess calories.',
                emoji: '🥗',
                calories: 480
            },
            {
                type: 'dinner',
                name: 'Chicken Stir-Fry with Brown Rice',
                description: 'Lean protein from chicken supports tissue growth. Colorful vegetables provide vitamins A, C, and K. Brown rice adds complex carbohydrates for sustained energy.',
                emoji: '🍗',
                calories: 520
            },
            {
                type: 'snack',
                name: 'Greek Yogurt with Honey',
                description: 'High in protein and calcium for strong bones and teeth. Probiotics support healthy digestion. Natural honey provides quick energy and natural sweetness.',
                emoji: '🥛',
                calories: 180
            }
        ],
        tips: isPostpartum ? [
            'Stay hydrated - aim for 10-12 glasses of water daily, especially if breastfeeding',
            'Include protein in every meal to support recovery and milk production',
            'Eat small, frequent meals to maintain stable energy levels throughout the day'
        ] : [
            'Eat small, frequent meals to manage nausea and maintain stable blood sugar levels',
            'Include iron-rich foods and pair with vitamin C sources for better absorption',
            'Stay hydrated - aim for 8-10 glasses of water daily to support increased blood volume'
        ]
    };
}

module.exports = router;
