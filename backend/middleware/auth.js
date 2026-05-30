import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here';

export default async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  // Check if the Authorization header exists and starts with 'Bearer '
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log(authHeader.startsWith('Bearer '))
    return res.status(401).json({
      success: false,
      message: 'Not authorized, token missing',
    });
  }

  // Extract token from header
  const token = authHeader.split(' ')[1];

  try {
    // Verify token and extract payload
    const payload = jwt.verify(token, JWT_SECRET);

    // Find the user based on the payload
    const user = await User.findById(payload.id).select('-password'); // Exclude password from the response
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      });
    }

    // Attach the user object to the request for further use
    req.user = user;
    next(); // Proceed to the next middleware or route handler
  } catch (err) {
    console.error('JWT verification failed:', err);

    // Distinguish between expired and invalid token
    const isExpired = err.name === 'TokenExpiredError';
    return res.status(401).json({
      success: false,
      message: isExpired ? 'Token expired' : 'Token invalid or malformed',
    });
  }
}
