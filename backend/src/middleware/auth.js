const jwt = require('jsonwebtoken');
const HttpError = require('../utils/httpError');

const SECRET = process.env.JWT_SECRET || 'dev-secret';

const signToken = (user) => jwt.sign({ id: user.id }, SECRET, { expiresIn: '30d' });

function requireAuth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    req.userId = jwt.verify(token, SECRET).id;
    next();
  } catch {
    next(new HttpError(401, 'Chưa đăng nhập'));
  }
}

module.exports = { requireAuth, signToken };
