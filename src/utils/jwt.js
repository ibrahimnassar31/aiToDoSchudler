import jwt from 'jsonwebtoken';

const ACCESS_TTL = process.env.JWT_ACCESS_EXPIRES || '1h';
const REFRESH_TTL = process.env.JWT_REFRESH_EXPIRES || '7d';

export function signAccessToken(user) {
  const payload = { sub: String(user._id), email: user.email, v: user.tokenVersion || 0 };
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TTL });
}
export function signRefreshToken(user) {
  const payload = { sub: String(user._id), v: user.tokenVersion || 0 };
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET || process.env.JWT_ACCESS_SECRET, { expiresIn: REFRESH_TTL });
}
export function verifyAccess(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
}
export function verifyRefresh(token) {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET || process.env.JWT_ACCESS_SECRET);
}
