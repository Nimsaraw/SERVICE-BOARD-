require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const JobRequest = require("./models/JobRequest");
const User = require("./models/User");

const samples = [
  { title: "Leaking kitchen tap", description: "Drip from the cold tap, getting worse overnight.", category: "Plumbing", location: "Glasgow", contactName: "Aisha M.", contactEmail: "aisha@example.com" },
  { title: "Replace bathroom light fitting", description: "Old fluorescent strip needs swapping for an LED panel.", category: "Electrical", location: "Edinburgh", contactName: "Tom R.", contactEmail: "tom@example.com" },
  { title: "Paint two bedrooms", description: "Walls + ceilings, magnolia. Approx 30m².", category: "Painting", location: "Manchester", contactName: "Priya S.", contactEmail: "priya@example.com" },
  { title: "Fix sticking front door", description: "Door has swollen, won't close cleanly. Likely needs planing.", category: "Joinery", location: "Leeds", contactName: "Mark D.", contactEmail: "mark@example.com" },
  { title: "Boiler making knocking noise", description: "Started two days ago, hot water still works.", category: "Plumbing", location: "Glasgow", contactName: "Jen K.", contactEmail: "jen@example.com", status: "In Progress" },
  { title: "Install outdoor socket", description: "Need an IP66 socket on the garage wall for an EV charger lead.", category: "Electrical", location: "Bristol", contactName: "Oliver P.", contactEmail: "oliver@example.com" },
  { title: "Build fitted wardrobe", description: "Alcove 1.8m wide × 2.4m tall. MDF doors.", category: "Joinery", location: "London", contactName: "Sara L.", contactEmail: "sara@example.com" },
  { title: "Repaint hallway", description: "Scuffed walls, eggshell finish.", category: "Painting", location: "Cardiff", contactName: "Dan H.", contactEmail: "dan@example.com", status: "Closed" },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({});
  await JobRequest.deleteMany({});

  const passwordHash = await bcrypt.hash("password123", 10);
  const demo = await User.create({ email: "demo@example.com", passwordHash, name: "Demo User" });
  console.log("Demo user: demo@example.com / password123");

  await JobRequest.insertMany(samples.map((s) => ({ ...s, createdBy: demo._id })));
  console.log(`Inserted ${samples.length} sample jobs`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
