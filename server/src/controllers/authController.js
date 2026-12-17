const bcrypt = require('bcrypt');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/token');
const { validateRegisterInput, validateLoginInput } = require('../validators/authValidator');

const BCRYPT_ROUNDS = 10;

const register = asyncHandler(async (req, res) => {
  const { isValid, errors, data } = validateRegisterInput(req.body);
  if (!isValid) {
    throw new AppError('Validation failed', 400, errors);
  }

  const existing = await User.findOne({ email: data.email });
  if (existing) {
    throw new AppError('Email is already registered', 409);
  }

  const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
  const user = await User.create({
    name: data.name,
    email: data.email,
    passwordHash,
  });

  const token = signToken(user._id);
  res.status(201).json({
    token,
    user: user.toSafeJSON(),
  });
});

const login = asyncHandler(async (req, res) => {
  const { isValid, errors, data } = validateLoginInput(req.body);
  if (!isValid) {
    throw new AppError('Validation failed', 400, errors);
  }

  const user = await User.findOne({ email: data.email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const passwordMatches = await bcrypt.compare(data.password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user._id);
  res.status(200).json({
    token,
    user: user.toSafeJSON(),
  });
});

const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    throw new AppError('User not found', 401);
  }

  res.status(200).json({
    user: user.toSafeJSON(),
  });
});

module.exports = {
  register,
  login,
  getCurrentUser,
};
