import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import TransactionChart from '../components/TransactionChart'
import BudgetTracker from '../components/BudgetTracker'

type Transaction = {
  amount: number
  type: 'income' | 'expense'
  categoryId: {
    name: string
    type: 'income' | 'expense'
  }
}

type FinancialGoal = {
  _id: string
  title: string
  targetAmount: number
  currentAmount: number
  deadline: string
  category: string
}

export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [goals, setGoals] = useState<FinancialGoal[]>([])
  const [showGoalForm, setShowGoalForm] = useState(false)
  const [newGoal, setNewGoal] = useState({
    title: '',
    targetAmount: '',
    deadline: '',
    category: 'savings'
  })
  const { user, setUser } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login')
    } else {
      fetchUser()
      fetchTransactions()
      fetchGoals()
    }
  }, [navigate])

  const fetchUser = async () => {
    try {
      const res = await api.get('/users/me')
      setUser(res.data)
    } catch (err) {
      console.error('Error fetching user')
    }
  }

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/transactions')
      setTransactions(res.data)
    } catch (err) {
      console.error('Error fetching transactions')
    }
  }

  const fetchGoals = async () => {
    try {
      const res = await api.get('/goals')
      setGoals(res.data)
    } catch (err) {
      console.error('Error fetching goals')
    }
  }

  const addGoal = async () => {
    try {
      await api.post('/goals', {
        ...newGoal,
        targetAmount: parseFloat(newGoal.targetAmount),
        currentAmount: 0
      })
      setNewGoal({ title: '', targetAmount: '', deadline: '', category: 'savings' })
      setShowGoalForm(false)
      fetchGoals()
    } catch (err) {
      console.error('Error adding goal')
    }
  }

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = totalIncome - totalExpenses
  const savingsRate = totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(1) : 0

  return (
    <>
      <Navbar />
      <div className="p-4 bg-white text-black dark:bg-gray-900 dark:text-white min-h-screen">
        <h2 className="text-2xl font-bold mb-6">Welcome, {user?.name} 👋</h2>
        
        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto mb-8">
          <div className="bg-gradient-to-r from-green-400 to-green-600 p-6 rounded-xl shadow-lg text-center text-white">
            <h3 className="text-lg font-semibold mb-2">Total Income</h3>
            <p className="text-3xl font-bold">₹{totalIncome.toLocaleString()}</p>
            <p className="text-sm opacity-90">This month</p>
          </div>
          <div className="bg-gradient-to-r from-red-400 to-red-600 p-6 rounded-xl shadow-lg text-center text-white">
            <h3 className="text-lg font-semibold mb-2">Total Expenses</h3>
            <p className="text-3xl font-bold">₹{totalExpenses.toLocaleString()}</p>
            <p className="text-sm opacity-90">This month</p>
          </div>
          <div className="bg-gradient-to-r from-blue-400 to-blue-600 p-6 rounded-xl shadow-lg text-center text-white">
            <h3 className="text-lg font-semibold mb-2">Balance</h3>
            <p className="text-3xl font-bold">₹{balance.toLocaleString()}</p>
            <p className="text-sm opacity-90">Available</p>
          </div>
          <div className="bg-gradient-to-r from-purple-400 to-purple-600 p-6 rounded-xl shadow-lg text-center text-white">
            <h3 className="text-lg font-semibold mb-2">Savings Rate</h3>
            <p className="text-3xl font-bold">{savingsRate}%</p>
            <p className="text-sm opacity-90">Of income</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold mb-4">🚀 Quick Actions</h3>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => navigate('/add')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center gap-2"
              >
                ➕ Add Transaction
              </button>
              <button 
                onClick={() => navigate('/transactions')}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center gap-2"
              >
                📊 View History
              </button>
              <button 
                onClick={() => navigate('/categories')}
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center gap-2"
              >
                🏷️ Manage Categories
              </button>
              <button 
                onClick={() => document.getElementById('budget-tracker')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center gap-2"
              >
                💰 Budget Tracker
              </button>
            </div>
          </div>
        </div>

        {/* Financial Goals Section */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">🎯 Financial Goals</h3>
              <button 
                onClick={() => setShowGoalForm(!showGoalForm)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors duration-200"
              >
                {showGoalForm ? 'Cancel' : '+ Add Goal'}
              </button>
            </div>
            
            {showGoalForm && (
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <input
                    type="text"
                    placeholder="Goal title"
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                    className="p-2 border rounded-lg dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                  />
                  <input
                    type="number"
                    placeholder="Target amount"
                    value={newGoal.targetAmount}
                    onChange={(e) => setNewGoal({...newGoal, targetAmount: e.target.value})}
                    className="p-2 border rounded-lg dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                  />
                  <input
                    type="date"
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
                    className="p-2 border rounded-lg dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                  />
                  <button
                    onClick={addGoal}
                    disabled={!newGoal.title || !newGoal.targetAmount || !newGoal.deadline}
                    className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-semibold transition-colors duration-200"
                  >
                    Save Goal
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {goals.map((goal) => {
                const progress = (goal.currentAmount / goal.targetAmount) * 100
                const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                
                return (
                  <div key={goal._id} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                    <h4 className="font-semibold mb-2">{goal.title}</h4>
                    <div className="mb-2">
                      <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300 mb-1">
                        <span>₹{goal.currentAmount.toLocaleString()}</span>
                        <span>₹{goal.targetAmount.toLocaleString()}</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-600 font-semibold">{progress.toFixed(1)}%</span>
                      <span className={daysLeft > 0 ? 'text-green-600' : 'text-red-600'}>
                        {daysLeft > 0 ? `${daysLeft} days left` : 'Overdue'}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
            
            {goals.length === 0 && (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                No financial goals set yet. Create your first goal to start tracking your progress! 🎯
              </p>
            )}
          </div>
        </div>

        {/* Budget Tracker Section */}
        <div id="budget-tracker" className="max-w-6xl mx-auto mb-8">
          <BudgetTracker />
        </div>

        {/* Chart Section */}
        <div className="max-w-6xl mx-auto">
          <TransactionChart transactions={transactions} />
        </div>
      </div>
    </>
  )
}
