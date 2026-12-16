import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { Breadcrumb } from "../components/ui/Breadcrumb";
import { SectionWrapper } from "../components/layout/SectionWrapper";

interface Contributor {
  name: string;
  href: string;
}

interface FiguredVideo {
  id: string;
  title: string;
  src?: string;
  contributors: Contributor[];
  silent?: boolean;
}

const videos: FiguredVideo[] = [
  {
    id: "mpu6050",
    title: "Application of Kalman Filter in mpu 6050",
    src: "/videos/mpu6050-demo.mp4",
    contributors: [
      { name: "Aman Gautam", href: "https://www.linkedin.com/in/aman-gautam15/" },
      { name: "Pallika Mehta", href: "https://www.linkedin.com/in/pallika-mehta-2895a2358/" },
    ],
  },
  {
    id: "home-automation-mqtt",
    title: "Home Automation using MQTT Protocol with help of Relay and C3 Mini",
    src: "/videos/home-automation-mqtt.mp4",
    silent: true,
    contributors: [
      { name: "Aman Gautam", href: "https://www.linkedin.com/in/aman-gautam15/" },
      { name: "Pallika Mehta", href: "https://www.linkedin.com/in/pallika-mehta-2895a2358/" },
    ],
  },
  {
    id: "colorimetry",
    title: "Absorption of Solution using Colorometery",
    src: "/videos/colorimetry.mp4",
    contributors: [
      { name: "Pallika", href: "https://www.linkedin.com/in/pallika-mehta-2895a2358/" },
      { name: "Prabhnoor", href: "https://www.linkedin.com/in/prabhnoor-kaur-0bb9b3327/" },
      { name: "Natasha", href: "https://www.linkedin.com/in/natasha-a06653370/" },
      { name: "Sravanthi", href: "https://www.linkedin.com/in/sravanthi-perugula-67554431b/" },
    ],
  },
  {
    id: "conveyor-belt",
    title: "Conveyer Belt, still Proximity to be Added",
    src: "/videos/conveyor-belt.mp4",
    contributors: [],
  },
  {
    id: "diff-frequency-waves",
    title: "Diff Frequency Waves Generater",
    src: "/videos/diff-frequency-waves.mp4",
    silent: true,
    contributors: [],
  },
  {
    id: "smart-dustbin",
    title: "Smart Dustbin Detection Using R-pi5 and Rpi Cam",
    src: "/videos/smart-dustbin.mp4",
    contributors: [],
  },
  {
    id: "smart-gate-rfid",
    title: "Smart Gate Permission RFID Based Detection System",
    src: "/videos/smart-gate-rfid.mp4",
    contributors: [],
  },
  {
    id: "radar-ultrasonic",
    title: "Radar System Using Ultra Sonic Sensor",
    src: "/videos/radar-ultrasonic.mp4",
    contributors: [],
  },
  {
    id: "merry-christmas-leds",
    title: "Merry Christmas Celebration with LEDs",
    src: "/videos/merry-christmas-leds.mp4",
    contributors: [],
  },
  {
    id: "joystick-servo",
    title: "Joystick based Servo Control",
    src: "/videos/joystick-servo.mp4",
    contributors: [],
  },
  {
    id: "raptor",
    title: "RAPTOR and RAPTOR R7",
    src: "/videos/raptor.mp4",
    contributors: [],
  },
  {
    id: "smart-light-ldr",
    title: "Smart Light System usign LDR",
    src: "/videos/smart-light-ldr.mp4",
    contributors: [],
  },
];

const ContributorLinks = ({ people }: { people: Contributor[] }) => people.length === 0 ? null : (
  <p className="text-sm text-theme-muted">
    Contributors{" "}
    {people.map((person, index) => (
      <React.Fragment key={person.href}>
        {index > 0 && (index === people.length - 1 ? " and " : ", ")}
        <a
          href={person.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-theme-accent underline decoration-theme-accent/40 underline-offset-2 hover:decoration-theme-accent"
        >
          {person.name}
        </a>
      </React.Fragment>
    ))}
  </p>
);

export const FiguringOutPage: React.FC = () => {
  const [added, setAdded] = useState<FiguredVideo[]>([]);
  const catalog = [...videos, ...added];
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selected = selectedIndex === null ? null : catalog[selectedIndex];

  useEffect(() => {
    fetch("/api/figuring-out")
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data?.videos)) setAdded(data.videos);
      })
      .catch(() => setAdded([]));
  }, []);
  const playing = selected?.src ? selected : null;
  const canStep = catalog.filter((video) => video.src).length > 1;

  const step = (direction: -1 | 1) => {
    setSelectedIndex((current) => {
      if (current === null || catalog.length < 2) return current;
      for (let hop = 1; hop <= catalog.length; hop += 1) {
        const next = (current + direction * hop + catalog.length) % catalog.length;
        if (catalog[next]?.src) return next;
      }
      return current;
    });
  };

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedIndex(null);
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        step(event.key === "ArrowLeft" ? -1 : 1);
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [selectedIndex, catalog.length]);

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
          {catalog.map((video, index) => (
            <article key={video.id}>
              {video.src ? (
                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className="aspect-video surface-card card-hover card-accent-hover group relative overflow-hidden text-left w-full"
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
                </button>
              ) : null}
              {video.src ? (
                <>
                  <h2 className="mt-3 text-base font-medium text-theme-text leading-snug">{video.title}</h2>
                  <ContributorLinks people={video.contributors} />
                </>
              ) : (
                <div className="surface-card p-5 h-full">
                  <h2 className="text-base font-medium text-theme-text leading-snug">{video.title}</h2>
                  <div className="mt-2">
                    <ContributorLinks people={video.contributors} />
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>

        {playing && (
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
                key={playing.id}
                src={playing.src}
                controls
                autoPlay
                muted={playing.silent}
                playsInline
                className="w-full max-h-[85vh] rounded-[12px] bg-black"
              />
              <button
                type="button"
                aria-label="Close video"
                onClick={() => setSelectedIndex(null)}
                className="absolute top-4 right-4 bg-theme-surface border border-theme-border-strong p-2 rounded-lg hover:border-theme-accent/70 transition-colors text-theme-text"
              >
                <X size={20} />
              </button>
              {canStep && (
                <>
                  <button
                    type="button"
                    aria-label="Previous video"
                    onClick={() => step(-1)}
                    className="absolute left-2 md:-left-14 top-1/2 -translate-y-1/2 bg-theme-surface border border-theme-border-strong p-2 rounded-lg hover:border-theme-accent/70 transition-colors text-theme-text"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next video"
                    onClick={() => step(1)}
                    className="absolute right-2 md:-right-14 top-1/2 -translate-y-1/2 bg-theme-surface border border-theme-border-strong p-2 rounded-lg hover:border-theme-accent/70 transition-colors text-theme-text"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}
              <p className="mt-3 text-sm text-white">{playing.title}</p>
              <div className="mt-1">
                <ContributorLinks people={playing.contributors} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </SectionWrapper>
    </div>
  );
};
