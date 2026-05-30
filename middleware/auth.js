const jwt = require('jsonwebtoken');

const optionalAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.session = decoded;
    } catch (err) {
      // Token invalid, continue without session
    }
  }
  
  next();
};

const requireSession = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  const sessionId = req.headers['x-session-id'] || req.body?.sessionId || req.query?.sessionId;
  
  if (sessionId) {
    req.sessionId = sessionId;
    return next();
  }
  
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.sessionId = decoded.sessionId;
      return next();
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired session token' });
    }
  }
  
  return res.status(401).json({ error: 'Session required' });
};

module.exports = { optionalAuth, requireSession };