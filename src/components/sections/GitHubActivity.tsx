import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GitBranch } from "lucide-react";
import { createProxyAdapter } from "coding-activity-map";
import { SectionWrapper } from "../layout/SectionWrapper";
import { Card } from "../ui/Card";
import { siteConfig } from "../../data/siteConfig";

const LEETCODE_USERNAME = "pawasthi063";

const adapters = {
  github: createProxyAdapter("github", "/api/activity/github"),
  leetcode: createProxyAdapter("leetcode", "/api/activity/leetcode"),
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const CELL_PITCH_PX = 15;
const ORANGE = ["", "#F6C48A", "#F09A45", "#E07A1F", "#C45C0A"];

interface DayCell {
  date: string;
  github: number;
  leetcode: number;
}

const utcDate = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

const levelFor = (count: number, max: number) => {
  if (count <= 0 || max <= 0) return 0;
  const ratio = count / max;
  if (ratio > 0.75) return 4;
  if (ratio > 0.5) return 3;
  if (ratio > 0.25) return 2;
  return 1;
};

const lastYearDays = () => {
  const today = new Date();
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 364);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const days: string[] = [];
  for (let cursor = new Date(start); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    days.push(isoDate(cursor));
  }
  return days;
};

function buildHeatmap(days: DayCell[]) {
  if (days.length === 0) {
    return { cells: [] as (DayCell | null)[], monthLabels: [] as { weekIndex: number; label: string }[], weekCount: 0 };
  }

  const firstDayOfWeek = utcDate(days[0].date).getUTCDay();
  const weeks: (DayCell | null)[][] = [];
  let currentWeek: (DayCell | null)[] = Array(firstDayOfWeek).fill(null);

  for (const day of days) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(null);
    weeks.push(currentWeek);
  }

  const monthLabels: { weekIndex: number; label: string }[] = [];
  let lastMonth: number | null = null;
  let lastLabelWeek = -10;
  weeks.forEach((week, weekIndex) => {
    const first = week.find((day) => day !== null);
    if (!first) return;
    const month = utcDate(first.date).getUTCMonth();
    if (month !== lastMonth && (weekIndex === 0 || (weekIndex - lastLabelWeek >= 3 && weekIndex <= weeks.length - 3))) {
      monthLabels.push({ weekIndex, label: MONTH_NAMES[month] });
      lastLabelWeek = weekIndex;
    }
    lastMonth = month;
  });

  return { cells: weeks.flat(), monthLabels, weekCount: weeks.length };
}

const cellBackground = (day: DayCell, maxGithub: number, maxLeetcode: number) => {
  const githubLevel = levelFor(day.github, maxGithub);
  const leetcodeLevel = levelFor(day.leetcode, maxLeetcode);
  const github = githubLevel ? `var(--gh-cell-${githubLevel}-bg)` : "";
  const leetcode = leetcodeLevel ? ORANGE[leetcodeLevel] : "";
  if (github && leetcode) return `linear-gradient(135deg, ${github} 50%, ${leetcode} 50%)`;
  return leetcode || github || undefined;
};

