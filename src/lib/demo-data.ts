/**
 * Demo/mock data for the SAHI DAAM prototype.
 * Every export here is shaped like an API response so a real backend
 * (REST or Lovable Cloud) can replace these constants without UI changes.
 */

export type Load = "LOW" | "MEDIUM" | "HIGH";

export const CROPS = [
  { id: "soybean", en: "Soybean", hi: "सोयाबीन", mr: "सोयाबीन", emoji: "🌱" },
  { id: "cotton", en: "Cotton", hi: "कपास", mr: "कापूस", emoji: "🧵" },
  { id: "rice", en: "Rice", hi: "धान", mr: "भात", emoji: "🌾" },
  { id: "wheat", en: "Wheat", hi: "गेहूँ", mr: "गहू", emoji: "🌿" },
  { id: "maize", en: "Maize", hi: "मक्का", mr: "मका", emoji: "🌽" },
  { id: "pulses", en: "Pulses", hi: "दालें", mr: "कडधान्य", emoji: "🫘" },
  { id: "other", en: "Other", hi: "अन्य", mr: "इतर", emoji: "🧺" },
] as const;

export type CropId = (typeof CROPS)[number]["id"];

export const VEHICLES = [
  { id: "tractor", label: "Tractor Trolley", capacity: "up to 25 Qtl", icon: "tractor" },
  { id: "pickup", label: "Pickup / Tempo", capacity: "up to 15 Qtl", icon: "truck" },
  { id: "truck", label: "Truck", capacity: "up to 90 Qtl", icon: "truck" },
  { id: "bullock", label: "Bullock Cart", capacity: "up to 8 Qtl", icon: "cart" },
] as const;

export const DISTRICTS = ["Nagpur", "Wardha", "Bhandara", "Amravati", "Yavatmal"];
export const STATES = ["Maharashtra", "Madhya Pradesh", "Telangana"];

export type Centre = {
  id: string;
  name: string;
  district: string;
  distanceKm: number;
  queue: number;
  waitMin: number;
  load: Load;
  capacity: number;
  status: "Open" | "Paused" | "Closed";
  x: number;
  y: number;
};

export const CENTRES: Centre[] = [
  {
    id: "c-a",
    name: "Shree Krushi Procurement Centre, Nagpur",
    district: "Nagpur",
    distanceKm: 2.8,
    queue: 24,
    waitMin: 45,
    load: "HIGH",
    capacity: 25,
    status: "Open",
    x: 26,
    y: 32,
  },
  {
    id: "c-b",
    name: "Wardha Procurement Centre",
    district: "Wardha",
    distanceKm: 4.2,
    queue: 7,
    waitMin: 18,
    load: "LOW",
    capacity: 30,
    status: "Open",
    x: 62,
    y: 24,
  },
  {
    id: "c-c",
    name: "Bhandara Procurement Centre",
    district: "Bhandara",
    distanceKm: 6.1,
    queue: 15,
    waitMin: 31,
    load: "MEDIUM",
    capacity: 22,
    status: "Open",
    x: 44,
    y: 68,
  },
  {
    id: "c-d",
    name: "Amravati Procurement Centre",
    district: "Amravati",
    distanceKm: 11.4,
    queue: 9,
    waitMin: 22,
    load: "LOW",
    capacity: 28,
    status: "Open",
    x: 78,
    y: 60,
  },
];

export const FARMER = {
  name: "Ramesh Patil",
  mobile: "98220 41007",
  village: "Kalmeshwar",
  district: "Nagpur",
  state: "Maharashtra",
  landArea: "4.5 acres",
  crops: ["soybean", "cotton", "wheat"] as CropId[],
  vehicle: "Tractor Trolley",
  centreId: "c-a",
};

export const PRICES = [
  { crop: "rice", name: "Rice", price: 3250, change: 2.1, market: "Nagpur APMC", district: "Nagpur" },
  { crop: "cotton", name: "Cotton", price: 7200, change: 1.4, market: "Wardha APMC", district: "Wardha" },
  { crop: "soybean", name: "Soybean", price: 5250, change: -0.8, market: "Nagpur APMC", district: "Nagpur" },
  { crop: "wheat", name: "Wheat", price: 2450, change: 0.4, market: "Bhandara APMC", district: "Bhandara" },
  { crop: "maize", name: "Maize", price: 2150, change: -0.3, market: "Amravati APMC", district: "Amravati" },
  { crop: "pulses", name: "Tur (Pulses)", price: 8600, change: 3.2, market: "Yavatmal APMC", district: "Yavatmal" },
];

