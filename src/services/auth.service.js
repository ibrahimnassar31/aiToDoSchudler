import bcrypt from 'bcryptjs';
import User from '../repositories/user.model.js';
import { signAccessToken, signRefreshToken } from '../utils/jwt.js';

function setRefreshCookie(res, token) {
  res.cookie('rt', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth',            
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

export async function registerUser({ email, password }, res) {
  const exists = await User.findOne({ email });
  if (exists) { const err = new Error('Email already registered'); err.status = 409; throw err; }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, passwordHash });
  const at = signAccessToken(user);
  const rt = signRefreshToken(user);
  setRefreshCookie(res, rt);
  return { user: { id: user._id, email: user.email }, token: at };
}

export async function loginUser({ email, password }, res) {
  const user = await User.findOne({ email });
  if (!user) { const err = new Error('Invalid credentials'); err.status = 401; throw err; }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) { const err = new Error('Invalid credentials'); err.status = 401; throw err; }
  const at = signAccessToken(user);
  const rt = signRefreshToken(user);
  setRefreshCookie(res, rt);
  return { user: { id: user._id, email: user.email }, token: at };
}

export async function rotateRefresh(user, res) {
  const at = signAccessToken(user);
  const rt = signRefreshToken(user);
  setRefreshCookie(res, rt);
  return { token: at };
}

export async function logoutUser(user) {
  await User.updateOne({ _id: user._id }, { $inc: { tokenVersion: 1 } });
}
