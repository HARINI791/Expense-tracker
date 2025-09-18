import mongoose from 'mongoose'

const budgetSchema = new mongoose.Schema(
  {
    categoryId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Category', 
      required: true 
    },
    monthlyLimit: { 
      type: Number, 
      required: true 
    },
    spent: { 
      type: Number, 
      default: 0 
    },
    goal: { 
      type: String, 
      default: '' 
    },
    isActive: { 
      type: Boolean, 
      default: true 
    },
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    month: { 
      type: String, 
      required: true 
    } // Format: "2024-01" for January 2024
  },
  { timestamps: true }
)

// Compound index to ensure one budget per category per month per user
budgetSchema.index({ userId: 1, categoryId: 1, month: 1 }, { unique: true })

export default mongoose.model('Budget', budgetSchema)
