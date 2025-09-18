import mongoose from 'mongoose'

const goalSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    targetAmount: { type: Number, required: true },
    currentAmount: { type: Number, default: 0 },
    deadline: { type: Date, required: true },
    category: { type: String, default: 'savings' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isCompleted: { type: Boolean, default: false }
  },
  { timestamps: true }
)

export default mongoose.model('Goal', goalSchema) 