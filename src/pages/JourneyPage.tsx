import React, { useEffect, useMemo, useState } from "react";
import { Breadcrumb } from "../components/ui/Breadcrumb";
import { SectionWrapper } from "../components/layout/SectionWrapper";
import {
  GRADE_POINTS,
  coursesByProfessor,
  cumulativeThrough,
  formatGpa,
  semesterTotals,
  semesters,
  type Course,
} from "../data/btech";

const professorNames = Array.from(
  new Set(semesters.flatMap((semester) => semester.courses.flatMap((course) => course.professors))),
).sort((a, b) => a.replace(/^Dr\.\s*/, "").localeCompare(b.replace(/^Dr\.\s*/, "")));

export const JourneyPage: React.FC = () => {
  const [semesterIndex, setSemesterIndex] = useState(0);
  const [openCode, setOpenCode] = useState<string | null>(null);
  const [professor, setProfessor] = useState<string | null>(null);
  const [everyone, setEveryone] = useState(false);

  const semester = semesters[semesterIndex];
  const totals = semesterTotals(semester);
  const cgpa = cumulativeThrough(semesterIndex);
  const runningCgpa = cumulativeThrough(semesters.length - 1);

  const teachersHere = useMemo(() => {
    const names = Array.from(new Set(semester.courses.flatMap((course) => course.professors)));
    return professorNames.filter((name) => names.includes(name));
  }, [semester]);

  const visibleTeachers = everyone ? professorNames : teachersHere;
  const taught = professor ? coursesByProfessor(professor) : [];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenCode(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openCourse = (course: Course, index = semesterIndex) => {
    if (index !== semesterIndex) {
      setSemesterIndex(index);
      setEveryone(false);
    }
    setOpenCode(course.code);
  };

  return (
    <div className="min-h-screen">
      <SectionWrapper>
        <Breadcrumb items={[{ label: "Home", path: "/" }, { label: "Journey", path: "/journey" }]} />

        <div className="mb-6">
          <p className="text-xs uppercase tracking-[0.18em] text-theme-accent mb-3">
            Instrumentation and Control Engineering
          </p>
          <h1 className="heading-1 mb-2">Five semesters, read in order</h1>
          {runningCgpa !== null && (
            <p className="text-sm text-theme-muted">
              CGPA {formatGpa(runningCgpa)} after four semesters · Semester 5 is still being taught
            </p>
          )}
        </div>

        <nav aria-label="Semesters" className="flex items-center gap-1 sm:gap-6 overflow-x-auto border-b border-theme-border mb-6">
          {semesters.map((item, index) => {
            const itemTotals = semesterTotals(item);
            const active = index === semesterIndex;
            return (
              <button
                key={item.number}
                type="button"
                onClick={() => {
                  setSemesterIndex(index);
                  setOpenCode(null);
                  setEveryone(false);
                }}
                className={`shrink-0 px-2 py-3 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors ${
                  active
                    ? "border-theme-accent text-theme-accent"
                    : "border-transparent text-theme-muted hover:text-theme-text"
                }`}
              >
                Semester {item.number}
                <span className="ml-2 text-xs font-normal">
                  {itemTotals.sgpa !== null ? formatGpa(itemTotals.sgpa) : "now"}
                </span>
              </button>
            );
          })}
        </nav>

        <article className="rounded-[12px] border border-theme-border bg-theme-surface">
          <header className="px-4 sm:px-5 py-4 border-b border-theme-border">
            <h2 className="heading-3">Semester {semester.number}</h2>
            <p className="text-sm text-theme-muted mt-1">
              {semester.session} · {semester.term} · {semester.courses.length} courses · {totals.credits} credits · SGPA{" "}
              {totals.sgpa === null ? "—" : formatGpa(totals.sgpa)} · CGPA{" "}
              <span className="text-theme-accent">{cgpa === null ? "—" : formatGpa(cgpa)}</span>
            </p>
          </header>

          <ul>
            {semester.courses.map((course) => {
              const open = openCode === course.code;
              const taughtBySelected = professor !== null && course.professors.includes(professor);
              return (
                <li key={course.code} className={`border-b border-theme-border last:border-b-0 ${taughtBySelected ? "bg-theme-accent-soft" : ""}`}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenCode(open ? null : course.code)}
                    className="w-full text-left px-4 sm:px-5 py-3.5 hover:bg-theme-subtle transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-xs text-theme-accent w-[5.6rem] shrink-0">{course.code}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-theme-text">{course.title}</span>
                        <span className="block text-xs text-theme-muted mt-0.5 truncate">
                          {course.professors.join(" · ")} · {course.kind} · {course.credits} {course.credits === 1 ? "credit" : "credits"}
                        </span>
                      </span>
                      <span
                        className="w-6 text-right text-sm font-semibold text-theme-text shrink-0"
                        title={course.grade ? `${GRADE_POINTS[course.grade]} grade points` : "Grade not in yet"}
                      >
                        {course.grade ?? "—"}
                      </span>
                    </span>
                  </button>
                  {open && (
                    <ol className="px-4 sm:px-5 pb-4 sm:pl-[7.6rem] space-y-2">
                      {course.outline.map((line) => (
                        <li key={line} className="text-sm text-theme-muted leading-relaxed border-l border-theme-border pl-3">
                          {line}
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              );
            })}
          </ul>
        </article>

        <section className="mt-8">
          <div className="flex items-baseline justify-between gap-3 mb-3">
            <h2 className="text-sm font-medium text-theme-text">Teachers</h2>
            <button
              type="button"
              onClick={() => setEveryone((value) => !value)}
              className="text-xs text-theme-accent hover:underline"
            >
              {everyone ? "This semester" : "Everyone"}
            </button>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {visibleTeachers.map((name) => {
              const active = professor === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setProfessor(active ? null : name)}
                  className={`text-sm transition-colors ${
                    active ? "text-theme-accent" : "text-theme-text hover:text-theme-accent"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
          {professor && (
            <ul className="mt-3 space-y-1.5">
              {taught.map(({ semester: sem, course }) => (
                <li key={`${sem}-${course.code}`}>
                  <button
                    type="button"
                    onClick={() => openCourse(course, sem - 1)}
                    className="text-left text-sm text-theme-muted hover:text-theme-text"
                  >
                    <span className="text-theme-accent">Semester {sem}</span> · {course.title}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-xs text-theme-muted leading-relaxed max-w-2xl">
            SGPA is the marksheet figure for that semester. CGPA is the credit-weighted running total.
          </p>
        </section>
      </SectionWrapper>
    </div>
  );
};
