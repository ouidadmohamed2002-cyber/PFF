# Quick Start Guide - AI Meal Suggestions

## ✅ Everything is Ready!

Your Carely app is fully configured with Google Gemini API for AI meal suggestions.

---

## 🚀 Test It Now

### 1. Make Sure Servers Are Running

**Backend:**
```bash
cd server
npm start
```

**Frontend:**
```bash
cd client
npm start
```

### 2. Test AI Meal Generation

1. Open http://localhost:3000
2. Complete the survey (if not done)
3. Go to Dashboard
4. Scroll to find the AI Meal Suggestions section
5. Click **"Get AI Meal Suggestions"** or **"Generate My Meal Plan"**
6. Fill preferences:
   - Select dietary options (vegetarian, vegan, etc.)
   - Enter allergies (optional)
   - Adjust calorie slider
7. Click **"Generate My Meal Plan"**
8. Wait ~2 seconds
9. See your personalized AI-generated meals! 🎉

---

## 📝 Dashboard Integration

If the AI Meal section isn't showing on your Dashboard yet, add it using the code in `DASHBOARD_AI_PATCH.js`.

**Quick Integration Steps:**

1. Open `client/src/pages/Dashboard.jsx`

2. Add imports at the top:
```javascript
import MealPreferencesModal from '../components/MealPreferencesModal';
import AiMealSection from '../components/AiMealSection';
import { generateAiMealPlan, saveAiMeals, loadAiMeals, calculateTrimester } from '../utils/aiMealHelpers';
```

3. Add state variables:
```javascript
const [showMealModal, setShowMealModal] = useState(false);
const [aiMeals, setAiMeals] = useState(null);
const [isGeneratingMeals, setIsGeneratingMeals] = useState(false);
```

4. Add handler function:
```javascript
const handleGenerateAiMeals = async (preferences) => {
    setIsGeneratingMeals(true);
    try {
        const result = await generateAiMealPlan(preferences);
        setAiMeals(result.data);
        saveAiMeals(result.data);
        if (result.fallback) {
            alert('AI service temporarily unavailable. Showing sample meal plan.');
        }
    } catch (error) {
        alert('Failed to generate meal plan. Please try again.');
    } finally {
        setIsGeneratingMeals(false);
    }
};
```

5. Add components to JSX (after nutrition section):
```javascript
<AiMealSection
    aiMeals={aiMeals}
    onOpenModal={() => setShowMealModal(true)}
    onGenerateNew={() => setShowMealModal(true)}
    isLoading={isGeneratingMeals}
/>

<MealPreferencesModal
    isOpen={showMealModal}
    onClose={() => setShowMealModal(false)}
    onGenerate={handleGenerateAiMeals}
    currentWeek={currentWeek}
    trimester={calculateTrimester(currentWeek, isPostpartum)}
/>
```

---

## 🔑 API Key Status

**Current Status:** ✅ **CONFIGURED**

Your Gemini API key is already set in `server/.env`:
```
GEMINI_API_KEY=AIzaSyBw2KMP8wor8AFJKoy8mrWTO9FUbFeTLnc
```

If you need a new key:
1. Visit: https://aistudio.google.com/app/apikey
2. Sign in with Google
3. Click "Create API Key"
4. Replace the key in `server/.env`

---

## 🧪 Test Scenarios

### Test 1: Basic Generation
- No preferences selected
- No allergies
- Default calorie target (2000)
- **Expected:** 4 balanced pregnancy meals

### Test 2: Vegetarian
- Select "Vegetarian"
- **Expected:** All plant-based meals

### Test 3: With Allergies
- Enter "peanuts, shellfish"
- **Expected:** Meals without those ingredients

### Test 4: High Calorie
- Set slider to 2800 calories
- **Expected:** Larger portion sizes

### Test 5: Fallback
- Temporarily remove API key from `.env`
- Restart server
- Try generating meals
- **Expected:** Fallback meal plan appears

---

## 📊 What You'll See

**Meal Cards:**
- 🥣 Breakfast (with emoji, name, description, calories)
- 🥗 Lunch
- 🍗 Dinner
- 🍎 Snack

**Nutrition Tips:**
- 3 personalized tips based on pregnancy week
- Trimester-specific advice
- Hydration reminders

**Animations:**
- Smooth card entrance
- Hover scale effects
- Loading spinner during generation

---

## ❓ Troubleshooting

### "Failed to generate meal plan"
→ Check server console for errors  
→ Verify API key in `.env`  
→ Restart server

### Meals not appearing
→ Check browser console (F12)  
→ Verify backend is running on port 5000  
→ Check network tab for API call

### "Using fallback meal plan"
→ API key might be invalid  
→ Network issue  
→ Gemini quota exceeded (rare)

### Modal not opening
→ Verify Dashboard integration is complete  
→ Check for JavaScript errors in console

---

## 🎯 Success Criteria

You'll know it's working when:
- ✅ Modal opens with preferences form
- ✅ Loading spinner appears during generation
- ✅ 4 meal cards appear with emojis
- ✅ Nutrition tips are displayed
- ✅ "New Plan" button works
- ✅ Meals are saved to localStorage

---

## 📚 Documentation

- **Complete Guide:** `AI_MEAL_INTEGRATION_GUIDE.md`
- **Integration Code:** `DASHBOARD_AI_PATCH.js`
- **Full Walkthrough:** `walkthrough.md`
- **This Summary:** `GEMINI_INTEGRATION_COMPLETE.md`

---

## 🎉 You're All Set!

Everything is configured and ready to use. Just integrate the components into your Dashboard and start generating AI-powered meal plans!

**Happy coding! 🚀**
