import type { VercelRequest, VercelResponse } from '@vercel/node';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { verifyAuth } from '../../lib/auth.js';

const r2 = () => {
  const accountId = process.env.R2_ACCOUNT_ID || '';
  const accessKeyId = process.env.R2_ACCESS_KEY_ID || '';
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || '';
  const bucket = process.env.R2_BUCKET || '';
  const publicUrl = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '');
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) {
    throw new Error('Add the R2 keys in Vercel before uploading a video.');
  }
  return {
    bucket,
    publicUrl,
    client: new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    }),
  };
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!verifyAuth(req)) return res.status(401).json({ error: 'Unauthorized' });

  const body = (req.body || {}) as { filename?: string; contentType?: string };
  const contentType = body.contentType || '';
  if (!contentType.startsWith('video/')) {
    return res.status(400).json({ error: 'Choose a video file' });
  }

  const safeName = (body.filename || 'video.mp4').replace(/[^a-zA-Z0-9._-]/g, '-');
  const key = `figuring-out/${Date.now()}-${safeName}`;

  try {
    const { client, bucket, publicUrl } = r2();
    const uploadUrl = await getSignedUrl(
      client,
      new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }),
      { expiresIn: 60 * 10 },
    );
    return res.status(200).json({ uploadUrl, url: `${publicUrl}/${key}` });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not prepare the upload';
    return res.status(500).json({ error: message });
  }
}
