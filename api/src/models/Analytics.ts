import mongoose, { Schema, Document } from 'mongoose';

interface IAnalytics extends Document {
  userId: string;
  totalCost: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalMessages: number;
  dailyStats: {
    date: string; // YYYY-MM-DD
    cost: number;
    inputTokens: number;
    outputTokens: number;
    messages: number;
  }[];
  lastResetAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AnalyticsSchema = new Schema({
  userId: { type: String, required: true, unique: true },
  totalCost: { type: Number, default: 0 },
  totalInputTokens: { type: Number, default: 0 },
  totalOutputTokens: { type: Number, default: 0 },
  totalMessages: { type: Number, default: 0 },
  dailyStats: [{
    date: String,
    cost: Number,
    inputTokens: Number,
    outputTokens: Number,
    messages: Number,
  }],
  lastResetAt: Date,
}, {
  timestamps: true
});

export const Analytics = mongoose.model<IAnalytics>('Analytics', AnalyticsSchema);