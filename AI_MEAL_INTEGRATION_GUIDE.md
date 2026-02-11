# AI Meal Suggestions - Google Gemini Integration Guide

## ✅ Migration Complete: OpenAI → Google Gemini

All OpenAI code has been replaced with Google Gemini API integration.

---

## Files Updated

1. **Backend API Route**: `server/src/routes/aiMeals.js` ✅ **UPDATED TO GEMINI**
2. **Frontend Modal**: `client/src/components/MealPreferencesModal.jsx` ✅ (No changes needed)
3. **AI Meal Section**: `client/src/components/AiMealSection.jsx` ✅ (No changes needed)
4. **Helper Functions**: `client/src/utils/aiMealHelpers.js` ✅ (No changes needed)

---

## Backend Changes

### Google Gemini API Integration

**API Endpoint Used:**
```
https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
```

**Model:** `gemini-1.5-flash` (Fast, efficient, free tier available)

**Key Features:**
- ✅ NO OpenAI imports or dependencies
- ✅ Uses native `fetch` API (no additional packages needed)
- ✅ Strict JSON response format (`responseMimeType: "application/json"`)
- ✅ Robust error handling with fallback meals
- ✅ JSON parsing with markdown cleanup
- ✅ Comprehensive validation of response structure

---

## Setup Instructions

### 1. Get Your Free Gemini API Key

1. Visit: https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

**NO BILLING REQUIRED** - Gemini has a generous free tier!

### 2. Add API Key to Environment

Update `server/.env`:

```env
# Google Gemini API Key (NO billing required)
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Remove OpenAI Package (Optional Cleanup)

```bash
cd server
npm uninstall openai
```

### 4. Server Route Already Registered

The route is already configured in `server/src/index.js`:
```javascript
app.use('/api/ai-meals', require('./routes/aiMeals'));
```

---

## How It Works

### Request Flow

1. **User fills preferences** in `MealPreferencesModal`
2. **Frontend calls** `POST /api/ai-meals/generate`
3. **Backend constructs prompt** with pregnancy week, preferences, allergies
4. **Gemini API called** with strict JSON response format
5. **Response parsed** and validated
6. **Meals returned** to frontend
7. **Displayed** as animated cards

### Gemini Prompt Structure

```javascript
const prompt = `You are a certified nutritionist specializing in prenatal nutrition.
Generate a meal plan for a mom who is pregnant (week ${week}, trimester ${trimester}).

Dietary restrictions: ${restrictions}
Target calories: ${calorieTarget} per day.

CRITICAL: Respond with ONLY valid JSON. No markdown, no code blocks.

Return ONLY this JSON structure:
{
  "meals": [
    {"type": "breakfast", "name": "...", "description": "...", "emoji": "🥣", "calories": 350},
    {"type": "lunch", "name": "...", "description": "...", "emoji": "🥗", "calories": 450},
    {"type": "dinner", "name": "...", "description": "...", "emoji": "🍗", "calories": 500},
    {"type": "snack", "name": "...", "description": "...", "emoji": "🍎", "calories": 150}
  ],
  "tips": ["tip 1", "tip 2", "tip 3"]
}`;
```

### Response Parsing

```javascript
// Extract text from Gemini response
const responseText = geminiData.candidates[0].content.parts[0].text;

// Clean markdown code blocks if present
const cleanedText = responseText
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();

// Parse JSON safely
const mealPlan = JSON.parse(cleanedText);

// Validate structure
if (!mealPlan.meals || mealPlan.meals.length !== 4) {
    throw new Error('Invalid meal plan structure');
}
```

---

## Error Handling

### Automatic Fallback

If Gemini API fails for any reason:
- ❌ API key missing
- ❌ Network error
- ❌ Invalid JSON response
- ❌ Quota exceeded

**→ System automatically provides healthy fallback meal plan**

### Fallback Meal Plan

```javascript
{
  "meals": [
    {
      "type": "breakfast",
      "name": "Oatmeal with Berries & Nuts",
      "description": "Whole grain oats provide fiber...",
      "emoji": "🥣",
      "calories": 380
    },
    // ... 3 more meals
  ],
  "tips": [
    "Stay hydrated - aim for 8-10 glasses daily",
    "Include iron-rich foods with vitamin C",
    "Eat small, frequent meals"
  ]
}
```

---

## Testing

### 1. Start Backend
```bash
cd server
npm start
```

### 2. Start Frontend
```bash
cd client
npm start
```

### 3. Test AI Meal Generation

1. Navigate to Dashboard
2. Click **"Get AI Meal Suggestions"**
3. Select preferences (vegetarian, allergies, etc.)
4. Click **"Generate My Meal Plan"**
5. Wait for Gemini to generate meals (~2-3 seconds)
6. View animated meal cards with tips

### 4. Test Fallback

To test fallback behavior:
1. Remove or invalidate `GEMINI_API_KEY` in `.env`
2. Restart server
3. Try generating meals
4. Should see fallback meal plan

---

## API Comparison

| Feature | OpenAI | Google Gemini |
|---------|--------|---------------|
| **Free Tier** | ❌ Requires billing | ✅ Generous free tier |
| **Setup** | Credit card required | ✅ No billing info |
| **Speed** | ~2-4 seconds | ✅ ~1-2 seconds |
| **JSON Mode** | ✅ Native | ✅ Native (`responseMimeType`) |
| **Cost** | $0.002/1K tokens | ✅ FREE (60 requests/min) |

---

## Frontend Integration

**No changes needed!** The frontend components work identically:

```javascript
// Dashboard.jsx
const handleGenerateAiMeals = async (preferences) => {
    const result = await generateAiMealPlan(preferences);
    setAiMeals(result.data);
    saveAiMeals(result.data);
};

// Same API endpoint
POST http://localhost:5000/api/ai-meals/generate
```

---

## Features Summary

✅ **Google Gemini API** (gemini-1.5-flash)  
✅ **NO OpenAI** dependencies  
✅ **NO billing** required  
✅ **Strict JSON** response format  
✅ **Automatic fallback** meals  
✅ **Dietary preferences** (vegetarian, vegan, gluten-free, dairy-free)  
✅ **Allergy filtering**  
✅ **Calorie customization**  
✅ **Trimester-specific** nutrition  
✅ **Robust error handling**  
✅ **Production-ready** parsing  

---

## Troubleshooting

### "GEMINI_API_KEY not found"
→ Add your API key to `server/.env`

### "Invalid JSON response"
→ Gemini occasionally adds markdown. The code automatically cleans it.

### "Quota exceeded"
→ Free tier: 60 requests/minute. Fallback activates automatically.

### Meals not appearing
→ Check browser console and server logs for errors

---

## Next Steps

1. ✅ Add `GEMINI_API_KEY` to `server/.env`
2. ✅ Restart server
3. ✅ Test meal generation
4. ✅ Enjoy free AI-powered meal plans!

**No billing information required! 🎉**
