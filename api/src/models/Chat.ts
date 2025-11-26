import mongoose, { Schema, Document } from 'mongoose';

interface IMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  tokens?: {
    input: number;
    output: number;
  };
}

interface IChat extends Document {
  chatId: string;
  userId: string;
  title: string;
  messages: IMessage[];
  summary?: string;
  summaryTimestamp?: Date;
  totalCost: number;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  tokens: {
    input: Number,
    output: Number,
  }
});

const ChatSchema = new Schema({
  chatId: { type: String, required: true, unique: true },
  userId: { type: String, required: true, default: 'radovan' },
  title: { type: String, required: true },
  messages: [MessageSchema],
  summary: String,
  summaryTimestamp: Date,
  totalCost: { type: Number, default: 0 }
}, {
  timestamps: true  // Automaticky pridá createdAt a updatedAt
});

export const Chat = mongoose.model<IChat>('Chat', ChatSchema);