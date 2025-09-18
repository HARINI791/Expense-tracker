import express from 'express'
import { 
  getBudgets, 
  createBudget, 
  updateBudget, 
  deleteBudget, 
  getBudgetById 
} from '../controllers/budgetController'
import { protect } from '../middlewares/authMiddleware'

const router = express.Router()

// All routes are protected (require authentication)
router.use(protect)

// GET /api/budgets - Get all budgets for current user
router.get('/', getBudgets as express.RequestHandler)

// POST /api/budgets - Create new budget
router.post('/', createBudget as express.RequestHandler)

// GET /api/budgets/:id - Get specific budget
router.get('/:id', getBudgetById as express.RequestHandler)

// PUT /api/budgets/:id - Update budget
router.put('/:id', updateBudget as express.RequestHandler)

// DELETE /api/budgets/:id - Delete budget
router.delete('/:id', deleteBudget as express.RequestHandler)

export default router