export const PRICE_TREND: Record<string, { day: string; price: number }[]> = {
  soybean: [
    { day: "Mon", price: 5180 },
    { day: "Tue", price: 5210 },
    { day: "Wed", price: 5290 },
    { day: "Thu", price: 5320 },
    { day: "Fri", price: 5270 },
    { day: "Sat", price: 5240 },
    { day: "Sun", price: 5250 },
  ],
  rice: [
    { day: "Mon", price: 3120 },
    { day: "Tue", price: 3150 },
    { day: "Wed", price: 3180 },
    { day: "Thu", price: 3190 },
    { day: "Fri", price: 3220 },
    { day: "Sat", price: 3240 },
    { day: "Sun", price: 3250 },
  ],
  cotton: [
    { day: "Mon", price: 7020 },
    { day: "Tue", price: 7080 },
    { day: "Wed", price: 7040 },
    { day: "Thu", price: 7110 },
    { day: "Fri", price: 7160 },
    { day: "Sat", price: 7180 },
    { day: "Sun", price: 7200 },
  ],
  wheat: [
    { day: "Mon", price: 2400 },
    { day: "Tue", price: 2410 },
    { day: "Wed", price: 2420 },
    { day: "Thu", price: 2430 },
    { day: "Fri", price: 2440 },
    { day: "Sat", price: 2445 },
    { day: "Sun", price: 2450 },
  ],
  maize: [
    { day: "Mon", price: 2180 },
    { day: "Tue", price: 2175 },
    { day: "Wed", price: 2165 },
    { day: "Thu", price: 2160 },
    { day: "Fri", price: 2150 },
    { day: "Sat", price: 2148 },
    { day: "Sun", price: 2150 },
  ],
  pulses: [
    { day: "Mon", price: 8300 },
    { day: "Tue", price: 8360 },
    { day: "Wed", price: 8420 },
    { day: "Thu", price: 8500 },
    { day: "Fri", price: 8540 },
    { day: "Sat", price: 8580 },
    { day: "Sun", price: 8600 },
  ],
};

export const SLOTS = [
  { time: "10:00 AM", waitMin: 55, load: "HIGH" as Load },
  { time: "11:30 AM", waitMin: 20, load: "LOW" as Load },
  { time: "12:30 PM", waitMin: 34, load: "MEDIUM" as Load },
  { time: "2:30 PM", waitMin: 26, load: "MEDIUM" as Load },
];

export const JOURNEY_STEPS = [
  { id: "booked", label: "Slot Booked", icon: "calendar" },
  { id: "travel", label: "Travel to Centre", icon: "route" },
  { id: "checkin", label: "GPS Check-in", icon: "mapPin" },
  { id: "queue", label: "Queue", icon: "users" },
  { id: "weighed", label: "Crop Weighed", icon: "scale" },
  { id: "quality", label: "Quality Check", icon: "shieldCheck" },
  { id: "procurement", label: "Procurement", icon: "packageCheck" },
  { id: "payment", label: "Payment", icon: "banknote" },
];

export const PAYMENT_STEPS = [
  { label: "Crop Delivered", state: "done" },
  { label: "Weight Verified", state: "done" },
  { label: "Quality Checked", state: "done" },
  { label: "Procurement Approved", state: "done" },
  { label: "Payment Generated", state: "done" },
  { label: "Bank Transfer", state: "active" },
] as const;

export const STORE_CATEGORIES = ["Seeds", "Fertilizers", "Pesticides", "Crop Protection", "Farm Equipment"];

