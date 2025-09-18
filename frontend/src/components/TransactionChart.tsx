import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, ReferenceLine } from 'recharts'

type Transaction = {
  amount: number
  type: 'income' | 'expense'
  categoryId: {
    name: string
  }
}

export default function TransactionChart({ transactions }: { transactions: Transaction[] }) {
  const COLORS = ['#00C49F', '#FF8042'] // income, expense

  // Pie Chart Data (total income vs expense)
  const totalData = [
    {
      name: 'Income',
      value: transactions.filter(tx => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0)
    },
    {
      name: 'Expense',
      value: transactions.filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0)
    }
  ]

  // Calculate total income for Y-axis limit
  const totalIncome = transactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0)

  // Bar Chart Data (by category) - Only show expense categories for spending
  const categoryTotals: { [key: string]: number } = {}
  transactions.forEach(tx => {
    // Only include expense transactions for spending by category
    if (tx.type === 'expense') {
      const name = tx.categoryId?.name || 'Unknown'
      categoryTotals[name] = (categoryTotals[name] || 0) + tx.amount
    }
  })
  const categoryData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }))

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Pie Chart */}
      <div>
        <h3 className="text-lg font-semibold mb-2">Income vs Expense</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={totalData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100}>
              {totalData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart */}
      <div>
        <h3 className="text-lg font-semibold mb-2">Expenses by Category</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          Only expense transactions are shown • Y-axis limit: ₹{totalIncome.toLocaleString()}
        </p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, totalIncome]} />
            <Tooltip />
            <Bar dataKey="value" fill="#1cf619" />
            <ReferenceLine y={totalIncome} stroke="#ef4444" strokeDasharray="3 3" label="Income Limit" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
