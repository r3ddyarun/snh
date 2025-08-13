import { body, validationResult, ValidationChain } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

// Validation rules for creating tree nodes
export const validateCreateNode: ValidationChain[] = [
  body('label')
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Label must be between 1 and 255 characters')
    .matches(/^[a-zA-Z0-9\s\-_]+$/)
    .withMessage('Label can only contain letters, numbers, spaces, hyphens, and underscores'),
  
  body('parentId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Parent ID must be a positive integer')
];

// Middleware to check validation results
export const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
    return;
  }
  
  next();
};

export default validate;
