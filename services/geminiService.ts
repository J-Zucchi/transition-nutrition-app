import { GoogleGenAI, Type } from "@google/genai";
import { UserSettings, MealPlanResponse } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.OBJECT,
      properties: {
        calories: { type: Type.NUMBER },
        protein: { type: Type.NUMBER },
        carbs: { type: Type.NUMBER },
        fat: { type: Type.NUMBER },
      },
      required: ["calories", "protein", "carbs", "fat"],
    },
    meals: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          prepTime: { type: Type.STRING },
          macros: {
            type: Type.OBJECT,
            properties: {
              calories: { type: Type.NUMBER },
              protein: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER },
              fat: { type: Type.NUMBER },
            },
            required: ["calories", "protein", "carbs", "fat"],
          },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          "type",
          "title",
          "description",
          "prepTime",
          "macros",
          "ingredients",
          "instructions",
        ],
      },
    },
  },
  required: ["summary", "meals"],
};

// Lighter-touch variety prompts that focus on simplicity and accessibility rather than specific cuisines
const VARIETY_INSTRUCTIONS = [
  "Focus on 'Classics made Healthy' - familiar tastes with better macros.",
  "Incorporate a 'One-Pan' or 'Sheet-Pan' concept for dinner to keep it simple and easy to clean up.",
  "Focus on fresh, raw textures for lunch (e.g., crisp veggies) and warm, comforting textures for dinner.",
  "Use common pantry spices (like garlic powder, paprika, dried herbs) to add flavor without complexity.",
  "Try to include a breakfast that can be prepped in under 5 minutes.",
  "Focus on high-volume foods (lots of non-starchy veggies) to maximize satiety.",
  "Incorporate a simple wrap or sandwich concept for lunch for convenience.",
  "Ensure dinner feels substantial but uses standard supermarket ingredients.",
];

export const generateMealPlan = async (
  settings: UserSettings
): Promise<MealPlanResponse> => {
  const { gender, calories, cookingStyle, exclusions } = settings;

  // Nutritional Logic
  const proteinTarget = calories >= 1350 ? "120-130g" : "approx 100g";
  const carbsTarget =
    calories < 1400 ? "60-100g" : "100-150g (Focus on fiber-rich sources)";

  // Select a random variety instruction to prevent repetition
  const randomInstruction = VARIETY_INSTRUCTIONS[Math.floor(Math.random() * VARIETY_INSTRUCTIONS.length)];

  const prompt = `
    You are an expert medical nutritionist for Transition Medical Weight Loss.
    Create a 1-day meal plan for a ${gender} patient.
    
    Target Calories: ${calories}
    Cooking Style: ${cookingStyle}
    Exclusions/Allergies: ${exclusions || "None"}

    Nutritional Goals:
    - Protein Target: ${proteinTarget}. This is critical for muscle mass and satiety.
    - Carbs Target: ${carbsTarget}.
    - IMPORTANT: This is NOT a ketogenic diet. Do not eliminate carbs, but focus on quality sources (beans, oats, fruit, whole grains).
    - Hydration: Implicitly encourage water intake in descriptions where appropriate.

    Style & Complexity Guidelines:
    - KEEP IT SIMPLE: Use common supermarkets ingredients. Avoid niche or expensive items.
    - REALISTIC: Ensure meals are easy to prepare and accessible for busy people.
    - VARIETY HINT: ${randomInstruction}

    Creativity Instructions:
    - Avoid 'diet food' clichés (like plain boiled chicken and steamed broccoli) unless requested.
    - Instead, use simple marinades, spice blends, or combinations to make the food taste good.
    - Vary the protein sources if possible (e.g., eggs, turkey, lean beef, fish, chicken) to avoid protein fatigue.

    Structure:
    Generate exactly 5 meals in this order:
    1. Breakfast
    2. Morning Snack
    3. Lunch
    4. Afternoon Snack
    5. Dinner

    Format Requirements:
    - Return strictly pure JSON matching the schema.
    - No markdown formatting.
    - Ingredients should be specific (e.g., "4oz chicken breast", "1/2 cup brown rice").
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.7, // Lowered slightly to reduce "fancy" hallucinations while maintaining variety
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as MealPlanResponse;
    } else {
      throw new Error("Empty response from AI");
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate meal plan. Please try again.");
  }
};