const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [60, 'Name cannot exceed 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be between 1 and 12'],
      max: [12, 'Semester must be between 1 and 12'],
    },
    contact: {
      type: String,
      required: [true, 'Contact / WhatsApp number is required'],
      trim: true,
      match: [/^[+\d][\d\s-]{6,19}$/, 'Please provide a valid contact number'],
    },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Never leak the password hash or internal fields in API responses
const cleanTransform = (doc, ret) => {
  delete ret.password;
  delete ret.__v;
  delete ret.id;
  return ret;
};
userSchema.set('toJSON', { virtuals: true, transform: cleanTransform });
userSchema.set('toObject', { virtuals: true, transform: cleanTransform });

module.exports = mongoose.model('User', userSchema);