export const STORE_PRODUCTS = [
  {
    name: "Certified Soybean Seed (JS-9560)",
    category: "Seeds",
    crops: ["Soybean"],
    info: "State-certified seed lot with germination certificate. Sowing guidance available at your Krishi Kendra.",
    availability: "In Stock",
    verified: "Govt. Certified Seed",
  },
  {
    name: "Urea 46% N (Subsidised)",
    category: "Fertilizers",
    crops: ["Wheat", "Rice", "Maize"],
    info: "Subsidised nitrogen fertiliser. Apply as per your Soil Health Card recommendation.",
    availability: "In Stock",
    verified: "Govt. Approved",
  },
  {
    name: "Single Super Phosphate (SSP)",
    category: "Fertilizers",
    crops: ["Soybean", "Cotton"],
    info: "Phosphorus and sulphur source. Follow Soil Health Card advice for quantity.",
    availability: "Limited Stock",
    verified: "Govt. Approved",
  },
  {
    name: "Registered Bio-Pesticide (Neem based)",
    category: "Pesticides",
    crops: ["Cotton", "Soybean"],
    info: "CIB&RC registered product. Use only under guidance of a Krishi Vigyan Kendra officer — label directions apply.",
    availability: "In Stock",
    verified: "CIB&RC Registered",
  },
  {
    name: "Pheromone Trap Set",
    category: "Crop Protection",
    crops: ["Cotton", "Pulses"],
    info: "Non-chemical pest monitoring for bollworm. Installation guidance from your local extension officer.",
    availability: "In Stock",
    verified: "Govt. Approved",
  },
  {
    name: "Yellow Sticky Trap (Pack of 10)",
    category: "Crop Protection",
    crops: ["All crops"],
    info: "Monitors sucking pests. Place above canopy level.",
    availability: "In Stock",
    verified: "Govt. Approved",
  },
  {
    name: "Battery Knapsack Sprayer",
    category: "Farm Equipment",
    crops: ["All crops"],
    info: "Eligible for equipment subsidy under state farm mechanisation scheme.",
    availability: "Subsidy Available",
    verified: "Scheme Eligible",
  },
  {
    name: "Rotavator (5 ft)",
    category: "Farm Equipment",
    crops: ["All crops"],
    info: "Available on custom hiring centre rental basis.",
    availability: "On Rent",
    verified: "Scheme Eligible",
  },
];

/* ---------- Admin / Government analytics demo data ---------- */

export const ADMIN_STATS = {
  registeredFarmers: 186,
  todayBookings: 94,
  checkedIn: 61,
  completed: 38,
  waiting: 23,
  avgProcessingMin: 17,
};

export type QueueRow = {
  token: number;
  farmer: string;
  village: string;
  crop: string;
  qty: number;
  vehicle: string;
  slot: string;
  status: "Serving" | "Processing" | "Checked In" | "Waiting" | "Completed" | "Skipped";
};

export const QUEUE_ROWS: QueueRow[] = [
  { token: 38, farmer: "Sunil Deshmukh", village: "Kalmeshwar", crop: "Soybean", qty: 22, vehicle: "Tractor", slot: "9:30 AM", status: "Serving" },
  { token: 39, farmer: "Anita Wankhede", village: "Saoner", crop: "Cotton", qty: 14, vehicle: "Pickup", slot: "9:45 AM", status: "Processing" },
  { token: 40, farmer: "Prakash Gawande", village: "Hingna", crop: "Soybean", qty: 19, vehicle: "Tractor", slot: "10:00 AM", status: "Checked In" },
  { token: 41, farmer: "Vaishali Kale", village: "Katol", crop: "Wheat", qty: 11, vehicle: "Pickup", slot: "10:00 AM", status: "Checked In" },
  { token: 42, farmer: "Devidas Thakre", village: "Narkhed", crop: "Rice", qty: 25, vehicle: "Truck", slot: "10:15 AM", status: "Waiting" },
  { token: 43, farmer: "Manoj Bhoyar", village: "Umred", crop: "Soybean", qty: 16, vehicle: "Tractor", slot: "10:15 AM", status: "Waiting" },
  { token: 44, farmer: "Shalini Raut", village: "Mouda", crop: "Maize", qty: 9, vehicle: "Bullock Cart", slot: "10:30 AM", status: "Waiting" },
  { token: 45, farmer: "Gopal Chavan", village: "Parseoni", crop: "Cotton", qty: 21, vehicle: "Tractor", slot: "10:30 AM", status: "Waiting" },
  { token: 46, farmer: "Nitin Ingle", village: "Kuhi", crop: "Soybean", qty: 13, vehicle: "Pickup", slot: "10:30 AM", status: "Waiting" },
  { token: 47, farmer: "Ramesh Patil", village: "Kalmeshwar", crop: "Soybean", qty: 18, vehicle: "Tractor", slot: "10:30 AM", status: "Waiting" },
];

