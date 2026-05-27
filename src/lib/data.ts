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

export const STATE_DISTRICTS: Record<string, string[]> = {
  "Uttar Pradesh": ["AYODHYA","AZAMGARH","BAHRAICH","BALLIA","BALRAMPUR","JAUNPUR","KANNAUJ","KANPUR CITY","KAUSHAMBI","KHERI","LUCKNOW","FATEHPUR","GHAZIPUR","GONDA","GORAKHPUR","MIRZAPUR","PRATAPGARH","PRAYAGRAJ","RAE BAREILLY","SANT KABIR NAGAR","SHRAWASTI NAGAR","SITAPUR","SONBHADRA","SIDDHARTH NAGAR","VARANASI"],
  "Himachal Pradesh": ["BILASPUR","CHAMBA","HAMIRPUR","KANGRA","KINNAUR","KULLU","LAHAUL & SPITI","MANDI","SHIMLA","SIRMAUR","SOLAN","UNA"],
  "Uttarakhand": ["ALMORA","BAGESHWAR","CHAMOLI","CHAMPAWAT","DEHRADUN","GARHWAL PAURI","GARHWAL TEHRI","HARDWAR","NAINITAL","PITHORAGARH","RUDRAPRAYAG","UDHAM SINGH NAGAR","UTTARKASHI"],
  "Kerala": ["ALAPUZHA","CANNUR","ERNAKULAM","IDUKKI","KASARGOD","KOLLAM","KOTTAYAM","KOZHIKODE","MALAPPURAM","PALAKKAD","PATHANAMTHITTA","THIRUVANANTHAPURAM","THRISSUR","WYNAD"],
  "Rajasthan": ["AJMER","ALWAR","BANSWARA","BARAN","BHARATPUR","BHILWARA","BUNDI","CHITTORGARH","DAUSA","DHOLPUR","JAIPUR","JHALAWAR","JHUNJHUNU","KARAULI","KOTA","PRATAPGARH","RAJSAMAND","SIKAR","TONK","UDAIPUR","BARMER","BIKANER","CHURU","HANUMANGARH","JAISALMER","JALORE","JODHPUR","NAGAUR","PALI"],
  "West Bengal": ["KOLKATA","HOWRAH","NORTH 24 PARGANAS","SOUTH 24 PARGANAS","MURSHIDABAD","MALDA","DARJEELING","HOOGHLY","BURDWAN","NADIA","BANKURA","PURULIA","COOCH BEHAR","JALPAIGURI","ALIPURDUAR","PASCHIM MEDINIPUR","PURBA MEDINIPUR","BIRBHUM","UTTAR DINAJPUR","DAKSHIN DINAJPUR"],
  "Punjab": ["LUDHIANA","AMRITSAR","JALANDHAR","PATIALA","BATHINDA","MOHALI","HOSHIARPUR","GURDASPUR","FEROZEPUR","SANGRUR","BARNALA","FARIDKOT","FAZILKA","KAPURTHALA","MOGA","MANSA","PATHANKOT","RUPNAGAR","TARN TARAN","MUKTSAR"],
  "Karnataka": ["BENGALURU URBAN","MYSURU","MANGALURU","HUBLI","BELGAUM","DAVANAGERE","SHIVAMOGGA","TUMAKURU","KOLAR","BELLARY","UDUPI","CHIKMAGALUR","HASSAN","MANDYA","RAICHUR","KOPPAL","BAGALKOT","GULBARGA","YADGIR","CHITRADURGA"],
};

export const STATES = Object.keys(STATE_DISTRICTS);

export const GOALS = [
  "Boost Energy","Manage Period Pain","Improve Skin","Bone Health","Pregnancy Prep","General Wellness",
];

export const DIETS = [
  { key: "veg", label: "Vegetarian", emoji: "🥦" },
  { key: "non-veg", label: "Non-Vegetarian", emoji: "🥚" },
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

// Akinator: 17 symptoms with weights to nutrient deficiencies (0-3 scale)
export type SymptomQ = {
  id: string;
  q: string;
  weights: Partial<Record<NutrientKey, number>>;
};

export const SYMPTOMS: SymptomQ[] = [
  { id: "fatigue",      q: "Do you feel tired or fatigued even after rest?",      weights: { iron: 3, vitD: 2, b12: 3, magnesium: 1 } },
  { id: "bonepain",     q: "Do you have bone or joint pain?",                     weights: { vitD: 3, calcium: 3, magnesium: 1 } },
  { id: "period",       q: "Do you have irregular or painful periods?",           weights: { iron: 3, magnesium: 2, vitD: 1 } },
  { id: "tingling",     q: "Do you feel tingling or numbness in hands or feet?",  weights: { b12: 3, magnesium: 2, calcium: 1 } },
  { id: "pale",         q: "Do you have pale skin or pale inner eyelids?",        weights: { iron: 3, b12: 2 } },
  { id: "cramps",       q: "Do you get frequent muscle cramps or spasms?",        weights: { magnesium: 3, calcium: 2, iron: 1 } },
  { id: "infections",   q: "Do you get sick or have infections frequently?",      weights: { zinc: 3, vitD: 2, iron: 1 } },
  { id: "dryskin",      q: "Do you have dry, flaky skin or hair loss?",           weights: { zinc: 3, iron: 2, b12: 1 } },
  { id: "brainfog",     q: "Do you have brain fog or poor concentration?",        weights: { b12: 3, iron: 2, iodine: 2 } },
  { id: "weight",       q: "Do you have unexplained weight gain?",                weights: { iodine: 3, vitD: 1 } },
  { id: "mood",         q: "Do you have mood swings or irritability?",            weights: { magnesium: 2, b12: 2, vitD: 2, iron: 1 } },
  { id: "sleep",        q: "Do you have poor sleep or insomnia?",                 weights: { magnesium: 3, calcium: 1, vitD: 1 } },
  { id: "cold",         q: "Do you have cold hands and feet?",                    weights: { iron: 3, iodine: 2, b12: 1 } },
  { id: "ulcers",       q: "Do you get mouth ulcers or cracked lips?",            weights: { b12: 3, iron: 2, zinc: 1 } },
  { id: "bloating",     q: "Do you have frequent bloating or digestive issues?",  weights: { b12: 2, zinc: 2, magnesium: 1 } },
  { id: "nails",        q: "Do you have brittle nails or spoon-shaped nails?",    weights: { iron: 3, zinc: 2, calcium: 1 } },
  { id: "legcramps",    q: "Do you get leg cramps at night?",                     weights: { magnesium: 3, calcium: 2, potassium: 0 } as Partial<Record<NutrientKey, number>> },
];

export const NUTRIENT_FOODS: Record<string, { label: string; foods: string[] }> = {
  iron: { label: "Iron", foods: ["Palak", "Ragi", "Dates", "Bajra roti"] },
  vitD: { label: "Vitamin D", foods: ["Morning sun", "Mushrooms", "Egg yolk"] },
  b12: { label: "Vitamin B12", foods: ["Curd", "Paneer", "Eggs", "Milk"] },
  zinc: { label: "Zinc", foods: ["Pumpkin seeds", "Chana", "Cashews"] },
  calcium: { label: "Calcium", foods: ["Ragi", "Til (sesame)", "Curd", "Methi"] },
  magnesium: { label: "Magnesium", foods: ["Almonds", "Banana", "Spinach", "Dark chocolate"] },
  iodine: { label: "Iodine", foods: ["Iodised salt", "Curd", "Seaweed"] },
};
