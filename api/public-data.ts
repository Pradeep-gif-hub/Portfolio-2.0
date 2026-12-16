import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectDB } from '../lib/mongodb.js';
import Blog from '../lib/models/Blog.js';
import Certification from '../lib/models/Certification.js';
import Experience from '../lib/models/Experience.js';
import Gallery from '../lib/models/Gallery.js';
import Project from '../lib/models/Project.js';
import Settings from '../lib/models/Settings.js';
import Tool from '../lib/models/Tool.js';
import Place from '../lib/models/Place.js';
import Video from '../lib/models/Video.js';
import { rewriteMedia } from '../lib/media.js';

const send = (res: VercelResponse, data: unknown) => {
  let payload = data;
  try {
    payload = rewriteMedia(JSON.parse(JSON.stringify(data)));
  } catch {
    payload = data;
  }
  return res.status(200).json({ success: true, data: payload });
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { type, id } = req.query;

  try {
    await connectDB();

    switch (type) {
      case 'blogs':
        if (id) {
          const blog = await Blog.findOne({ slug: id });
          return send(res, blog);
        }
        const blogs = await Blog.find({}).sort({ createdAt: -1 });
        return send(res, blogs);

      case 'certifications':
        const certifications = await Certification.find({}).sort({ year: -1 });
        return send(res, certifications);

      case 'experience':
        const experiences = await Experience.find({}).sort({ createdAt: -1 });
        return send(res, experiences);

      case 'gallery':
        const gallery = await Gallery.find({}).sort({ order: 1, createdAt: -1 });
        return send(res, gallery);

      case 'projects':
        if (id) {
          const project = await Project.findOne({ slug: id });
          return send(res, project);
        }
        const projects = await Project.find({}).sort({ order: 1, createdAt: -1 });
        console.log(`[API] Fetched ${projects.length} projects, sorted by order`);
        projects.forEach((p: any) => {
          console.log(`  - ${p.title} (order: ${p.order}, created: ${p.createdAt?.toISOString().split('T')[0]})`);
        });
        return send(res, projects);

      case 'settings':
        const settings = await Settings.findOne({});
        return send(res, settings);

      case 'tools':
        const homepage = req.query.homepage === 'true';
        let toolQuery: any = {};
        if (homepage) {
          toolQuery.showOnHomepage = true;
        }
        const tools = await Tool.find(toolQuery).sort({ order: 1, name: 1 });
        return send(res, tools);

      case 'places':
        const places = await Place.find({}).sort({ order: 1, createdAt: -1 });
        return send(res, places);

      case 'videos':
        const videos = await Video.find({}).sort({ order: 1, createdAt: -1 });
        return send(res, videos);

      default:
        return res.status(400).json({ error: 'Invalid type parameter' });
    }
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}
