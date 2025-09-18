import { Request, Response } from 'express'
import Goal from '../models/Goal'

interface AuthRequest<P = any> extends Request<P> {
  user?: {
    _id: string;
    name: string;
    email: string;
  };
}

// Get all goals for a user
export const getGoals = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: 'User not authenticated' })
      return
    }
    const goals = await Goal.find({ userId: req.user._id }).sort({ deadline: 1 })
    res.json(goals)
  } catch (error) {
    res.status(500).json({ message: 'Error fetching goals' })
  }
}

// Create a new goal
export const createGoal = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: 'User not authenticated' })
      return
    }
    
    const { title, targetAmount, deadline, category } = req.body
    
    const goal = new Goal({
      title,
      targetAmount,
      deadline,
      category,
      userId: req.user._id
    })
    
    const savedGoal = await goal.save()
    res.status(201).json(savedGoal)
  } catch (error) {
    res.status(400).json({ message: 'Error creating goal' })
  }
}

// Update goal progress
export const updateGoalProgress = async (
  req: AuthRequest<{ id: string }>,
  res: Response
): Promise<void> => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: 'User not authenticated' })
      return
    }
    
    const { currentAmount } = req.body
    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { currentAmount },
      { new: true }
    )
    
    if (!goal) {
      res.status(404).json({ message: 'Goal not found' })
      return
    }
    
    res.json(goal)
  } catch (error) {
    res.status(400).json({ message: 'Error updating goal' })
  }
}

// Delete a goal
export const deleteGoal = async (req: AuthRequest<{ id: string }>, res: Response) => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: 'User not authenticated' })
      return
    }
    
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user._id })
    
    if (!goal) {
      res.status(404).json({ message: 'Goal not found' })
      return
    }
    
    res.json({ message: 'Goal deleted successfully' })
  } catch (error) {
    res.status(400).json({ message: 'Error deleting goal' })
  }
}

// Mark goal as completed
export const completeGoal = async (req: AuthRequest<{ id: string }>, res: Response) => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: 'User not authenticated' })
      return
    }
    
    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isCompleted: true },
      { new: true }
    )
    
    if (!goal) {
      res.status(404).json({ message: 'Goal not found' })
      return
    }
    
    res.json(goal)
  } catch (error) {
    res.status(400).json({ message: 'Error completing goal' })
  }
} 