const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

const isString = (v) => typeof v === 'string';

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, department, semester, contact } = req.body;

  const missing =
    ![name, email, password, department, contact].every((v) => isString(v) && v.trim() !== '') ||
    semester === undefined ||
    semester === '';
  if (missing) {
    res.status(400);
    throw new Error('Please fill in all required fields');
  }

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    department,
    semester: Number(semester),
    contact,
  });

  res.status(201).json({ token: generateToken(user._id), user });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!isString(email) || !isString(password) || !email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json({ token: generateToken(user._id), user });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

// PUT /api/auth/me
const updateMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const { name, department, semester, contact, currentPassword, newPassword } = req.body;

  if (isString(name) && name.trim()) user.name = name;
  if (isString(department) && department.trim()) user.department = department;
  if (isString(contact) && contact.trim()) user.contact = contact;
  if (semester !== undefined && semester !== '') user.semester = Number(semester);

  if (newPassword !== undefined && newPassword !== '') {
    if (!isString(currentPassword) || !(await user.matchPassword(currentPassword))) {
      res.status(400);
      throw new Error('Current password is incorrect');
    }
    if (!isString(newPassword) || newPassword.length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters');
    }
    user.password = newPassword;
  }

  await user.save();
  res.json({ user });
});

module.exports = { register, login, getMe, updateMe };