export const CONGESTION_FORECAST = [
  { time: "9 AM", expected: 18, capacity: 25 },
  { time: "10 AM", expected: 27, capacity: 25 },
  { time: "11 AM", expected: 42, capacity: 25 },
  { time: "12 PM", expected: 39, capacity: 25 },
  { time: "1 PM", expected: 31, capacity: 25 },
  { time: "2 PM", expected: 22, capacity: 25 },
  { time: "3 PM", expected: 15, capacity: 25 },
];

export const DAILY_PROCUREMENT = [
  { day: "Mon", quintals: 1240, farmers: 62 },
  { day: "Tue", quintals: 1580, farmers: 78 },
  { day: "Wed", quintals: 1420, farmers: 71 },
  { day: "Thu", quintals: 1890, farmers: 94 },
  { day: "Fri", quintals: 2050, farmers: 102 },
  { day: "Sat", quintals: 1760, farmers: 88 },
  { day: "Sun", quintals: 980, farmers: 47 },
];

export const CROP_DISTRIBUTION = [
  { name: "Soybean", value: 42 },
  { name: "Rice", value: 31 },
  { name: "Cotton", value: 17 },
  { name: "Wheat", value: 10 },
];

export const CENTRE_LOAD = [
  { centre: "Nagpur", load: 60, queue: 8 },
  { centre: "Wardha", load: 105, queue: 34 },
  { centre: "Bhandara", load: 180, queue: 67 },
  { centre: "Amravati", load: 78, queue: 12 },
];

export const WAIT_TIME_TREND = [
  { day: "Mon", minutes: 48 },
  { day: "Tue", minutes: 41 },
  { day: "Wed", minutes: 44 },
  { day: "Thu", minutes: 36 },
  { day: "Fri", minutes: 29 },
  { day: "Sat", minutes: 33 },
  { day: "Sun", minutes: 24 },
];

export const PAYMENT_DELAYS = [
  { stage: "Approval", days: 1 },
  { stage: "Payment Gen.", days: 2 },
  { stage: "Bank Transfer", days: 4 },
  { stage: "Credited", days: 1 },
];

export const GOV_CENTRES = [
  { name: "Nagpur Procurement Centre", status: "GREEN" as const, queue: 8, load: 60, x: 24, y: 30 },
  { name: "Wardha Procurement Centre", status: "YELLOW" as const, queue: 34, load: 105, x: 63, y: 22 },
  { name: "Bhandara Procurement Centre", status: "RED" as const, queue: 67, load: 180, x: 42, y: 66 },
  { name: "Amravati Procurement Centre", status: "GREEN" as const, queue: 12, load: 78, x: 80, y: 58 },
];

export const GOV_STATS = {
  totalFarmers: "12,480",
  totalCentres: 24,
  todayProcurement: "8,420 Qtl",
  pendingPayments: "₹2.14 Cr",
  avgWaiting: "34 min",
  utilisation: "86%",
};

export const VOICE_QA = [
  {
    q: "माझा नंबर किती आहे?",
    a: "तुमचा टोकन क्रमांक ४७ आहे. सध्या ३८ क्रमांक सुरू आहे.",
    lang: "मराठी",
  },
  {
    q: "Mera slot kab hai?",
    a: "Aapka slot aaj 10:30 baje hai, Shree Krushi Procurement Centre par. Abhi nikalne ki zaroorat nahi hai.",
    lang: "हिंदी",
  },
  {
    q: "Mere paise aaye kya?",
    a: "Aapka ₹94,500 ka payment generate ho gaya hai. Bank transfer processing me hai, 2 din me khaate me aayega.",
    lang: "हिंदी",
  },
  {
    q: "Soybean ka current price kya hai?",
    a: "Soybean ka aaj ka demo bhav ₹5,250 prati quintal hai, kal se 0.8% kam.",
    lang: "हिंदी",
  },
  {
    q: "Nearest procurement centre kaunsa hai?",
    a: "Sabse paas Shree Krushi Procurement Centre hai — 2.8 km. Lekin Wardha Centre me queue kam hai, wait sirf 18 minute.",
    lang: "हिंदी",
  },
  {
    q: "Mera waiting time kitna hai?",
    a: "Aapka anumanit waiting time 52 minute hai. Aap 9ve number par hain.",
    lang: "हिंदी",
  },
  {
    q: "What is my queue position?",
    a: "You are 9th in the queue. Token #38 is being served now, your token is #47.",
    lang: "English",
  },
];
