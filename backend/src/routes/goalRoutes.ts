import express from 'express'
import { getGoals, createGoal, updateGoalProgress, deleteGoal, completeGoal } from '../controllers/goalController'
import { protect } from '../middlewares/authMiddleware'

const router = express.Router()

// All routes require authentication
router.use(protect)

router.get('/', getGoals as express.RequestHandler)
router.post('/', createGoal as express.RequestHandler)
router.put('/:id/progress', updateGoalProgress)
router.put('/:id/complete', completeGoal)
router.delete('/:id', deleteGoal)
export default router 