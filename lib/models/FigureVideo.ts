import mongoose, { Schema, Document } from 'mongoose';

export interface IFigureContributor {
  name: string;
  href: string;
}

export interface IFigureVideo extends Document {
  title: string;
  src: string;
  silent: boolean;
  contributors: IFigureContributor[];
  order?: number;
  createdAt: Date;
  updatedAt: Date;
}

const ContributorSchema = new Schema<IFigureContributor>(
  {
    name: { type: String, required: true },
    href: { type: String, required: true },
  },
  { _id: false }
);

const FigureVideoSchema = new Schema<IFigureVideo>(
  {
    title: { type: String, required: true },
    src: { type: String, required: true },
    silent: { type: Boolean, default: false },
    contributors: { type: [ContributorSchema], default: [] },
    order: { type: Number },
  },
  { timestamps: true }
);

FigureVideoSchema.index({ order: 1, createdAt: -1 });

export default mongoose.models.FigureVideo || mongoose.model<IFigureVideo>('FigureVideo', FigureVideoSchema);
