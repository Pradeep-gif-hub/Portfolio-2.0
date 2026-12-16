import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../ui/Button";
import { SectionWrapper } from "../layout/SectionWrapper";
import nitjMark from "../../assets/marks/nitj.png";
import ioclMark from "../../assets/marks/iocl.png";
import medtechMark from "../../assets/marks/medtech.png";
import cretogeeMark from "../../assets/marks/cretogee.png";
import instruplexityMark from "../../assets/marks/instruplexity.png";
import foremarkeMark from "../../assets/marks/foremarke.png";

type Mark = "github" | "linkedin";

const NAME_LINKS: { label: string; href: string; logo?: string; mark?: Mark }[] = [
  { label: "Foremarke Hall, Derbyshire, England", href: "/innings?open=England", logo: foremarkeMark },
  { label: "IOCL Mathura Refinery", href: "/experience/696b29a7cd9fedbb1a50c851", logo: ioclMark },
  { label: "NIT Jalandhar", href: "/journey", logo: nitjMark },
  { label: "Instruplexity", href: "https://instrumentation.awasthi.tech/", logo: instruplexityMark },
  { label: "Cretogee", href: "https://cretogee.vercel.app/", logo: cretogeeMark },
  { label: "MedTech", href: "https://medtech.awasthi.tech/", logo: medtechMark },
  { label: "GitHub", href: "https://github.com/Pradeep-gif-hub", mark: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/pradeep-kumar-awasthi-9313a2280/", mark: "linkedin" },
];

const pillClass =
  "inline-flex items-center align-middle mx-0.5 rounded-md border border-theme-border bg-theme-subtle p-0.5 no-underline hover:border-theme-accent transition-colors";

const MarkIcon = ({ mark, logo }: { mark?: Mark; logo?: string }) => {
  if (mark === "github") {
    return (
      <svg viewBox="0 0 16 16" className="h-4 w-4 text-theme-text" aria-hidden="true">
        <path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
      </svg>
    );
  }
  if (mark === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <path fill="#0A66C2" d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.73V1.73C24 .77 23.2 0 22.23 0z" />
      </svg>
    );
  }
  if (!logo) return null;
  return <img src={logo} alt="" className="h-5 w-auto max-w-16 shrink-0 rounded-[3px] object-contain" />;
};

const TextLink = ({
  href,
  children,
  logo,
  mark,
}: {
  href: string;
  children: React.ReactNode;
  logo?: string;
  mark?: Mark;
}) => {
  const label = typeof children === "string" ? children : "Open link";
  if (href.startsWith("/")) {
    return <Link to={href} aria-label={label} className={pillClass}><MarkIcon mark={mark} logo={logo} /></Link>;
  }
  return (
    <a href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className={pillClass}>
      <MarkIcon mark={mark} logo={logo} />
    </a>
  );
};

const linkKnownNames = (source: string, keyBase: number) => {
  const nodes: React.ReactNode[] = [];
  let rest = source;
  let key = keyBase;
  while (rest.length > 0) {
    let earliest = -1;
    let found: (typeof NAME_LINKS)[number] | null = null;
    const lower = rest.toLowerCase();
    for (const item of NAME_LINKS) {
      const at = lower.indexOf(item.label.toLowerCase());
      if (at !== -1 && (earliest === -1 || at < earliest)) {
        earliest = at;
        found = item;
      }
    }
    if (!found || earliest < 0) {
      if (rest) nodes.push(rest);
      break;
    }
    if (earliest > 0) nodes.push(rest.slice(0, earliest));
    nodes.push(
      <TextLink key={key} href={found.href} logo={found.logo} mark={found.mark}>
        {rest.slice(earliest, earliest + found.label.length)}
      </TextLink>,
    );
    key += 1;
    rest = rest.slice(earliest + found.label.length);
  }
  return nodes;
};

