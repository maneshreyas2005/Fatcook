import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { catchAsync, AppError } from '../middleware/errorHandler.js';

// Generate JWT token
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// Create and send token
const createSendToken = (admin, statusCode, res) => {
  const token = signToken(admin._id);
  
  const cookieOptions = {
    expires: new Date(Date.now() + (process.env.JWT_COOKIE_EXPIRES_IN || 7) * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  };
  
  res.cookie('token', token, cookieOptions);
  
  // Remove password from output
  admin.password = undefined;
  
  res.status(statusCode).json({
    success: true,
    token,
    data: {
      admin
    }
  });
};

export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  
  // Check if email and password exist
  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }
  
  // Check if admin exists
  const admin = await Admin.findOne({ email }).select('+password');

  // Check lock status before password check so locked users get a clear message
  if (admin && admin.isLocked) {
    const minutesLeft = Math.max(1, Math.ceil((admin.lockUntil - Date.now()) / 60000));
    return next(
      new AppError(
        `Account temporarily locked due to too many failed attempts. Try again in ${minutesLeft} minute${minutesLeft === 1 ? '' : 's'}.`,
        423
      )
    );
  }

  if (!admin || !(await admin.comparePassword(password))) {
    if (admin) {
      const nextAttempts = admin.lockUntil && admin.lockUntil < Date.now() ? 1 : admin.loginAttempts + 1;
      await admin.incrementLoginAttempts();
      const remaining = Math.max(0, 5 - nextAttempts);
      if (remaining === 0) {
        return next(
          new AppError(
            'Account temporarily locked due to too many failed attempts. Try again in 15 minutes.',
            423
          )
        );
      }
      return next(
        new AppError(
          `Incorrect email or password. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before temporary lockout.`,
          401
        )
      );
    }
    return next(new AppError('Incorrect email or password', 401));
  }
  
  // Reset login attempts on successful login
  await admin.resetLoginAttempts();
  
  // Update last login
  admin.lastLogin = new Date();
  await admin.save({ validateBeforeSave: false });
  
  createSendToken(admin, 200, res);
});

export const logout = catchAsync(async (req, res, next) => {
  res.cookie('token', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });
  
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

export const getMe = catchAsync(async (req, res, next) => {
  const admin = await Admin.findById(req.admin.id);
  
  res.status(200).json({
    success: true,
    data: {
      admin
    }
  });
});

export const updatePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  
  if (!currentPassword || !newPassword || !confirmPassword) {
    return next(new AppError('Please provide all password fields', 400));
  }
  
  if (newPassword !== confirmPassword) {
    return next(new AppError('Passwords do not match', 400));
  }
  
  const admin = await Admin.findById(req.admin.id).select('+password');
  
  if (!(await admin.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect', 401));
  }
  
  admin.password = newPassword;
  await admin.save();
  
  createSendToken(admin, 200, res);
});

export const updateProfile = catchAsync(async (req, res, next) => {
  const { name, email } = req.body;
  
  // Check if email is already taken
  if (email && email !== req.admin.email) {
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return next(new AppError('Email already in use', 400));
    }
  }
  
  const admin = await Admin.findByIdAndUpdate(
    req.admin.id,
    { name, email },
    { new: true, runValidators: true }
  );
  
  res.status(200).json({
    success: true,
    data: {
      admin
    }
  });
});