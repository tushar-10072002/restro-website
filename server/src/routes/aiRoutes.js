import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { chatWithConcierge, chatRequestSchema } from '../controllers/aiController.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many AI concierge messages. Please wait a moment before sending another.',
  },
});

router.post('/chat', aiLimiter, validate(chatRequestSchema), chatWithConcierge);

export default router;
