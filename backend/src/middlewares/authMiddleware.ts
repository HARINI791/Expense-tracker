import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User'
// At the top of authMiddleware.ts




interface AuthRequest extends Request {
  user?: {
    _id: string
    name: string
    email: string
  }
}

export const protect = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'No token provided' })
    return
  }

  try {
    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string }

    const user = await User.findById(decoded.id).select('-password')
    if (!user) {
      res.status(401).json({ message: 'User not found' })
      return
    }
    req.user = {
       _id: user._id.toString(),
       name: user.name,
       email: user.email,
    }
    next()
  } catch (error) {
    res.status(401).json({ message: 'Token validation failed' })
  }
}