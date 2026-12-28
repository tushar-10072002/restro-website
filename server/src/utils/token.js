import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'restro_super_secret_jwt_key_default';
const COOKIE_NAME = 'access_token';

/**
 * Generate JWT token for user payload
 */
export function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role || 'USER',
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * Attach httpOnly JWT cookie to response
 */
export function setTokenCookie(res, token) {
  const isProduction = process.env.NODE_ENV === 'production';
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  });
}

/**
 * Clear the authentication cookie
 */
export function clearTokenCookie(res) {
  const isProduction = process.env.NODE_ENV === 'production';
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  });
}

export { JWT_SECRET, COOKIE_NAME };
