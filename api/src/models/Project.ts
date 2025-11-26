import mongoose, { Schema, Document } from 'mongoose';

interface IProject extends Document {
  userId: string;
  projectId: string;
  name: string;
  chatIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema({
  userId: { type: String, required: true },
  projectId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  chatIds: [{ type: String }],
}, {
  timestamps: true
});

export const Project = mongoose.model<IProject>('Project', ProjectSchema);