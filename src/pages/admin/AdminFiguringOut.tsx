import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clapperboard, Edit2, Plus, Trash2, X } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ProtectedRoute } from '../../components/admin/ProtectedRoute';
import { Button } from '../../components/ui/Button';

interface Contributor {
  name: string;
  href: string;
}

interface FigureVideo {
  _id?: string;
  title: string;
  src: string;
  silent: boolean;
  contributors: Contributor[];
}

const emptyForm = (): FigureVideo => ({
  title: '',
  src: '',
  silent: false,
  contributors: [],
});

const authHeaders = () => ({
  Authorization: `Bearer ${sessionStorage.getItem('admin_token')}`,
});

export const AdminFiguringOut = () => {
  const [videos, setVideos] = useState<FigureVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<FigureVideo | null>(null);
  const [form, setForm] = useState<FigureVideo>(emptyForm());
  const [uploading, setUploading] = useState(false);
  const [uploadLabel, setUploadLabel] = useState('Choose from computer');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/content?type=figuring', { headers: authHeaders() });
      const result = await response.json();
      const data = result.data || result;
      setVideos(Array.isArray(data) ? data : []);
    } catch {
      setVideos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const postMedia = async (payload: Record<string, unknown>) => {
    const response = await fetch('/api/media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Upload failed');
    return data as { id?: string; url?: string; partBytes?: number };
  };

  const sliceBase64 = (blob: Blob) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const comma = text.indexOf(',');
      resolve(comma >= 0 ? text.slice(comma + 1) : text);
    };
    reader.onerror = () => reject(new Error('Could not read that video'));
    reader.readAsDataURL(blob);
  });

  const uploadVideo = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('video/') && !/\.mp4$/i.test(file.name)) {
      alert('Choose a video file.');
      return;
    }
    if (file.size > 200 * 1024 * 1024) {
      alert('Video must be under 200 MB.');
      return;
    }
    setUploading(true);
    let videoId = '';
    try {
      const started = await postMedia({
        action: 'video-init',
        filename: file.name,
        contentType: file.type || 'video/mp4',
        byteLength: file.size,
      });
      videoId = started.id || '';
      const partBytes = started.partBytes || 1_500_000;
      const parts = Math.ceil(file.size / partBytes);
      for (let index = 0; index < parts; index += 1) {
        setUploadLabel(`Uploading ${index + 1} of ${parts}…`);
        const dataBase64 = await sliceBase64(file.slice(index * partBytes, (index + 1) * partBytes));
        await postMedia({ action: 'video-part', id: videoId, index, dataBase64 });
      }
      const finished = await postMedia({ action: 'video-finish', id: videoId });
      if (!finished.url) throw new Error('Upload failed');
      setForm((prev) => ({ ...prev, src: finished.url || '' }));
      setUploadLabel('Uploaded');
    } catch (error) {
      if (videoId) {
        await postMedia({ action: 'video-abort', id: videoId }).catch(() => undefined);
      }
      alert(error instanceof Error ? error.message : 'Upload failed');
      setUploadLabel('Choose from computer');
    } finally {
      setUploading(false);
    }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch('/api/admin/content?type=figuring', {
        method: editing?._id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(editing?._id ? { id: editing._id, ...form } : form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save that video');
      setShowModal(false);
      setEditing(null);
      setForm(emptyForm());
      await load();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Could not save that video');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this video from Figuring out?')) return;
    const response = await fetch(`/api/admin/content?type=figuring&id=${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!response.ok) {
      alert('Could not delete that video');
      return;
    }
    setVideos((prev) => prev.filter((video) => video._id !== id));
  };

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm());
    setShowModal(true);
  };

  const openEdit = (video: FigureVideo) => {
    setEditing(video);
    setForm({
      title: video.title,
      src: video.src,
      silent: Boolean(video.silent),
      contributors: video.contributors || [],
    });
    setShowModal(true);
  };

  return (
    <ProtectedRoute>
      <AdminLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="heading-2 mb-1">Figuring out</h1>
              <p className="text-theme-muted text-sm">Add videos. They show after the ones already on the page.</p>
            </div>
            <Button onClick={openNew} variant="primary" className="flex items-center gap-2 justify-center">
              <Plus size={18} />
              Add video
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-theme-border border-t-theme-accent mx-auto"></div>
            </div>
          ) : videos.length === 0 ? (
            <div className="surface-card p-12 text-center">
              <Clapperboard size={56} className="mx-auto mb-4 text-theme-muted" />
              <h3 className="heading-3 mb-2">No extra videos yet</h3>
              <p className="text-theme-muted text-sm mb-6">The page already has its built-in clips. Add more from here.</p>
              <Button onClick={openNew} variant="primary">Add video</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video) => (
                <article key={video._id} className="surface-card overflow-hidden">
                  <video src={`${video.src}#t=0.1`} muted playsInline preload="metadata" className="w-full aspect-video object-cover bg-black" />
                  <div className="p-4">
                    <h3 className="text-base font-medium mb-1">{video.title}</h3>
                    {video.silent && <p className="text-xs text-theme-muted mb-2">Muted</p>}
                    <div className="flex justify-end gap-1 pt-2 border-t border-theme-border">
                      <button type="button" onClick={() => openEdit(video)} className="p-2 hover:bg-theme-subtle text-theme-accent rounded-lg">
                        <Edit2 size={16} />
                      </button>
                      <button type="button" onClick={() => video._id && remove(video._id)} className="p-2 hover:bg-theme-subtle text-red-400 rounded-lg">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <AnimatePresence>
            {showModal && (
              <>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 z-40" onClick={() => setShowModal(false)} />
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="fixed inset-0 flex items-center justify-center z-50 p-4">
                  <form onSubmit={save} className="bg-theme-surface border border-theme-border p-6 rounded-[10px] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-card space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="heading-3">{editing ? 'Edit video' : 'Add video'}</h2>
                      <button type="button" onClick={() => setShowModal(false)} className="p-2 hover:bg-theme-subtle rounded-lg text-theme-muted">
                        <X size={20} />
                      </button>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Title</label>
                      <input
                        required
                        value={form.title}
                        onChange={(event) => setForm({ ...form, title: event.target.value })}
                        className="w-full px-4 py-2 bg-theme-subtle border border-theme-border-strong rounded-lg text-theme-text"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium">Video</label>
                        <label className="text-xs text-theme-accent cursor-pointer">
                          {uploading ? uploadLabel : 'Choose from computer'}
                          <input
                            type="file"
                            accept="video/*"
                            className="hidden"
                            disabled={uploading}
                            onChange={(event) => {
                              uploadVideo(event.target.files?.[0]);
                              event.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                      <input
                        required
                        value={form.src}
                        onChange={(event) => setForm({ ...form, src: event.target.value })}
                        placeholder="/videos/name.mp4 or https://…"
                        className="w-full px-4 py-2 bg-theme-subtle border border-theme-border-strong rounded-lg text-theme-text"
                      />
                      <p className="text-xs text-theme-muted mt-1">Choose a video from your computer, up to 200 MB. A link still works too.</p>
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={form.silent}
                        onChange={(event) => setForm({ ...form, silent: event.target.checked })}
                      />
                      Mute this video
                    </label>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Contributors</label>
                        <button
                          type="button"
                          className="text-xs text-theme-accent"
                          onClick={() => setForm({ ...form, contributors: [...form.contributors, { name: '', href: '' }] })}
                        >
                          Add contributor
                        </button>
                      </div>
                      {form.contributors.map((person, index) => (
                        <div key={index} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            value={person.name}
                            placeholder="Name"
                            onChange={(event) => {
                              const contributors = [...form.contributors];
                              contributors[index] = { ...person, name: event.target.value };
                              setForm({ ...form, contributors });
                            }}
                            className="px-4 py-2 bg-theme-subtle border border-theme-border-strong rounded-lg text-theme-text"
                          />
                          <input
                            value={person.href}
                            placeholder="https://linkedin.com/…"
                            onChange={(event) => {
                              const contributors = [...form.contributors];
                              contributors[index] = { ...person, href: event.target.value };
                              setForm({ ...form, contributors });
                            }}
                            className="px-4 py-2 bg-theme-subtle border border-theme-border-strong rounded-lg text-theme-text"
                          />
                        </div>
                      ))}
                    </div>
                    <Button type="submit" variant="primary" disabled={saving || uploading}>
                      {saving ? 'Saving…' : 'Save video'}
                    </Button>
                  </form>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};
