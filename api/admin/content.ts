import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectDB } from '../../lib/mongodb.js';
import Blog from '../../lib/models/Blog.js';
import Certification from '../../lib/models/Certification.js';
import Experience from '../../lib/models/Experience.js';
import Gallery from '../../lib/models/Gallery.js';
import Project from '../../lib/models/Project.js';
import Settings from '../../lib/models/Settings.js';
import Tool from '../../lib/models/Tool.js';
import Place from '../../lib/models/Place.js';
import FigureVideo from '../../lib/models/FigureVideo.js';
import { verifyAuth } from '../../lib/auth.js';
import { rewriteMedia } from '../../lib/media.js';

const withMedia = (data: unknown) => {
  try {
    return rewriteMedia(JSON.parse(JSON.stringify(data)));
  } catch {
    return data;
  }
};

async function handler(req: VercelRequest, res: VercelResponse) {
  // Verify authentication
  const isValid = verifyAuth(req);
  if (!isValid) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  await connectDB();

  const { type } = req.query;

  // Route to appropriate model handler
  switch (type) {
    case 'blogs':
      return handleBlogs(req, res);
    case 'certifications':
      return handleCertifications(req, res);
    case 'experience':
      return handleExperience(req, res);
    case 'gallery':
      return handleGallery(req, res);
    case 'projects':
      return handleProjects(req, res);
    case 'settings':
      return handleSettings(req, res);
    case 'tools':
      return handleTools(req, res);
    case 'places':
      return handlePlaces(req, res);
    case 'figuring':
      return handleFiguring(req, res);
    default:
      return res.status(400).json({ error: 'Invalid type parameter' });
  }
}

// Blogs handler
async function handleBlogs(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const blogs = await Blog.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: withMedia(blogs) });
  }

  if (req.method === 'POST') {
    const blog = await Blog.create(req.body);
    return res.status(201).json({ success: true, data: blog });
  }

  if (req.method === 'PUT') {
    const { id, ...updates } = req.body;
    const blog = await Blog.findByIdAndUpdate(id, updates, { new: true });
    if (!blog) return res.status(404).json({ error: 'Blog not found' });
    return res.status(200).json({ success: true, data: withMedia(blog) });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) return res.status(404).json({ error: 'Blog not found' });
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

