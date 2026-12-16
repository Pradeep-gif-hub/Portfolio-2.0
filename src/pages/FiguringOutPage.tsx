import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Play, X } from "lucide-react";
import { Breadcrumb } from "../components/ui/Breadcrumb";
import { SectionWrapper } from "../components/layout/SectionWrapper";

interface FiguredVideo {
  id: string;
  title: string;
  description: string;
  src: string;
}

const builtInVideo: FiguredVideo = {
  id: "mpu6050",
  title: "Application of Kalman Filter in MPU 6050 Sensor",
  description: "",
  src: "/videos/mpu6050-demo.mp4",
};

export const FiguringOutPage: React.FC = () => {
  const [videos, setVideos] = useState<FiguredVideo[]>([builtInVideo]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selected = selectedIndex === null ? null : videos[selectedIndex];

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch("/api/public-data?type=videos");
        if (!response.ok) return;
        const payload = await response.json();
        const uploaded = Array.isArray(payload.data) ? payload.data : [];
        const extra = uploaded
          .filter((item: { url?: string }) => item.url && item.url !== builtInVideo.src)
          .map((item: { _id: string; title: string; description?: string; url: string }) => ({
            id: item._id,
            title: item.title,
            description: item.description || "",
            src: item.url,
          }));
        setVideos([builtInVideo, ...extra]);
      } catch {
        setVideos([builtInVideo]);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedIndex(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedIndex]);

  return (
    <div className="min-h-screen">
      <SectionWrapper>
        <Breadcrumb items={[{ label: "Home", path: "/" }, { label: "Figuring out", path: "/figuring-out" }]} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h1 className="heading-1 mb-4">Figuring out</h1>
          <p className="text-text-secondary text-lg">
            Short videos of things I am taking apart and making work
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video, index) => (
            <button
              key={video.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className="aspect-video surface-card card-hover card-accent-hover group relative overflow-hidden text-left"
            >
              <video
                src={`${video.src}#t=0.1`}
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-cover"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-theme-surface/90 border border-theme-border text-theme-text">
                  <Play size={18} className="ml-0.5" />
                </span>
              </span>
              <span
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4"
                style={{ background: "linear-gradient(to top, rgba(0, 0, 0, 0.72), transparent)" }}
              >
                <span>
                  <span className="block text-white font-medium text-sm">{video.title}</span>
                  {video.description && <span className="block text-neutral-300 text-xs">{video.description}</span>}
                </span>
              </span>
            </button>
          ))}
        </div>

        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 bg-black/80 z-[80] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              className="max-w-4xl w-full relative"
              onClick={(event) => event.stopPropagation()}
            >
              <video
                key={selected.id}
                src={selected.src}
                controls
                autoPlay
                playsInline
                className="w-full max-h-[85vh] rounded-[12px] bg-black"
              />
              <button
                type="button"
                aria-label="Close video"
                onClick={() => setSelectedIndex(null)}
                className="absolute top-4 right-4 bg-theme-surface border border-theme-border-strong p-2 rounded-lg text-theme-text"
              >
                <X size={20} />
              </button>
              <p className="mt-3 text-sm text-white">{selected.title}</p>
            </motion.div>
          </motion.div>
        )}
      </SectionWrapper>
    </div>
  );
};
