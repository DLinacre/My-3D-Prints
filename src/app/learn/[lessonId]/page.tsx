import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLessonById, getLessonBySlug, LESSONS } from "@/data/lessons";
import { LessonClient } from "./LessonClient";
import { TroubleshootingClient } from "./TroubleshootingClient";

export function generateStaticParams() {
  return LESSONS.map((lesson) => ({ lessonId: lesson.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson =
    getLessonBySlug(lessonId) ??
    (/^\d+$/.test(lessonId) ? getLessonById(Number(lessonId)) : undefined);
  if (!lesson) return { title: "Lesson not found" };
  return {
    title: `Lesson ${lesson.id}: ${lesson.title}`,
    description: lesson.shortGoal,
  };
}

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ topic?: string }>;
}) {
  const [{ lessonId }, { topic }] = await Promise.all([params, searchParams]);
  const lesson =
    getLessonBySlug(lessonId) ??
    (/^\d+$/.test(lessonId) ? getLessonById(Number(lessonId)) : undefined);

  if (!lesson) notFound();
  if (lesson.id === 12) return <TroubleshootingClient initialTopic={topic} />;

  return <LessonClient lesson={lesson} />;
}
