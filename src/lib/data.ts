export const NUTRIENTS = [
  { key: "iron", label: "Iron", emoji: "🩸", foods: ["Palak", "Ragi", "Dates", "Bajra"] },
  { key: "vitD", label: "Vitamin D", emoji: "☀️", foods: ["Sunlight", "Mushroom", "Egg yolk"] },
  { key: "b12", label: "Vitamin B12", emoji: "🌱", foods: ["Curd", "Paneer", "Milk", "Eggs"] },
  { key: "zinc", label: "Zinc", emoji: "🌾", foods: ["Pumpkin seeds", "Chana", "Cashews"] },
  { key: "calcium", label: "Calcium", emoji: "🦴", foods: ["Ragi", "Til", "Curd", "Methi"] },
  { key: "magnesium", label: "Magnesium", emoji: "🌿", foods: ["Almonds", "Banana", "Spinach"] },
  { key: "iodine", label: "Iodine", emoji: "🧂", foods: ["Iodised salt", "Curd", "Fish"] },
] as const;

export type NutrientKey = (typeof NUTRIENTS)[number]["key"];

export const STATES = [
  "Andhra Pradesh","Assam","Bihar","Chhattisgarh","Delhi","Goa","Gujarat","Haryana",
  "Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra",
  "Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim",
  "Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
];

export const GOALS = [
  "Boost Energy","Manage Period Pain","Improve Skin","Bone Health","Pregnancy Prep","General Wellness",
];

export const DIETS = [
  { key: "non-veg", label: "Non-Vegetarian", emoji: "🥚" },
  { key: "veg", label: "Vegetarian", emoji: "🥦" },
  { key: "vegan", label: "Vegan", emoji: "🌿" },
  { key: "egg", label: "Eggetarian", emoji: "🍳" },
] as const;

export const TIPS = [
  { tag: "Regional Wisdom", text: "In Maharashtra, nachni (ragi) has been used for generations to strengthen bones — 100g has more calcium than a glass of milk." },
  { tag: "Cycle", text: "A pinch of jaggery with sesame seeds (til-gud) before your period can ease cramps and replenish iron." },
  { tag: "Nutrition", text: "Soak almonds overnight — it makes the iron and magnesium far easier for your body to absorb." },
  { tag: "Wellness", text: "10 minutes of morning sun on your forearms gives you a free dose of Vitamin D." },
];

export const BADGES = [
  { key: "iron", label: "Iron Warrior", icon: "🪷" },
  { key: "vitD", label: "Sunshine Seeker", icon: "☀️" },
  { key: "zinc", label: "Zinc Queen", icon: "🌾" },
  { key: "water", label: "River Goddess", icon: "💧" },
  { key: "akinator", label: "Body Whisperer", icon: "🦉" },
];
