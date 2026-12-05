"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  Boxes,
  Check,
  Circle,
  Download,
  FolderArchive,
  PackageOpen,
  Play,
  PlayCircle,
  Printer,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { usePrinter } from "@/components/PrinterProvider";
import { NewProjectButton } from "@/components/ProjectDialogs";
import { InstallPWAButton } from "@/components/PWA";
import { NoVerifiedBadge, VerifiedBadge } from "@/components/StatusBadge";
import { LocalBackupReminder } from "@/components/LocalBackupReminder";
import { LESSONS } from "@/data/lessons";
import { PRE_ARRIVAL_ITEMS } from "@/data/preArrival";
import { PRINTERS } from "@/data/printers";
import { getLibraryStats, listProjects, type LibraryStats, type Project } from "@/lib/db";
import { formatDate } from "@/lib/format";

export default function HomePage() {
  const {
    hydrated,
    printer,
    printerId,
    hasVerifiedPrinter,
    hasExpectedPrinter,
    expectedPrinterId,
    state,
    nextRecommendedLesson,
    completedCount,
    toggleMilestone,
  } = usePrinter();

  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<LibraryStats | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([listProjects(), getLibraryStats()])
      .then(([projects, libraryStats]) => {
        if (!active) return;
        setRecentProjects(projects.slice(0, 3));
        setStats(libraryStats);
      })
      .catch(() => {
        if (active) setStats(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const availableLessons = LESSONS.filter((l) => !l.requiresVerifiedPrinter || hasVerifiedPrinter).length;
  const preArrivalDone = PRE_ARRIVAL_ITEMS.filter((item) => state.preArrivalChecklist[item.id]).length;

  const milestones = [
    {
      id: "identify",
      title: "Confirm your printer in person",
      desc: hasExpectedPrinter
        ? "Saved as EXPECTED only — check the real label when it arrives to unlock machine steps."
        : "Check its label so every picture and menu matches — or mark not arrived yet.",
      done: hasVerifiedPrinter,
      auto: true,
      href: "/printer",
      action: hasVerifiedPrinter ? "View printer" : hasExpectedPrinter ? "Pre-arrival checklist" : "Identify now",
    },
    {
      id: "setup",
      title: "Set up the machine & load PLA",
      desc: "Lessons 2–5: unpack, connect, load plastic and prepare the bed.",
      done: Boolean(state.firstPrintMilestones.setup),
      href: "/learn/setting-up-the-printer",
      action: "Open Lesson 2",
    },
    {
      id: "software",
      title: "Check your original SD card first",
      desc: "A genuine sample print needs no slicer. If missing, check Cura gates before slicing.",
      done: Boolean(state.firstPrintMilestones.software),
      href: "/first-print",
      action: "Open First Print",
    },
    {
      id: "design",
      title: "Pick or design one simple object",
      desc: "A phone stand, cable organiser or our decorative two-part pot (learning only).",
      done: Boolean(state.firstPrintMilestones.design),
      href: "/first-project",
      action: "My First Project",
    },
    {
      id: "print",
      title: "Slice, print & remove your first object",
      desc: "Lessons 9–11 walk beside you from first layer to finished part.",
      done: Boolean(state.firstPrintMilestones.print),
      href: "/learn/preparing-a-print",
      action: "Open Lesson 9",
    },
  ];

  const doneMilestones = milestones.filter((m) => m.done).length;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-surface p-6 sm:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-accent/10 blur-3xl"
        />
        <div className="relative grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-7 items-center">
          <div>
            <span className="badge bg-accent-soft text-accent border-accent/40">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Built for absolute beginners · £0 · No account
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl xl:text-[2.75rem] font-extrabold text-text">
              Let’s make your first 3D print —{" "}
              <span className="text-accent">one simple step at a time.</span>
            </h1>
            <p className="mt-4 text-lg sm:text-xl text-muted max-w-2xl">
              One picture and one short instruction on each screen. Read-aloud voice included. We never assume you
              know 3D printing or computer jargon.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row flex-wrap gap-3">
              {nextRecommendedLesson ? (
                <Link
                  href={`/learn/${nextRecommendedLesson.slug}`}
                  className="btn btn-primary btn-xl"
                  data-testid="continue-learning-button"
                >
                  <Play className="h-6 w-6" aria-hidden="true" />
                  {nextRecommendedLesson.stepIndex > 0 ? "Continue" : "Start"} Lesson {nextRecommendedLesson.id}
                </Link>
              ) : (
                <Link href="/learn/printing" className="btn btn-primary btn-xl">
                  <Play className="h-6 w-6" aria-hidden="true" />
                  Review printing steps
                </Link>
              )}
              {!hasVerifiedPrinter && (
                <Link href="/printer" className="btn btn-secondary btn-xl" data-testid="hero-identify-button">
                  {hasExpectedPrinter ? (
                    <PackageOpen className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Printer className="h-6 w-6" aria-hidden="true" />
                  )}
                  {hasExpectedPrinter ? "Pre-arrival checklist" : "Identify my printer"}
                </Link>
              )}
              <Link href="/first-print" className="btn btn-ghost btn-xl !border-accent/40">
                <PlayCircle className="h-6 w-6 text-accent" aria-hidden="true" />
                My First Print
              </Link>
              <Link href="/first-project" className="btn btn-ghost btn-xl">
                <Sparkles className="h-6 w-6 text-amber" aria-hidden="true" />
                Design a project
              </Link>
            </div>

            {nextRecommendedLesson && (
              <p className="mt-4 text-base text-muted">
                Up next:{" "}
                <strong className="text-text">
                  Lesson {nextRecommendedLesson.id} — {nextRecommendedLesson.title}
                </strong>{" "}
                · {completedCount} of {availableLessons} available lessons finished
              </p>
            )}
          </div>

          {/* Printer card */}
          <div className="card bg-elevated/70 p-5 sm:p-6 border-border-strong">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold uppercase tracking-wider text-muted">Your printer</span>
              {hasVerifiedPrinter ? (
                <VerifiedBadge label="MANUAL VERIFIED" />
              ) : hasExpectedPrinter ? (
                <span className="badge bg-amber-soft text-amber border-amber/50">EXPECTED — NOT CONFIRMED</span>
              ) : printerId ? (
                <NoVerifiedBadge />
              ) : null}
            </div>
            {!hydrated ? (
              <p className="mt-4 text-muted">Loading…</p>
            ) : hasVerifiedPrinter ? (
              <>
                <h2 className="mt-3 text-2xl font-extrabold text-text">{printer.name}</h2>
                <p className="mt-1 text-muted">{printer.modelNumber}</p>
                <dl className="mt-4 space-y-2.5 text-[0.98rem]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Max object size</dt>
                    <dd className="font-bold text-text text-right">
                      {printer.specs.buildVolumeMm!.x} × {printer.specs.buildVolumeMm!.y} × {printer.specs.buildVolumeMm!.z} mm
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Verified plastic</dt>
                    <dd className="font-bold text-text text-right">
                      {printer.supportedMaterials.map((m) => m.name).join(", ")}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Bed levelling</dt>
                    <dd className="font-bold text-text text-right">
                      {printer.specs.levelling === "automatic" ? "Automatic" : "Assisted (4 nuts + paper)"}
                    </dd>
                  </div>
                </dl>
                <Link href="/printer" className="mt-5 btn btn-secondary w-full">
                  My printer details &amp; serial photo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </>
            ) : hasExpectedPrinter && expectedPrinterId ? (
              <>
                <h2 className="mt-3 text-2xl font-extrabold text-text">
                  Expecting: {PRINTERS[expectedPrinterId].name}
                </h2>
                <p className="mt-2 text-muted">
                  Not confirmed yet — loading, calibration and printing lessons stay locked until you check the real
                  machine&apos;s label. You can get ready now:
                </p>
                <p className="mt-3 text-sm font-bold text-amber">
                  {preArrivalDone} of {PRE_ARRIVAL_ITEMS.length} pre-arrival cards ticked
                </p>
                <Link href="/printer" className="mt-4 btn btn-primary w-full btn-xl" data-testid="home-pre-arrival-cta">
                  <PackageOpen className="h-5 w-5" aria-hidden="true" />
                  Open pre-arrival checklist
                </Link>
              </>
            ) : (
              <>
                <h2 className="mt-3 text-2xl font-extrabold text-text">Which Polaroid do you have?</h2>
                <p className="mt-2 text-muted">
                  PlaySmart and ModelSmart 250S load plastic and prepare the bed very differently. Tell us once — we’ll
                  never guess.
                </p>
                <Link href="/printer" className="mt-5 btn btn-primary w-full btn-xl">
                  <Printer className="h-5 w-5" aria-hidden="true" />
                  Find my printer in 1 minute
                </Link>
                <Link
                  href="/printer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-amber hover:underline"
                >
                  <PackageOpen className="h-4 w-4" aria-hidden="true" />
                  Haven&apos;t received your printer yet? Save as expected →
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Prominent local-only storage & backup reminder */}
      <LocalBackupReminder />

      {/* First print roadmap */}
      <section aria-labelledby="roadmap-heading" className="card p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 id="roadmap-heading" className="text-2xl font-extrabold text-text">
              Your road to a first real print
            </h2>
            <p className="mt-1 text-muted">
              Tick each stage off when it’s done. Take as many breaks as you need.
            </p>
          </div>
          <span className="badge bg-accent-soft text-accent border-accent/40">
            {doneMilestones} of {milestones.length} stages done
          </span>
        </div>

        <ol className="mt-6 space-y-3 list-none p-0">
          {milestones.map((m, idx) => (
            <li
              key={m.id}
              className={`flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border p-4 ${
                m.done ? "border-success/40 bg-success-soft" : "border-border bg-bg"
              }`}
            >
              <button
                type="button"
                disabled={m.auto}
                onClick={() => toggleMilestone(m.id)}
                aria-pressed={m.done}
                aria-label={`${m.done ? "Completed" : "Mark complete"}: ${m.title}`}
                className={`shrink-0 inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 font-extrabold ${
                  m.done
                    ? "bg-success text-[#062612] border-success"
                    : "border-border-strong text-muted hover:border-accent hover:text-accent"
                } ${m.auto ? "cursor-default" : "cursor-pointer"}`}
              >
                {m.done ? <Check className="h-6 w-6" aria-hidden="true" /> : idx + 1}
              </button>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-extrabold text-text">{m.title}</h3>
                <p className="text-muted text-[0.98rem]">{m.desc}</p>
              </div>
              <Link href={m.href} className="btn btn-secondary shrink-0 sm:self-center">
                {m.action}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Quick destinations */}
      <section aria-labelledby="explore-heading">
        <h2 id="explore-heading" className="text-2xl font-extrabold text-text mb-4">
          Where would you like to go?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[
            {
              href: "/learn",
              icon: BookOpenCheck,
              title: "Beginner Course",
              desc: "12 short illustrated lessons, from 'what is filament?' to fixing a failed print.",
              tone: "text-accent",
            },
            {
              href: "/first-print",
              icon: PlayCircle,
              title: "My First Print",
              desc: "Check your original SD card for a sample print first — or see what must be verified before slicing in Cura.",
              tone: "text-accent",
            },
            {
              href: "/first-project",
              icon: Sparkles,
              title: "My First Project",
              desc: "Phone stand, cable organiser & decorative two-part pot (learning only — never for food or grinding), with free practice STLs.",
              tone: "text-amber",
            },
            {
              href: "/projects",
              icon: Boxes,
              title: "My Project Library",
              desc: `${stats ? `${stats.projectCount} saved project${stats.projectCount === 1 ? "" : "s"}` : "Your saved projects"} · Import STL/3MF/OBJ, preview in 3D, add photos & print logs.`,
              tone: "text-sky",
            },
            {
              href: "/downloads",
              icon: Download,
              title: "Software Downloads",
              desc: "Official publisher links only, version numbers, Windows 11 status and honest Polaroid availability.",
              tone: "text-accent",
            },
            {
              href: "/learn/troubleshooting",
              icon: Wrench,
              title: "Something went wrong?",
              desc: "Blocked nozzle, plastic not feeding, loose first layer or spaghetti — pick your symptom.",
              tone: "text-rose",
            },
            {
              href: "/files",
              icon: FolderArchive,
              title: "Files & Backups",
              desc: "Six tidy folders, storage usage, and one-click export/import backups with overwrite protection.",
              tone: "text-muted",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="card p-5 sm:p-6 hover:border-accent/60 transition-colors group flex flex-col"
              >
                <Icon className={`h-8 w-8 ${card.tone}`} aria-hidden="true" />
                <h3 className="mt-3 text-xl font-extrabold text-text group-hover:text-accent">{card.title}</h3>
                <p className="mt-2 text-muted flex-1">{card.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-accent text-sm">
                  Open <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent projects & install */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5">
        <div className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-text">Recent projects</h2>
            <NewProjectButton label="＋ New project" className="btn btn-primary !min-h-11 !py-2 !px-4 !text-base" />
          </div>
          {recentProjects.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-border-strong p-5 text-muted">
              <p className="font-semibold text-text">No projects yet — that’s completely fine.</p>
              <p className="mt-1 text-sm">
                Download a practice STL on <Link href="/first-project" className="text-accent font-bold underline">My First Project</Link>{" "}
                and tap <strong>Save to My Projects</strong> to see how it works.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {recentProjects.map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-elevated px-4 py-3 hover:border-accent border border-transparent"
                  >
                    <span className="min-w-0">
                      <span className="block font-bold text-text truncate">{project.name}</span>
                      <span className="text-xs text-muted">Updated {formatDate(project.updatedAt)}</span>
                    </span>
                    <ArrowRight className="h-5 w-5 text-accent shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-text">Use it beside your printer</h2>
            <p className="mt-2 text-muted">
              Install My 3D Prints on your Windows 11 desktop or phone home screen. Projects stay in THIS browser on
              THIS device only — nothing is sent to a cloud database and nothing syncs across browsers or computers.
              Export a backup file to move devices.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <InstallPWAButton />
            <Link href="/settings" className="btn btn-ghost">
              <Circle className="h-4 w-4" aria-hidden="true" />
              Text size &amp; voice settings
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
