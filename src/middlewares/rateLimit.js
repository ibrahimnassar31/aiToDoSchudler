import rateLimit, { ipKeyGenerator } from 'express-rate-limit';


const userOrIpKey = (req , res) => req.user?.id || ipKeyGenerator(req);

export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,   
  max: 20,               
  keyGenerator: userOrIpKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests to AI endpoints. Try again later.' }
});

export const aiCostlyLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,               
  keyGenerator: userOrIpKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many costly AI requests. Slow down.' }
});