export const GitHubActivity: React.FC = () => {
  const username = siteConfig.githubUsername;
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState<DayCell[]>([]);
  const heatmapFrame = useRef<HTMLDivElement>(null);
  const heatmapGrid = useRef<HTMLDivElement>(null);
  const [heatmapFit, setHeatmapFit] = useState({ scale: 1, height: 0 });

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      try {
        const [github, leetcode] = await Promise.all([
          adapters.github.fetchActivity(username, controller.signal),
          adapters.leetcode.fetchActivity(LEETCODE_USERNAME, controller.signal),
        ]);
        const githubByDate = new Map(github.map((item) => [item.date, item.count]));
        const leetcodeByDate = new Map(leetcode.map((item) => [item.date, item.count]));
        setDays(lastYearDays().map((date) => ({
          date,
          github: githubByDate.get(date) ?? 0,
          leetcode: leetcodeByDate.get(date) ?? 0,
        })));
      } catch (error) {
        if ((error as Error).name !== "AbortError") setDays([]);
      } finally {
        setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, [username]);

  const { cells, monthLabels, weekCount } = useMemo(() => buildHeatmap(days), [days]);
  const totals = useMemo(() => days.reduce(
    (sum, day) => ({ github: sum.github + day.github, leetcode: sum.leetcode + day.leetcode }),
    { github: 0, leetcode: 0 },
  ), [days]);
  const maxGithub = Math.max(1, ...days.map((day) => day.github));
  const maxLeetcode = Math.max(1, ...days.map((day) => day.leetcode));

  useEffect(() => {
    const frame = heatmapFrame.current;
    const grid = heatmapGrid.current;
    if (!frame || !grid || cells.length === 0) return;

    const fit = () => {
      const available = frame.clientWidth - 24;
      const needed = grid.scrollWidth;
      const scale = needed > available && available > 0 ? available / needed : 1;
      setHeatmapFit({ scale, height: grid.offsetHeight * scale });
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [cells.length]);

  return (
    <SectionWrapper id="github-activity">
      {loading ? (
        <div className="py-12">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-6 h-6 bg-theme-subtle rounded animate-pulse" />
            <div className="h-8 bg-theme-subtle rounded w-64 animate-pulse" />
          </div>
          <div className="h-4 bg-theme-subtle rounded w-48 mb-8 animate-pulse" />
          <div className="surface-card p-6">
            <div className="h-32 bg-theme-subtle rounded animate-pulse" />
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.25 }}
          className="mb-12"
        >
          <div className="flex items-start gap-3 mb-3">
            <GitBranch className="text-theme-accent shrink-0" size={24} />
            <h2 className="heading-2 min-w-0">Recent activity</h2>
          </div>
          <p className="text-theme-muted text-base">
            GitHub contributions and LeetCode submissions, on the same days
          </p>

          <Card className="mt-8 p-4 sm:p-6 overflow-hidden">
            <div
              ref={heatmapFrame}
              className={`bg-theme-subtle border border-theme-border-strong/65 p-3 sm:p-4 rounded-lg ${heatmapFit.scale < 1 ? "overflow-hidden" : "overflow-x-auto"}`}
              style={heatmapFit.scale < 1 ? { height: heatmapFit.height } : undefined}
            >
              {cells.length > 0 && (
                <div
                  ref={heatmapGrid}
                  className="gh-heatmap-grid"
                  role="img"
                  aria-label="GitHub and LeetCode activity heatmap"
                  style={heatmapFit.scale < 1 ? { transform: `scale(${heatmapFit.scale})`, transformOrigin: "top left", width: "max-content" } : undefined}
                >
                  <div className="gh-weekdays" aria-hidden="true">
                    <span />
                    <span>Mon</span>
                    <span />
                    <span>Wed</span>
                    <span />
                    <span>Fri</span>
                    <span />
                  </div>
                  <div>
                    <div className="gh-months-row" style={{ width: `${Math.max(0, weekCount * CELL_PITCH_PX - 3)}px` }} aria-hidden="true">
                      {monthLabels.map((month) => (
                        <span key={`${month.label}-${month.weekIndex}`} className="gh-month-label" style={{ left: `${month.weekIndex * CELL_PITCH_PX}px` }}>
                          {month.label}
                        </span>
                      ))}
                    </div>
                    <div className="gh-weeks-grid">
                      {cells.map((day, index) => day ? (
                        <div
                          key={day.date}
                          className="gh-cell gh-cell-interactive gh-level-0"
                          style={{ background: cellBackground(day, maxGithub, maxLeetcode) }}
                          title={`${day.date}: ${day.github} contribution${day.github === 1 ? "" : "s"}, ${day.leetcode} submission${day.leetcode === 1 ? "" : "s"}`}
                          aria-label={`${day.date}: ${day.github} GitHub contributions, ${day.leetcode} LeetCode submissions`}
                        />
                      ) : (
                        <div key={`spacer-${index}`} className="gh-cell-spacer" aria-hidden="true" />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-theme-muted">
                <span><span className="font-semibold text-theme-text">{totals.github.toLocaleString()}</span> contributions</span>
                <span><span className="font-semibold text-[#E07A1F]">{totals.leetcode.toLocaleString()}</span> submissions</span>
              </div>
              <div className="flex items-center gap-3 text-theme-muted">
                <span className="inline-flex items-center gap-1.5">
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                    <path fill="#3FA876" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
                  </svg>
                  GitHub
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
                    <path fill="#FFA116" d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831a6.065 6.065 0 0 0-1.315-.764 6.026 6.026 0 0 0-1.496-.18zm-2.866 12.815a1.384 1.384 0 0 0-1.38 1.382 1.384 1.384 0 0 0 1.38 1.382H20.79a1.384 1.384 0 0 0 1.382-1.382 1.384 1.384 0 0 0-1.382-1.382z" />
                  </svg>
                  LeetCode
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="gh-cell" style={{ background: "linear-gradient(135deg, var(--gh-cell-3-bg) 50%, #E07A1F 50%)" }} aria-hidden="true" />
                  Both
                </span>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </SectionWrapper>
  );
};
