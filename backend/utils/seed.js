/**
 * Optional sample data.  Usage:  npm run seed
 * WARNING: wipes the users, items and claimrequests collections first.
 *
 * Creates a few sample students and 12 items with real photos (from backend/seed-images).
 * Every item is left "Available", so the Impact Meter and the Top Contributors leaderboard
 * start empty and only fill up from real handovers.
 * All sample accounts use the password:  password123
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Item = require('../models/Item');
const ClaimRequest = require('../models/ClaimRequest');

const SEED_IMAGES = path.join(__dirname, '..', 'seed-images');
const UPLOADS = path.join(__dirname, '..', 'uploads');

const usersData = [
  { name: 'Ayesha Khan', email: 'ayesha@campus.edu', department: 'Computer Science', semester: 5, contact: '+92 300 1234567' },
  { name: 'Hamza Ali', email: 'hamza@campus.edu', department: 'Electrical Engineering', semester: 3, contact: '+92 301 2345678' },
  { name: 'Fatima Noor', email: 'fatima@campus.edu', department: 'Chemical Engineering', semester: 6, contact: '+92 302 3456789' },
  { name: 'Usman Raza', email: 'usman@campus.edu', department: 'Architecture', semester: 4, contact: '+92 303 4567890' },
  { name: 'Sana Malik', email: 'sana@campus.edu', department: 'Software Engineering', semester: 7, contact: '+92 304 5678901' },
];

// owner = index into usersData, photo = file inside backend/seed-images
const itemsData = [
  { photo: '01-kreyszig.jpg', title: 'Advanced Engineering Mathematics - Kreyszig 10th Ed', description: 'Clean copy with light pencil notes in the first three chapters. Perfect for Calculus, Differential Equations and Linear Algebra courses.', category: 'Books', condition: 'Good', type: 'Free Donation', estimatedValue: 3500, pickupLocation: 'Main Library entrance', owner: 0 },
  { photo: '02-lab-coat.jpg', title: 'White Lab Coat - Size M', description: 'Worn for one semester only. Washed and ironed, all buttons and pockets intact.', category: 'Lab Gear', condition: 'Like New', type: 'Open to Swap', estimatedValue: 1800, pickupLocation: 'Chemical Engineering lab corridor', owner: 2 },
  { photo: '03-drafting-set.jpg', title: 'Drafting Set with T-Square', description: 'T-square, steel ruler, two set squares, circle template and a drafting pencil. Used for first-year engineering drawing.', category: 'Stationery', condition: 'Good', type: 'Free Donation', estimatedValue: 2500, pickupLocation: 'Architecture studio gate', owner: 3 },
  { photo: '04-calculator.jpg', title: 'Scientific Calculator (Solar, Two-Way Power)', description: 'Works perfectly with all functions. Handy for engineering maths and physics exams. Looking to swap for a USB drive or notebooks.', category: 'Electronics', condition: 'Like New', type: 'Open to Swap', estimatedValue: 4500, pickupLocation: 'Engineering Block lobby', owner: 1 },
  { photo: '05-digital-logic.jpg', title: 'Digital Logic and Computer Design - M. Morris Mano', description: 'All pages intact. Useful for Digital Logic Design and Computer Organization courses.', category: 'Books', condition: 'Usable', type: 'Free Donation', estimatedValue: 2000, pickupLocation: 'CS Department reception', owner: 4 },
  { photo: '06-safety-goggles.jpg', title: 'Lab Safety Goggles', description: 'Clear wrap-around safety goggles with adjustable arms. Bought an extra pair by mistake.', category: 'Lab Gear', condition: 'New', type: 'Free Donation', estimatedValue: 1200, pickupLocation: 'Chemical Engineering lab corridor', owner: 2 },
  { photo: '07-sketch-pad.jpg', title: 'A3 Sketch Pad (130 gsm)', description: 'Unused spiral-bound A3 sketch pad, acid-free paper. Happy to swap for A4 pads or tracing paper.', category: 'Stationery', condition: 'New', type: 'Open to Swap', estimatedValue: 1500, pickupLocation: 'Architecture studio gate', owner: 3 },
  { photo: '08-arduino-kit.jpg', title: 'Arduino Starter Kit', description: 'Arduino Uno board, breadboard, LCD, servo and motor, sensors, LEDs, resistors and the projects book. Used for one embedded systems project.', category: 'Electronics', condition: 'Good', type: 'Open to Swap', estimatedValue: 5500, pickupLocation: 'Engineering Block lobby', owner: 1 },
  { photo: '09-organic-chemistry.jpg', title: 'Organic Chemistry 7th Ed - Morrison & Boyd', description: 'Highlighted key reactions. Great for Organic Chemistry I and II.', category: 'Books', condition: 'Good', type: 'Free Donation', estimatedValue: 3000, pickupLocation: 'Main Library entrance', owner: 2 },
  { photo: '10-usb-hub.jpg', title: 'USB 3.0 Hub - 4 Ports', description: 'Compact 4-port hub, all ports working. Handy for laptops with limited ports.', category: 'Electronics', condition: 'Like New', type: 'Free Donation', estimatedValue: 900, pickupLocation: 'CS Department reception', owner: 0 },
  { photo: '11-notebooks.jpg', title: 'Science Notebooks (set of 3)', description: 'Three spiral science notebooks, only the first few pages used. Plenty of space left for notes and lab reports.', category: 'Stationery', condition: 'Like New', type: 'Free Donation', estimatedValue: 600, pickupLocation: 'Cafeteria - Block B', owner: 4 },
  { photo: '12-whiteboard.jpg', title: 'A4 Mini Whiteboard with 2 Markers', description: 'Dry-erase whiteboard with magnetic markers and eraser caps. Great for group study sessions.', category: 'Other', condition: 'Good', type: 'Open to Swap', estimatedValue: 1000, pickupLocation: 'Cafeteria - Block B', owner: 0 },
];

// A few pending requests so the Approve / Reject screen can be tried straight away
const pendingData = [
  [3, 4, 'Hi! I have a graphing-calculator manual I can swap. I need this for my exams next week.'],
  [3, 2, 'Could I pick this up tomorrow after my lab? Happy to swap a USB drive.'],
  [8, 3, 'I am taking Organic Chemistry next semester, this would really help!'],
  [4, 1, 'Looking for this for my DLD course. Can collect from the CS reception.'],
];

const copyPhoto = (file) => {
  fs.mkdirSync(UPLOADS, { recursive: true });
  const target = `seed-${file}`;
  fs.copyFileSync(path.join(SEED_IMAGES, file), path.join(UPLOADS, target));
  return `/uploads/${target}`;
};

const run = async () => {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to seed in production.');
    process.exit(1);
  }

  await connectDB();
  await Promise.all([User.deleteMany({}), Item.deleteMany({}), ClaimRequest.deleteMany({})]);

  const users = [];
  for (const data of usersData) {
    users.push(await User.create({ ...data, password: 'password123' }));
  }

  const items = [];
  for (const { owner, photo, ...fields } of itemsData) {
    items.push(await Item.create({ ...fields, image: copyPhoto(photo), owner: users[owner]._id }));
  }

  for (const [itemIdx, requesterIdx, message] of pendingData) {
    const item = items[itemIdx];
    await ClaimRequest.create({
      item: item._id,
      requester: users[requesterIdx]._id,
      owner: item.owner,
      message,
    });
  }

  console.log(`Seeded ${users.length} students, ${items.length} items with photos and ${pendingData.length} pending requests.`);
  console.log('Login with any sample email (e.g. ayesha@campus.edu), password: password123');
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
