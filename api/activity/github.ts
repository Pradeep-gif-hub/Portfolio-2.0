import type { VercelRequest, VercelResponse } from '@vercel/node';
import { loadCodingActivity } from '../../lib/codingActivity.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  return loadCodingActivity('github', req, res);
}