const renderRichText = (value: string) => {
  const text = value.replace(/[ \t]{2,}/g, " ").replace(/,(\S)/g, ", $1").trim();
  const nodes: React.ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let key = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(text.slice(last, index));
    if (match[1] && match[2]) {
      const known = NAME_LINKS.find((item) => item.label.toLowerCase() === match[1].toLowerCase());
      nodes.push(
        <TextLink key={key} href={match[2]} logo={known?.logo} mark={known?.mark}>
          {match[1]}
        </TextLink>,
      );
      key += 1;
    } else if (match[3]) {
      nodes.push(...linkKnownNames(match[3], key));
      key += 8;
    }
    last = index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
};

interface Settings {
  fullName: string;
  tagline: string;
  bio: string;
  profileImage: string;
  resumeUrl?: string;
}

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: "easeOut" },
  },
};

export const Hero: React.FC = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<Settings>({
    fullName: '',
    tagline: '',
    bio: '',
    profileImage: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/public-data?type=settings');
      if (!response.ok) {
        return;
      }
      const result = await response.json();
      const data = result.data || result;
      // API returns data wrapped in { success: true, data: {...} }
      setSettings({
        fullName: data.fullName || 'Your Name',
        tagline: data.tagline || 'Full Stack Developer',
        bio: data.bio || 'Add your bio here',
        profileImage: data.profileImage || '',
        resumeUrl: data.resumeUrl,
      });
    } catch (error) {
      // Failed to fetch settings
    } finally {
      setLoading(false);
    }
  };

  return (
    <SectionWrapper id="hero" className="!py-6 md:!py-8 relative">
      {loading ? (
        <div className="w-full py-12">
          <div className="flex flex-col lg:flex-row items-center gap-12 animate-pulse">
            <div className="w-56 h-56 lg:w-72 lg:h-72 bg-theme-subtle border border-theme-border rounded-2xl flex-shrink-0"></div>
            <div className="flex-1 space-y-5 w-full">
              <div className="h-5 bg-theme-subtle rounded w-40"></div>
              <div className="h-12 bg-theme-subtle rounded w-3/4"></div>
              <div className="h-6 bg-theme-subtle rounded w-1/2"></div>
              <div className="flex gap-4 pt-2">
                <div className="h-11 bg-theme-subtle rounded-lg w-36"></div>
                <div className="h-11 bg-theme-subtle rounded-lg w-36"></div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="w-full relative z-10"
        >
          <div className="max-w-2xl">
            <motion.div variants={item} className="mb-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-theme-border-strong bg-theme-subtle">
                <img
                  src={settings.profileImage || '/profile.jpg'}
                  alt={settings.fullName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.classList.add('bg-theme-accent-soft', 'flex', 'items-center', 'justify-center');
                    const fallback = document.createElement('div');
                    fallback.className = 'text-5xl font-semibold text-theme-accent';
                    fallback.textContent = 'AS';
                    e.currentTarget.parentElement!.appendChild(fallback);
                  }}
                />
              </div>
            </motion.div>

            <div>
              <motion.div variants={item}>
                <p className="text-theme-accent text-sm font-medium mb-1">
                  Welcome to my digital space
                </p>
              </motion.div>

              <motion.h1
                variants={item}
                className="heading-1 mb-2 leading-tight"
              >
                {settings.fullName}
                <span
                  className="text-theme-accent"
                  onClick={() => navigate('/admin-login')}
                  style={{ cursor: 'default', pointerEvents: 'auto' }}
                >
                  .
                </span>
              </motion.h1>

              {settings.tagline && (
                <motion.p variants={item} className="text-sm sm:text-[15px] text-theme-text mb-4 leading-7 max-w-2xl">
                  {renderRichText(settings.tagline)}
                </motion.p>
              )}

              <motion.div
                variants={item}
                className="flex flex-wrap gap-2 items-center"
              >
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  View My Work
                  <ArrowRight size={17} className="ml-2 inline" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Get In Touch
                </Button>
                {settings.resumeUrl && (
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto"
                    onClick={() => window.open(settings.resumeUrl, '_blank')}
                  >
                    Download Resume
                  </Button>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </SectionWrapper>
  );
};
