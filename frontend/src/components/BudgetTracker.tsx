import { useState, useEffect } from 'react'
import api from '../api/axios'

type Category = {
  _id: string
  name: string
  type: 'income' | 'expense'
}

type Budget = {
  _id: string
  categoryId: Category
  monthlyLimit: number
  spent: number
  goal: string
  isActive: boolean
  month: string
}

export default function BudgetTracker() {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7))
  const [showBudgetForm, setShowBudgetForm] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  
  const [newBudget, setNewBudget] = useState({
    categoryId: '',
    monthlyLimit: '',
    goal: ''
  })

  // Fetch categories and budgets on component mount
  useEffect(() => {
    fetchCategories()
    fetchBudgets()
  }, [])

  // Refetch budgets when month changes
  useEffect(() => {
    fetchBudgets()
  }, [selectedMonth])

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories')
      // Only show expense categories for budgets
      const expenseCategories = res.data.filter((cat: Category) => cat.type === 'expense')
      setCategories(expenseCategories)
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }

  const fetchBudgets = async () => {
    setLoading(true)
    try {
      const res = await api.get('/budgets', { params: { month: selectedMonth } })
      setBudgets(res.data)
    } catch (error) {
      console.error('Failed to fetch budgets:', error)
    } finally {
      setLoading(false)
    }
  }

  const addBudget = async () => {
    if (newBudget.categoryId && newBudget.monthlyLimit) {
      try {
        await api.post('/budgets', {
          categoryId: newBudget.categoryId,
          monthlyLimit: parseFloat(newBudget.monthlyLimit),
          goal: newBudget.goal,
          month: selectedMonth
        })
        
        setNewBudget({ categoryId: '', monthlyLimit: '', goal: '' })
        setShowBudgetForm(false)
        fetchBudgets()
      } catch (error: any) {
        alert(error.response?.data?.message || 'Failed to create budget')
      }
    }
  }

  const updateBudget = async () => {
    if (editingBudget && newBudget.monthlyLimit) {
      try {
        await api.put(`/budgets/${editingBudget._id}`, {
          monthlyLimit: parseFloat(newBudget.monthlyLimit),
          goal: newBudget.goal
        })
        
        setEditingBudget(null)
        setNewBudget({ categoryId: '', monthlyLimit: '', goal: '' })
        fetchBudgets()
      } catch (error: any) {
        alert(error.response?.data?.message || 'Failed to update budget')
      }
    }
  }

  const deleteBudget = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this budget?')) return

    try {
      await api.delete(`/budgets/${id}`)
      fetchBudgets()
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete budget')
    }
  }

  const startEditing = (budget: Budget) => {
    setEditingBudget(budget)
    setNewBudget({
      categoryId: budget.categoryId._id,
      monthlyLimit: budget.monthlyLimit.toString(),
      goal: budget.goal
    })
    setShowBudgetForm(true)
  }

  const cancelEdit = () => {
    setEditingBudget(null)
    setNewBudget({ categoryId: '', monthlyLimit: '', goal: '' })
    setShowBudgetForm(false)
  }

  const getProgressColor = (spent: number, limit: number) => {
    const percentage = (spent / limit) * 100
    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 75) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getProgressWidth = (spent: number, limit: number) => {
    return Math.min((spent / limit) * 100, 100)
  }

  const getRemainingAmount = (spent: number, limit: number) => {
    return Math.max(limit - spent, 0)
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white">💰 Budget Tracker</h3>
        <div className="flex items-center gap-2">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
          <button
            onClick={() => fetchBudgets()}
            title="Refresh"
            className="px-3 py-2 rounded-lg border dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
          >
            Refresh
          </button>
          <button 
            onClick={() => {
              if (editingBudget) {
                cancelEdit()
              } else {
                setShowBudgetForm(!showBudgetForm)
              }
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors duration-200"
          >
            {showBudgetForm ? (editingBudget ? 'Cancel Edit' : 'Cancel') : '+ Add Budget'}
          </button>
        </div>
      </div>

      {/* Budget Form */}
      {showBudgetForm && (
        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6">
          <h4 className="font-semibold mb-3 text-gray-800 dark:text-white">
            {editingBudget ? 'Edit Budget' : 'Create New Budget'}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select
              value={newBudget.categoryId}
              onChange={(e) => setNewBudget({...newBudget, categoryId: e.target.value})}
              className="p-2 border rounded-lg dark:bg-gray-600 dark:border-gray-500 dark:text-white"
              disabled={!!editingBudget} // Can't change category when editing
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Monthly limit (₹)"
              value={newBudget.monthlyLimit}
              onChange={(e) => setNewBudget({...newBudget, monthlyLimit: e.target.value})}
              className="p-2 border rounded-lg dark:bg-gray-600 dark:border-gray-500 dark:text-white"
            />
            <input
              type="text"
              placeholder="Goal (optional)"
              value={newBudget.goal}
              onChange={(e) => setNewBudget({...newBudget, goal: e.target.value})}
              className="p-2 border rounded-lg dark:bg-gray-600 dark:border-gray-500 dark:text-white"
            />
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={async () => {
                if (editingBudget) {
                  await updateBudget()
                } else {
                  await addBudget()
                }
                // refresh after create/update respecting selected month
                fetchBudgets()
              }}
              disabled={!newBudget.categoryId || !newBudget.monthlyLimit}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-semibold transition-colors duration-200"
            >
              {editingBudget ? 'Update Budget' : 'Add Budget'}
            </button>
            {editingBudget && (
              <button
                onClick={cancelEdit}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors duration-200"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}

      {/* Budgets List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">Loading budgets...</p>
          </div>
        ) : budgets.length > 0 ? (
          budgets.map((budget) => {
            const percentage = (budget.spent / budget.monthlyLimit) * 100
            const isOverBudget = budget.spent > budget.monthlyLimit
            const remaining = getRemainingAmount(budget.spent, budget.monthlyLimit)
            
            return (
              <div key={budget._id} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                      {budget.categoryId.name}
                      {budget.goal && (
                        <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full">
                          🎯 {budget.goal}
                        </span>
                      )}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Month: {budget.month}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      ₹{budget.spent.toLocaleString()} / ₹{budget.monthlyLimit.toLocaleString()}
                    </p>
                    <p className={`text-sm font-semibold ${
                      isOverBudget ? 'text-red-600' : 'text-blue-600'
                    }`}>
                      {percentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3 mb-3">
                  <div 
                    className={`h-3 rounded-full transition-all duration-300 ${
                      getProgressColor(budget.spent, budget.monthlyLimit)
                    }`}
                    style={{ width: `${getProgressWidth(budget.spent, budget.monthlyLimit)}%` }}
                  ></div>
                </div>
                
                {/* Progress Labels */}
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
                  <span>₹0</span>
                  <span className={isOverBudget ? 'text-red-600 font-semibold' : ''}>
                    {isOverBudget ? 'Over Budget!' : `₹${remaining.toLocaleString()} remaining`}
                  </span>
                  <span>₹{budget.monthlyLimit.toLocaleString()}</span>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => startEditing(budget)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition-colors duration-200"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => deleteBudget(budget._id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors duration-200"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            )
          })
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">
              No budgets set yet. Create your first budget to start tracking spending! 💰
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              Only expense categories can have budgets.
            </p>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      {budgets.length > 0 && (
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">📊 Monthly Summary</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-blue-600 dark:text-blue-300">Total Budget:</p>
              <p className="font-semibold text-blue-800 dark:text-blue-200">
                ₹{budgets.reduce((sum, b) => sum + b.monthlyLimit, 0).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-blue-600 dark:text-blue-300">Total Spent:</p>
              <p className="font-semibold text-blue-800 dark:text-blue-200">
                ₹{budgets.reduce((sum, b) => sum + b.spent, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 