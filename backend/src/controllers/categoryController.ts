// backend/src/controllers/categoryController.ts
import { Request, Response } from 'express'
import Category from '../models/categoryModel'

interface AuthRequest extends Request {
  user?: {
    _id: string
    name: string
    email: string
  }
  params: {
    id: string
  }
  body: any
}

export const getCategories = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: 'User not authenticated' })
      return
    }
    
    const categories = await Category.find({ userId: req.user._id })
    res.json(categories)
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch categories' })
  }
}

export const createCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: 'User not authenticated' })
      return
    }
    
    const { name, type } = req.body

    const newCategory = await Category.create({ name, type, userId: req.user._id })
    res.status(201).json(newCategory)
  } catch (err: any) {
    if (err.code === 11000) {
      res.status(400).json({ message: 'Category already exists' })
    } else {
      console.error('Category creation error:', err)
      res.status(500).json({ message: 'Failed to create category' })
    }
  }
}

export const updateCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: 'User not authenticated' })
      return
    }
    
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true }
    )

    if (!category) {
      res.status(404).json({ message: 'Category not found' })
      return
    }

    res.json(category)
  } catch (err) {
    res.status(500).json({ message: 'Failed to update category' })
  }
}

export const deleteCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: 'User not authenticated' })
      return
    }
    
    const category = await Category.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    })

    if (!category) {
      res.status(404).json({ message: 'Category not found' })
      return
    }

    res.json({ message: 'Category deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete category' })
  }
}
