import mongoose, { Schema, Document } from 'mongoose';

export interface IVideo extends Document {
  title: string;
  url: string;
  description?: string;
  order?: number;
  createdAt: Date;
  updatedAt: Date;
}

const VideoSchema = new Schema<IVideo>(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
    description: { type: String },
    order: { type: Number },
  },
  { timestamps: true }
);

VideoSchema.index({ order: 1, createdAt: -1 });

export default mongoose.models.Video || mongoose.model<IVideo>('Video', VideoSchema);
