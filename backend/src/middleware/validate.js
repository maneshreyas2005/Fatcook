import { validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg,
        value: err.value
      }))
    });
  }
  
  next();
};

// Custom validators
export const customValidators = {
  isValidDate: (value) => {
    const date = new Date(value);
    return !isNaN(date.getTime());
  },
  
  isFutureDate: (value) => {
    const date = new Date(value);
    return date > new Date();
  },
  
  endDateAfterStartDate: (value, { req }) => {
    if (req.body.startDate && value) {
      return new Date(value) >= new Date(req.body.startDate);
    }
    return true;
  },
  
  validDiscountCode: (value) => {
    return /^[A-Z0-9]+$/.test(value);
  },
  
  validPhoneNumber: (value) => {
    if (!value) return true; // Optional field
    return /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(value);
  }
};