// Certifications handler
async function handleCertifications(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const certifications = await Certification.find({}).sort({ year: -1 });
    return res.status(200).json({ success: true, data: withMedia(certifications) });
  }

  if (req.method === 'POST') {
    const certification = await Certification.create(req.body);
    return res.status(201).json({ success: true, data: certification });
  }

  if (req.method === 'PUT') {
    const { id, ...updates } = req.body;
    const certification = await Certification.findByIdAndUpdate(id, updates, { new: true });
    if (!certification) return res.status(404).json({ error: 'Certification not found' });
    return res.status(200).json({ success: true, data: withMedia(certification) });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    const certification = await Certification.findByIdAndDelete(id);
    if (!certification) return res.status(404).json({ error: 'Certification not found' });
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

// Experience handler
async function handleExperience(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const experiences = await Experience.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: withMedia(experiences) });
  }

  if (req.method === 'POST') {
    const experience = await Experience.create(req.body);
    return res.status(201).json({ success: true, data: experience });
  }

  if (req.method === 'PUT') {
    const { id, ...updates } = req.body;
    const experience = await Experience.findByIdAndUpdate(id, updates, { new: true });
    if (!experience) return res.status(404).json({ error: 'Experience not found' });
    return res.status(200).json({ success: true, data: withMedia(experience) });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    const experience = await Experience.findByIdAndDelete(id);
    if (!experience) return res.status(404).json({ error: 'Experience not found' });
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

// Gallery handler
async function handleGallery(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const gallery = await Gallery.find({}).sort({ order: 1, createdAt: -1 });
    return res.status(200).json({ success: true, data: withMedia(gallery) });
  }

  if (req.method === 'POST') {
    const highest = await Gallery.findOne({ order: { $type: 'number' } }).sort({ order: -1 }).select('order');
    const order = typeof highest?.order === 'number' ? highest.order + 1 : await Gallery.countDocuments();
    const item = await Gallery.create({ ...req.body, order });
    return res.status(201).json({ success: true, data: item });
  }

  if (req.method === 'PUT' && Array.isArray(req.body?.order)) {
    const ids = req.body.order.filter((id: unknown) => typeof id === 'string' && id.length > 0);
    await Promise.all(
      ids.map((id: string, index: number) => Gallery.updateOne({ _id: id }, { $set: { order: index } }))
    );
    const gallery = await Gallery.find({}).sort({ order: 1, createdAt: -1 });
    return res.status(200).json({ success: true, data: withMedia(gallery) });
  }

  if (req.method === 'PUT') {
    const { id, ...updates } = req.body;
    const item = await Gallery.findByIdAndUpdate(id, updates, { new: true });
    if (!item) return res.status(404).json({ error: 'Gallery item not found' });
    return res.status(200).json({ success: true, data: withMedia(item) });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    const item = await Gallery.findByIdAndDelete(id);
    if (!item) return res.status(404).json({ error: 'Gallery item not found' });
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

// Projects handler
async function handleProjects(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const projects = await Project.find({}).sort({ order: 1, createdAt: -1 });
    console.log(`[AdminAPI] Fetched ${projects.length} projects, sorted by order`);
    projects.forEach((p: any) => {
      console.log(`  - ${p.title} (order: ${p.order}, id: ${p._id})`);
    });
    return res.status(200).json({ success: true, data: withMedia(projects) });
  }

  if (req.method === 'POST') {
    // Get the highest order value and add 1
    const lastProject = await Project.findOne({}).sort({ order: -1 });
    const newOrder = (lastProject?.order || 0) + 1;
    
    const project = await Project.create({ ...req.body, order: newOrder });
    console.log(`[AdminAPI] Created project: ${project.title} with order: ${newOrder}`);
    return res.status(201).json({ success: true, data: project });
  }

  if (req.method === 'PUT') {
    const { id, ...updates } = req.body;
    const project = await Project.findByIdAndUpdate(id, updates, { new: true });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    console.log(`[AdminAPI] Updated project: ${project.title} with order: ${project.order}`);
    return res.status(200).json({ success: true, data: withMedia(project) });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    const project = await Project.findByIdAndDelete(id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    console.log(`[AdminAPI] Deleted project: ${project.title}`);
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

// Settings handler
async function handleSettings(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const settings = await Settings.findOne({});
    return res.status(200).json({ success: true, data: withMedia(settings) });
  }

  if (req.method === 'PUT') {
    const settings = await Settings.findOneAndUpdate({}, req.body, { 
      new: true, 
      upsert: true 
    });
    return res.status(200).json({ success: true, data: withMedia(settings) });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

// Tools handler
async function handleTools(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const tools = await Tool.find({}).sort({ name: 1 });
    return res.status(200).json({ success: true, data: withMedia(tools) });
  }

  if (req.method === 'POST') {
    const tool = await Tool.create(req.body);
    return res.status(201).json({ success: true, data: tool });
  }

  if (req.method === 'PUT') {
    const { id, ...updates } = req.body;
    const tool = await Tool.findByIdAndUpdate(id, updates, { new: true });
    if (!tool) return res.status(404).json({ error: 'Tool not found' });
    return res.status(200).json({ success: true, data: withMedia(tool) });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    const tool = await Tool.findByIdAndDelete(id);
    if (!tool) return res.status(404).json({ error: 'Tool not found' });
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

// Places handler
async function handlePlaces(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const places = await Place.find({}).sort({ order: 1, createdAt: -1 });
    return res.status(200).json({ success: true, data: withMedia(places) });
  }

  if (req.method === 'POST') {
    const { name } = req.body;
    if (name) {
      const existing = await Place.findOne({ name: new RegExp(`^${name}$`, 'i') });
      if (existing) {
        const updated = await Place.findByIdAndUpdate(existing._id, req.body, { new: true });
        return res.status(200).json({ success: true, data: withMedia(updated) });
      }
    }
    const place = await Place.create(req.body);
    return res.status(201).json({ success: true, data: place });
  }

  if (req.method === 'PUT') {
    const { id, ...updates } = req.body;
    let place = null;
    if (id && /^[0-9a-fA-F]{24}$/.test(id)) {
      place = await Place.findByIdAndUpdate(id, updates, { new: true });
    } else if (updates.name) {
      place = await Place.findOneAndUpdate(
        { name: new RegExp(`^${updates.name}$`, 'i') },
        updates,
        { new: true, upsert: true }
      );
    }
    if (!place) {
      place = await Place.create(req.body);
    }
    return res.status(200).json({ success: true, data: withMedia(place) });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    if (id && /^[0-9a-fA-F]{24}$/.test(String(id))) {
      await Place.findByIdAndDelete(id);
    }
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

const cleanContributors = (value: unknown) => {
  if (!Array.isArray(value)) return [];
  return value
    .map((person: { name?: string; href?: string }) => {
      const name = String(person?.name || '').trim();
      const href = String(person?.href || '').trim();
      if (!name || !/^https?:\/\//i.test(href)) return null;
      return { name, href };
    })
    .filter((person): person is { name: string; href: string } => Boolean(person));
};

const cleanVideoSrc = (value: unknown) => {
  const src = String(value || '').trim();
  if (/^\/api\/media\?id=[0-9a-f]{16}$/.test(src)) return src;
  if (/^\/videos\/[a-zA-Z0-9._-]+\.mp4$/.test(src)) return src;
  if (/^https:\/\/\S+$/.test(src)) return src;
  return '';
};

async function handleFiguring(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const videos = await FigureVideo.find({}).sort({ order: 1, createdAt: -1 });
    return res.status(200).json({ success: true, data: withMedia(videos) });
  }

  if (req.method === 'POST') {
    const title = String(req.body?.title || '').trim();
    const src = cleanVideoSrc(req.body?.src);
    if (!title || !src) {
      return res.status(400).json({ error: 'A title and a video are required' });
    }
    const last = await FigureVideo.findOne({}).sort({ order: -1 });
    const video = await FigureVideo.create({
      title,
      src,
      silent: Boolean(req.body?.silent),
      contributors: cleanContributors(req.body?.contributors),
      order: (last?.order || 0) + 1,
    });
    return res.status(201).json({ success: true, data: video });
  }

  if (req.method === 'PUT') {
    const { id, ...updates } = req.body || {};
    const next: Record<string, unknown> = {};
    if (updates.title !== undefined) next.title = String(updates.title).trim();
    if (updates.src !== undefined) {
      const src = cleanVideoSrc(updates.src);
      if (!src) return res.status(400).json({ error: 'That video link is not allowed' });
      next.src = src;
    }
    if (updates.silent !== undefined) next.silent = Boolean(updates.silent);
    if (updates.contributors !== undefined) next.contributors = cleanContributors(updates.contributors);
    const video = await FigureVideo.findByIdAndUpdate(id, next, { new: true });
    if (!video) return res.status(404).json({ error: 'Video not found' });
    return res.status(200).json({ success: true, data: withMedia(video) });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    const video = await FigureVideo.findByIdAndDelete(id);
    if (!video) return res.status(404).json({ error: 'Video not found' });
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

export default handler;
