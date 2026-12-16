import React, { useEffect, useState } from 'react';
import { Film, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ProtectedRoute } from '../../components/admin/ProtectedRoute';
import { Button } from '../../components/ui/Button';

interface VideoItem {
  _id?: string;
  title: string;
  url: string;
  description?: string;
}

const authHeaders = () => ({
  Authorization: `Bearer ${sessionStorage.getItem('admin_token')}`,
});

export const AdminVideos = () => {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const response = await fetch('/api/admin/content?type=videos', { headers: authHeaders() });
    const data = await response.json();
    setVideos(Array.isArray(data.data) ? data.data : []);
  };

  useEffect(() => {
    load().catch(() => setVideos([]));
  }, []);

  const upload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) {
      alert('Choose a video from your computer.');
      return;
    }
    setSaving(true);
    try {
      const signed = await fetch('/api/admin/video-sign', {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, contentType: file.type || 'video/mp4' }),
      });
      const ticket = await signed.json();
      if (!signed.ok) throw new Error(ticket.error || 'Could not start the upload');

      const put = await fetch(ticket.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'video/mp4' },
        body: file,
      });
      if (!put.ok) throw new Error('Cloudflare rejected the upload. Check the bucket CORS settings.');

      const saved = await fetch('/api/admin/content?type=videos', {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, url: ticket.url }),
      });
      const data = await saved.json();
      if (!saved.ok) throw new Error(data.error || 'Could not save the video');

      setTitle('');
      setDescription('');
      setFile(null);
      await load();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this video?')) return;
    await fetch(`/api/admin/content?type=videos&id=${id}`, { method: 'DELETE', headers: authHeaders() });
    await load();
  };

  return (
    <ProtectedRoute>
      <AdminLayout>
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h1 className="heading-2 mb-1">Figuring out</h1>
          <p className="text-sm text-theme-muted mb-6">Upload a video from your computer. It is stored on Cloudflare R2.</p>

          <form onSubmit={upload} className="surface-card p-5 space-y-4 mb-8">
            <div>
              <label className="block text-sm font-medium mb-2">Title *</label>
              <input
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full px-4 py-2 bg-theme-subtle border border-theme-border-strong rounded-lg text-theme-text"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Note</label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={2}
                className="w-full px-4 py-2 bg-theme-subtle border border-theme-border-strong rounded-lg text-theme-text"
              />
            </div>
            <div>
              <label className="text-sm text-theme-accent inline-flex items-center gap-2 cursor-pointer">
                <Film size={16} />
                {file ? file.name : 'Choose a video'}
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(event) => setFile(event.target.files?.[0] || null)}
                />
              </label>
            </div>
            <Button type="submit" variant="primary" disabled={saving}>
              <Plus size={16} className="mr-2" />
              {saving ? 'Uploading…' : 'Upload'}
            </Button>
          </form>

          <div className="space-y-3">
            {videos.map((video) => (
              <div key={video._id} className="surface-card p-4 flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium">{video.title}</p>
                  {video.description && <p className="text-sm text-theme-muted mt-1">{video.description}</p>}
                </div>
                <button type="button" onClick={() => video._id && remove(video._id)} className="p-2 text-rose-500">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};
