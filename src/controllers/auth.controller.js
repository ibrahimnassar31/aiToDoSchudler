import { asyncHandler } from '../utils/asyncHandler.js';
import User from '../repositories/user.model.js';
import { registerUser, loginUser, rotateRefresh, logoutUser } from '../services/auth.service.js';
import { verifyRefresh } from '../utils/jwt.js';

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerUser(req.body, res);
  res.status(201).json({ user, token });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body, res);
  res.json({ user, token });
});

export const refresh = asyncHandler(async (req, res) => {
  const rt = req.cookies?.rt;
  if (!rt) return res.status(401).json({ error: 'No refresh token' });
  const payload = verifyRefresh(rt);
  const user = await User.findById(payload.sub);
  if (!user || (user.tokenVersion || 0) !== (payload.v || 0)) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
  const data = await rotateRefresh(user, res);
  res.json(data); 
});

export const logout = asyncHandler(async (req, res) => {
  const rt = req.cookies?.rt;
  if (rt) {
    try {
      const p = verifyRefresh(rt);
      const user = await User.findById(p.sub);
      if (user) await logoutUser(user);
    } catch {}
  }
  res.clearCookie('rt', { path: '/api/auth' });
  res.status(204).send();
});
