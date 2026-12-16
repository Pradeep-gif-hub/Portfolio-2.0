import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectDB } from '../lib/mongodb.js';
import FigureVideo from '../lib/models/FigureVideo.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();
    const videos = await FigureVideo.find({}).sort({ order: 1, createdAt: -1 }).lean();
    return res.status(200).json({
      videos: videos.map((video) => ({
        id: String(video._id),
        title: video.title,
        src: video.src,
        silent: Boolean(video.silent),
        contributors: Array.isArray(video.contributors) ? video.contributors : [],
      })),
    });
  } catch {
    return res.status(200).json({ videos: [] });
  }
}
