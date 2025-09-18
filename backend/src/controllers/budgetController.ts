import { Request, Response } from 'express'
import mongoose from 'mongoose'
import Budget from '../models/Budget'
import Category from '../models/categoryModel'
import Transaction from '../models/Transaction'

// Get all budgets for current user
export const getBudgets = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user._id
    const currentMonth = new Date().toISOString().slice(0, 7) // Format: "2024-01"
    const monthParam = typeof req.query.month === 'string' && /\d{4}-\d{2}/.test(req.query.month)
      ? req.query.month
      : currentMonth
    
    const budgets = await Budget.find({ 
      userId, 
      month: monthParam,
      isActive: true 
    }).populate('categoryId');
    
    // Calculate spent amounts from transactions
    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        const startUTC = new Date(`${monthParam}-01T00:00:00.000Z`)
        const endUTC = new Date(startUTC)
        endUTC.setUTCMonth(endUTC.getUTCMonth() + 1)

        // Prefer simple query + reduce to avoid any casting pitfalls
        const txns = await Transaction.find({
          userId: new mongoose.Types.ObjectId(userId),
          categoryId: new mongoose.Types.ObjectId(String(budget.categoryId._id)),
          type: 'expense',
          date: { $gte: startUTC, $lt: endUTC }
        }).select('amount')

        const spentAmount = txns.reduce((sum, t) => sum + (t as any).amount, 0)
        // ...existing code...
console.log(
  '[Budget] month=',
  monthParam,
  'category=',
  (budget.categoryId && typeof budget.categoryId === 'object' && 'name' in budget.categoryId)
    ? (budget.categoryId as any).name
    : budget.categoryId?.toString(),
  'range=',
  startUTC.toISOString(),
  '->',
  endUTC.toISOString(),
  'txns=',
  txns.length,
  'spent=',
  spentAmount
);
// ...existing code...
        
        return {
          ...budget.toObject(),
          spent: spentAmount
        }
      })
    )
    
    res.json(budgetsWithSpent)
  } catch (error) {
    console.error('Error fetching budgets:', error)
    res.status(500).json({ message: 'Failed to fetch budgets' })
  }
}

// Create new budget
export const createBudget = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user._id
    const { categoryId, monthlyLimit, goal, month } = req.body
    const currentMonth = new Date().toISOString().slice(0, 7)
    const monthParam = typeof month === 'string' && /\d{4}-\d{2}/.test(month) ? month : currentMonth
    
    // Check if budget already exists for this category and month
    const existingBudget = await Budget.findOne({
      userId,
      categoryId,
      month: monthParam
    })
    
    if (existingBudget) {
      return res.status(400).json({ 
        message: 'Budget already exists for this category this month' 
      })
    }
    
    // Verify category exists and belongs to user
    const category = await Category.findById(categoryId)
    if (!category) {
      return res.status(404).json({ message: 'Category not found' })
    }
    
    const budget = new Budget({
      userId,
      categoryId,
      monthlyLimit,
      goal: goal || '',
      month: monthParam
    })
    
    await budget.save()
    
    const populatedBudget = await Budget.findById(budget._id).populate('categoryId')
    res.status(201).json(populatedBudget)
  } catch (error) {
    console.error('Error creating budget:', error)
    res.status(500).json({ message: 'Failed to create budget' })
  }
}

// Update budget
export const updateBudget = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user._id
    const { id } = req.params
    const { monthlyLimit, goal, isActive } = req.body
    
    const budget = await Budget.findOne({ _id: id, userId })
    
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' })
    }
    
    if (monthlyLimit !== undefined) budget.monthlyLimit = monthlyLimit
    if (goal !== undefined) budget.goal = goal
    if (isActive !== undefined) budget.isActive = isActive
    
    await budget.save()
    
    const updatedBudget = await Budget.findById(id).populate('categoryId')
    res.json(updatedBudget)
  } catch (error) {
    console.error('Error updating budget:', error)
    res.status(500).json({ message: 'Failed to update budget' })
  }
}

// Delete budget
export const deleteBudget = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user._id
    const { id } = req.params
    
    const budget = await Budget.findOne({ _id: id, userId })
    
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' })
    }
    
    await Budget.findByIdAndDelete(id)
    res.json({ message: 'Budget deleted successfully' })
  } catch (error) {
    console.error('Error deleting budget:', error)
    res.status(500).json({ message: 'Failed to delete budget' })
  }
}

// Get budget by ID
export const getBudgetById = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user._id
    const { id } = req.params
    
    const budget = await Budget.findOne({ _id: id, userId }).populate('categoryId')
    
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' })
    }
    
    res.json(budget)
  } catch (error) {
    console.error('Error fetching budget:', error)
    res.status(500).json({ message: 'Failed to fetch budget' })
  }
}
