"use client";

import { useState } from "react";
import { ExternalLink, Film, Play, ShieldAlert, X } from "lucide-react";
import { PLAYSMART_TUTORIAL_PLAYLIST_URL, videoWatchUrl, type OfficialVideo } from "@/data/videos";

/**
 * Click-to-play privacy facade for a genuine Polaroid 3D tutorial.
 * No YouTube iframe loads until the learner taps Play, and the 1–2 sentence
 * caption stays visible so nobody ever has to read a transcript.
 */
export function OfficialVideoCard({ video }: { video: OfficialVideo }) {
  const [playing, setPlaying] = useState(false);
  const watchUrl = videoWatchUrl(video.youtubeId);

  return (
    <section
      className="card overflow-hidden border-accent/40"
      aria-label={`Official Polaroid video: ${video.title}`}
      data-testid={`official-video-${video.id}`}
    >
      {playing ? (
        <div className="relative bg-black aspect-video">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
            title={video.title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group relative flex aspect-video w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-elevated via-surface to-accent-soft px-6 text-center transition-colors hover:from-accent-soft"
          data-testid={`play-video-${video.id}`}
          aria-label={`Play official Polaroid video: ${video.title} (${video.durationLabel})`}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-bg/80 px-3 py-1 text-xs font-extrabold text-accent">
            <Film className="h-3.5 w-3.5" aria-hidden="true" />
            Official Polaroid 3D · {video.durationLabel}
          </span>
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-accent text-bg shadow-xl transition-transform group-hover:scale-105">
            <Play className="ml-1 h-8 w-8 fill-current" aria-hidden="true" />
          </span>
          <span className="text-base font-extrabold text-text">Play {video.durationLabel} official video</span>
          <span className="text-xs font-semibold text-muted">PlaySmart only · needs internet · no transcript to read</span>
        </button>
      )}

      <div className="space-y-3 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-extrabold text-text sm:text-lg">{video.title}</h3>
          {playing && (
            <button
              type="button"
              onClick={() => setPlaying(false)}
              className="btn btn-ghost !min-h-9 !px-2.5 !py-1 !text-xs shrink-0"
              aria-label="Close video player"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Close
            </button>
          )}
        </div>
        <p className="text-[1.02rem] leading-relaxed text-text">{video.caption}</p>
        {video.safetyNote && (
          <p className="flex items-start gap-2 rounded-xl border border-amber/45 bg-amber-soft p-3 text-sm font-semibold text-text">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
            {video.safetyNote}
          </p>
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1 text-sm font-bold">
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-accent hover:underline"
          >
            Watch on YouTube
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <a
            href={PLAYSMART_TUTORIAL_PLAYLIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-muted hover:text-accent hover:underline"
          >
            All 16 official PlaySmart tutorials
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
