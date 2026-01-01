require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./db");
const Property = require("../models/Property"); //
const { Types } = mongoose;

// 👉 Existing user _id from users collection
const DEMO_OWNER_ID = new Types.ObjectId("693c41cbb6d9b06d707e9edd");

/* ---------- DATA POOLS ---------- */

const AREAS = [
  "Kaliyabid",
  "Sidsar",
  "Vidhyanagar",
  "Nilambaug",
  "Ghogha Circle",
  "Takhteshwar",
];

const TYPES = ["pg", "hostel", "apartment", "room"];

const GUJARATI_OWNER_NAMES = [
  "Rameshbhai Patel",
  "Maheshbhai Shah",
  "Kiritbhai Gohil",
  "Sureshbhai Parmar",
  "Ashokbhai Jadeja",
  "Nareshbhai Solanki",
  "Dilipbhai Vala",
  "Rajeshbhai Mehta",
  "Pravinbhai Makwana",
  "Hiteshbhai Chauhan",
];

const PROPERTY_NAME_PREFIX = [
  "Shree",
  "Om",
  "Shiv",
  "Krishna",
  "Radhe",
  "Nilkanth",
  "Sardar",
  "Maa",
  "Gokul",
];

const PROPERTY_NAME_SUFFIX = [
  "PG",
  "Hostel",
  "Residency",
  "Heights",
  "Apartment",
  "Villa",
  "Nivas",
];

const AMENITIES_POOL = [
  "WiFi",
  "Parking",
  "Drinking Water",
  "Laundry",
  "Meals",
  "Security",
  "Power Backup",
  "Housekeeping",
  "AC",
  "Study Table",
];

const IMAGE_POOL = [
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858",
  "https://images.unsplash.com/photo-1560184897-ae75f418493e",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb",
  "https://images.unsplash.com/photo-1505873242700-f289a29e1e0f",
];

/* ---------- HELPERS ---------- */

const randomFromArray = (arr) => arr[Math.floor(Math.random() * arr.length)];

const randomAmenities = () =>
  AMENITIES_POOL.sort(() => 0.5 - Math.random()).slice(0, 4);

const randomImages = () =>
  IMAGE_POOL.sort(() => 0.5 - Math.random()).slice(0, 4);

const randomOwnerName = () => randomFromArray(GUJARATI_OWNER_NAMES);

const randomPropertyName = (type) => {
  const prefix = randomFromArray(PROPERTY_NAME_PREFIX);
  const area = randomFromArray(AREAS);

  const suffix =
    type === "pg" || type === "hostel"
      ? randomFromArray(["PG", "Hostel"])
      : randomFromArray(PROPERTY_NAME_SUFFIX);

  return `${prefix} ${area} ${suffix}`;
};

const randomSeats = (type) => {
  if (type === "pg" || type === "hostel") {
    const total = Math.floor(Math.random() * 20) + 10; // 10–30
    const available = Math.floor(Math.random() * total);
    return { totalSeats: total, availableSeats: available };
  }
  return {
    totalSeats: 1,
    availableSeats: Math.random() > 0.5 ? 1 : 0,
  };
};

/* ---------- SEED LOGIC ---------- */

async function seedProperties() {
  await connectDB();

  console.log("🧹 Clearing old properties...");
  await Property.deleteMany({});

  const properties = [];

  for (let i = 1; i <= 80; i++) {
    const type = randomFromArray(TYPES);
    const seats = randomSeats(type);

    properties.push({
      ownerId: DEMO_OWNER_ID,
      title: randomPropertyName(type),
      type,
      description: `Well-maintained ${type} located in a prime area of Bhavnagar.`,
      rent:
        type === "hostel"
          ? 3000 + i * 100
          : type === "pg"
          ? 4000 + i * 150
          : 8000 + i * 200,
      ...seats,
      gender: ["boys", "girls", "any"][i % 3],
      address: `${randomFromArray(AREAS)}, Bhavnagar`,
      city: "Bhavnagar",
      pincode: "364001",
      amenities: randomAmenities(),
      contactName: randomOwnerName(),
      contactPhone: "9999999999",
      images: randomImages(),
      status: "active",
    });
  }

  await Property.insertMany(properties);

  console.log(`✅ Successfully inserted ${properties.length} properties`);
  process.exit(0);
}

seedProperties().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
