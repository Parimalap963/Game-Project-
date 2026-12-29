import { z } from 'zod';

export const advisorySubmissionSchema = z.object({
  cropName: z.string().min(2, 'Crop name must be at least 2 characters'),
  growthStage: z.enum(['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Maturation'], {
    errorMap: () => ({ message: 'Invalid growth stage. Choose from Seedling, Vegetative, Flowering, Fruiting, Maturation' })
  }),
  soilType: z.enum(['Alluvial', 'Black', 'Red', 'Laterite', 'Sandy', 'Clayey'], {
    errorMap: () => ({ message: 'Invalid soil type. Choose from Alluvial, Black, Red, Laterite, Sandy, Clayey' })
  }),
  soilPh: z.coerce.number().min(0, 'Soil pH must be between 0 and 14').max(14, 'Soil pH must be between 0 and 14'),
  irrigationMethod: z.enum(['Drip', 'Sprinkler', 'Flood', 'Rainfed'], {
    errorMap: () => ({ message: 'Invalid irrigation method. Choose from Drip, Sprinkler, Flood, Rainfed' })
  }),
  observedSymptoms: z.string().min(5, 'Please describe the symptoms observed with at least 5 characters'),
  imageBase64: z.string().optional().nullable(),
  farmId: z.string().optional().nullable()
});

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['farmer', 'agronomist']).default('farmer')
});

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required')
});

export const farmSchema = z.object({
  farmName: z.string().min(2, 'Farm name must be at least 2 characters'),
  location: z.string().min(2, 'Location must be at least 2 characters'),
  totalAreaAcres: z.coerce.number().positive('Total area in acres must be greater than 0')
});

/**
 * Universal Zod Validation Middleware Factory
 */
export function validate(schema) {
  return async (req, res, next) => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (err) {
      if (err instanceof z.ZodError) {
        const formattedErrors = err.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }));
        return res.status(400).json({
          success: false,
          message: 'Validation failed for one or more fields.',
          errors: formattedErrors
        });
      }
      next(err);
    }
  };
}

