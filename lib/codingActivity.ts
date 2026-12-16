import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { Platform } from 'coding-activity-map';

type Activity = { date: string; count: number };

const isoDay = (timestampSeconds: number) => new Date(timestampSeconds * 1000).toISOString().slice(0, 10);

async function githubActivity(handle: string): Promise<Activity[]> {
  const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(handle)}?y=last`);
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  const payload = await response.json() as { contributions?: Activity[] };
  return (payload.contributions ?? [])
    .filter((day) => day.date && day.count > 0)
    .map((day) => ({ date: day.date, count: day.count }));
}

async function leetcodeActivity(handle: string): Promise<Activity[]> {
  const response = await fetch('https://leetcode.com/graphql/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: `https://leetcode.com/u/${encodeURIComponent(handle)}/`,
      'User-Agent': 'Mozilla/5.0',
    },
    body: JSON.stringify({
      query: `query calendar($username: String!) {
        matchedUser(username: $username) {
          submissionCalendar
        }
      }`,
      variables: { username: handle },
    }),
  });
  if (!response.ok) throw new Error(`LeetCode returned ${response.status}`);
  const payload = await response.json() as {
    errors?: Array<{ message?: string }>;
    data?: { matchedUser?: { submissionCalendar?: string } };
  };
  if (payload.errors?.length) throw new Error(payload.errors[0].message ?? 'LeetCode rejected the username');
  const calendar = JSON.parse(payload.data?.matchedUser?.submissionCalendar || '{}') as Record<string, number>;
  return Object.entries(calendar).map(([timestamp, count]) => ({
    date: isoDay(Number(timestamp)),
    count,
  }));
}

export async function loadCodingActivity(platform: Extract<Platform, 'github' | 'leetcode'>, req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const handle = typeof req.query.handle === 'string' ? req.query.handle.trim() : '';
  if (!handle) return res.status(400).json({ error: 'Missing handle' });

  try {
    const activity = platform === 'github' ? await githubActivity(handle) : await leetcodeActivity(handle);
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json(activity);
  } catch (error) {
    return res.status(502).json({ error: error instanceof Error ? error.message : 'Unable to load activity' });
  }
}
