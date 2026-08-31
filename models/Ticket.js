import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  ticketNumber: { type: String, required: true, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, default: 'General' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  status: { type: String, enum: ['New', 'In Progress', 'Resolved'], default: 'New' },
  aiSuggested: {
    category: { type: String },
    priority: { type: String },
    summary: { type: String }
  },
  resolutionNote: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Ticket', ticketSchema);