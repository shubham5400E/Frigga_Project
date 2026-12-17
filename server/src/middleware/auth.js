const AppError = require('../utils/AppError');
const { verifyToken } = require('../utils/token');

function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError('Authentication required', 401));
  }

  try {
    const payload = verifyToken(token);
    if (!payload || !payload.sub) {
      return next(new AppError('Invalid or expired token', 401));
    }
    req.user = { id: payload.sub };
    return next();
  } catch (_err) {
    return next(new AppError('Invalid or expired token', 401));
  }
}

module.exports = requireAuth;
