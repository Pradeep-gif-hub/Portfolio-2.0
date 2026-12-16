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

        <div className="mb-10 max-w-3xl">
          <p className="text-xs uppercase tracking-[0.18em] text-theme-accent mb-3">
            Instrumentation and Control Engineering
          </p>
          <h1 className="heading-1 mb-4">Five semesters, read in order</h1>
          <p className="text-theme-muted text-base leading-relaxed">
            B.Tech at Dr B R Ambedkar National Institute of Technology Jalandhar, from the first
            monsoon of 2024 through the semester underway now. A course opens in place. A name in
            the margin lists every subject that person taught.
          </p>
          {runningCgpa !== null && (
            <p className="mt-4 text-sm text-theme-text">
              CGPA after four graded semesters{" "}
              <span className="font-semibold text-theme-accent">{formatGpa(runningCgpa)}</span>
              <span className="text-theme-muted"> · Semester 5 is still being taught</span>
            </p>
          )}
        </div>

        <div className="xl:grid xl:grid-cols-[10.5rem_minmax(0,1fr)_15rem] xl:gap-12 xl:items-start">
          <nav aria-label="Semesters" className="mb-8 xl:mb-0 xl:sticky xl:top-24">
            <ol className="flex xl:flex-col gap-0 overflow-x-auto xl:overflow-visible border-l-0 xl:border-l border-theme-border">
              {semesters.map((item, index) => {
                const itemTotals = semesterTotals(item);
                const active = index === semesterIndex;
                return (
                  <li key={item.number} className="shrink-0 xl:-ml-px">
                    <button
                      type="button"
                      onClick={() => {
                        setSemesterIndex(index);
                        setOpenCode(null);
                        setEveryone(false);
                      }}
                      className={`w-full text-left px-4 py-3 border-b xl:border-b-0 xl:border-l-2 transition-colors ${
                        active
                          ? "border-theme-accent bg-theme-accent-soft"
                          : "border-transparent hover:bg-theme-subtle"
                      }`}
                    >
                      <span className={`block text-sm font-medium ${active ? "text-theme-accent" : "text-theme-text"}`}>
                        Semester {item.number}
                      </span>
                      <span className="block text-xs text-theme-muted mt-0.5">
                        {item.session}
                        {itemTotals.sgpa !== null ? ` · ${formatGpa(itemTotals.sgpa)}` : " · now"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          <article>
            <header className="pb-4 mb-1 border-b border-theme-border">
              <h2 className="heading-2">Semester {semester.number}</h2>
              <p className="text-sm text-theme-muted mt-1">
                {semester.session} · {semester.term}
              </p>
              <p className="text-sm text-theme-text mt-3">
                {semester.courses.length} courses · {totals.credits} credits · SGPA{" "}
                {totals.sgpa === null ? "—" : formatGpa(totals.sgpa)} · CGPA{" "}
                <span className="text-theme-accent font-medium">{cgpa === null ? "—" : formatGpa(cgpa)}</span>
              </p>
              {totals.sgpa === null && (
                <p className="text-xs text-theme-muted mt-2">
                  Grades for this semester are not in yet, so it does not move the CGPA.
                </p>
              )}
            </header>

            <ul className="divide-y divide-theme-border">
              {semester.courses.map((course) => {
                const open = openCode === course.code;
                const taughtBySelected = professor !== null && course.professors.includes(professor);
                return (
                  <li key={course.code} className={taughtBySelected ? "bg-theme-accent-soft/60" : ""}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenCode(open ? null : course.code)}
                      className="w-full text-left px-1 py-3.5 hover:bg-theme-subtle/70 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <span className="min-w-0">
                          <span className="font-mono text-xs text-theme-accent">{course.code}</span>
                          <span className="block text-sm font-medium text-theme-text mt-0.5">{course.title}</span>
                          <span className="block text-xs text-theme-muted mt-0.5">
                            {course.professors.join(" · ")}
                            {" · "}
                            {course.kind}
                            {" · "}
                            {course.credits} {course.credits === 1 ? "credit" : "credits"}
                          </span>
                        </span>
                        <span className="text-sm font-medium text-theme-text shrink-0 pt-4">
                          {course.grade ? (
                            <span title={`${GRADE_POINTS[course.grade]} grade points`}>
                              {course.grade}
                            </span>
                          ) : (
                            <span className="text-theme-muted font-normal">—</span>
                          )}
                        </span>
                      </div>
                    </button>
                    {open && (
                      <div className="px-1 pb-5">
                        <ol className="space-y-2.5 border-l border-theme-border pl-4">
                          {course.outline.map((line) => (
                            <li key={line} className="text-sm text-theme-muted leading-relaxed">
                              {line}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <p className="mt-6 text-xs text-theme-muted leading-relaxed max-w-2xl">
              SGPA is the marksheet figure for that semester. CGPA is the credit-weighted
              running total. Topics follow the ICE curriculum published by NIT Jalandhar.
            </p>
          </article>

          <aside className="mt-12 xl:mt-0 xl:sticky xl:top-24">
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
            <ul className="space-y-1">
              {visibleTeachers.map((name) => {
                const active = professor === name;
                const count = coursesByProfessor(name).length;
                return (
                  <li key={name}>
                    <button
                      type="button"
                      onClick={() => setProfessor(active ? null : name)}
                      className={`w-full text-left py-1.5 text-sm transition-colors ${
                        active ? "text-theme-accent" : "text-theme-text hover:text-theme-accent"
                      }`}
                    >
                      {name}
                      <span className="text-theme-muted"> · {count}</span>
                    </button>
                    {active && (
                      <ul className="mb-2 ml-3 border-l border-theme-border pl-3 space-y-1.5">
                        {taught.map(({ semester: sem, course }) => (
                          <li key={`${sem}-${course.code}`}>
                            <button
                              type="button"
                              onClick={() => openCourse(course, sem - 1)}
                              className="text-left text-xs text-theme-muted hover:text-theme-text"
                            >
                              <span className="text-theme-accent">Sem {sem}</span> {course.title}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </SectionWrapper>
    </div>
  );
};
