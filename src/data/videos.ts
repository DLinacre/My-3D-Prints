import { LAST_VERIFIED_DATE } from "./printers";

/**
 * Genuine tutorial videos published by Polaroid 3D (@Polaroid3D,
 * channel UCnhz2KTwjTe-cAVzPkHJIoQ) in the official playlist:
 * "Polaroid PlaySmart 3D Printer - Tutorials" (PLJO3ItyPzGSOGEXIroffCtliDZhl0AkHj).
 *
 * Every video below is for the Polaroid PlaySmart ONLY — never show these
 * as ModelSmart 250S instructions. Captions are 1–2 short plain-English
 * sentences; learners never need to read a transcript.
 */
export const POLAROID_3D_CHANNEL_ID = "UCnhz2KTwjTe-cAVzPkHJIoQ";
export const POLAROID_3D_CHANNEL_URL = `https://www.youtube.com/channel/${POLAROID_3D_CHANNEL_ID}`;
export const PLAYSMART_TUTORIAL_PLAYLIST_URL =
  "https://www.youtube.com/playlist?list=PLJO3ItyPzGSOGEXIroffCtliDZhl0AkHj";

export interface OfficialVideo {
  id: string;
  youtubeId: string;
  title: string;
  durationLabel: string;
  /** 1–2 short sentences in plain English. Not a transcript. */
  caption: string;
  safetyNote?: string;
  appliesTo: "playsmart";
}

export const OFFICIAL_VIDEOS: Record<string, OfficialVideo> = {
  "playsmart-setup": {
    id: "playsmart-setup",
    youtubeId: "LdwubsKhdho",
    title: "Polaroid PlaySmart — How to set up your printer",
    durationLabel: "1:43",
    caption:
      "Shows the PlaySmart coming out of its box, the blue tape coming off, and the glass bed and tube going in. You can skip the Wi-Fi app part and use an SD card instead.",
    appliesTo: "playsmart",
  },
  "playsmart-holder": {
    id: "playsmart-holder",
    youtubeId: "Yr3P5dqcbxA",
    title: "How to set up your Polaroid Precise Filament Holder",
    durationLabel: "2:09",
    caption:
      "Shows how the spool holder and round weighing scale fit together on the right of the printer. Put the spool on so it unrolls smoothly without pulling tight.",
    appliesTo: "playsmart",
  },
  "playsmart-load": {
    id: "playsmart-load",
    youtubeId: "oRnE9oCH4_g",
    title: "Polaroid PlaySmart — How to load the filament",
    durationLabel: "0:40",
    caption:
      "Squeeze the feeder levers, push the cut filament tip up into the clear tube, then tap Filament and Load on the front screen. Wait until clean plastic curls out of the nozzle.",
    safetyNote: "The nozzle gets very hot while loading. Keep fingers underneath away from the tip.",
    appliesTo: "playsmart",
  },
  "playsmart-unload": {
    id: "playsmart-unload",
    youtubeId: "pHBbb6joj5g",
    title: "Polaroid PlaySmart — How to unload the filament",
    durationLabel: "0:32",
    caption:
      "Tap Filament then Unload and let the printer pull the filament back by itself. When the screen says Finish, squeeze the levers and ease the strand out gently.",
    appliesTo: "playsmart",
  },
  "playsmart-level": {
    id: "playsmart-level",
    youtubeId: "N4uCXd90BpE",
    title: "Polaroid PlaySmart — How to level the print bed",
    durationLabel: "1:39",
    caption:
      "Follow Settings then Bed Levelling on the screen. Turn the nuts under each corner until one sheet of 80 gsm paper just drags under the nozzle, then lock the lower nuts.",
    safetyNote: "Let the nozzle cool first and keep fingers clear of the moving bed.",
    appliesTo: "playsmart",
  },
  "playsmart-calibrate": {
    id: "playsmart-calibrate",
    youtubeId: "SQBAaGpaTt4",
    title: "Polaroid PlaySmart — How to calibrate the print bed",
    durationLabel: "1:54",
    caption:
      "Print Bed Calibration sets the overall nozzle gap across the whole bed after levelling. Use the on-screen 0.1 mm arrows until the paper slides with a light drag, then tap Completed.",
    safetyNote: "Only do this when the screen shows the nozzle is below 50°C.",
    appliesTo: "playsmart",
  },
  "playsmart-print": {
    id: "playsmart-print",
    youtubeId: "9J8mq-kxrE8",
    title: "Polaroid PlaySmart — How to print",
    durationLabel: "0:38",
    caption:
      "Put your SD card or USB stick in the front slot, tap New Print, pick your file and tap Confirm. Watch the first layer go down, then step back and let fresh air clear the room.",
    appliesTo: "playsmart",
  },
  "playsmart-brim": {
    id: "playsmart-brim",
    youtubeId: "QOIAuS4VwV8",
    title: "Polaroid PlaySmart — Printing with a brim",
    durationLabel: "1:06",
    caption:
      "A brim is a thin flat ring printed around the bottom of your model to help it stay stuck. Leave 5 mm free on every side for it, then peel it off once the bed is cool.",
    appliesTo: "playsmart",
  },
  "playsmart-supports": {
    id: "playsmart-supports",
    youtubeId: "HVxprF6E-DA",
    title: "Polaroid PlaySmart — Printing with supports",
    durationLabel: "1:01",
    caption:
      "Supports are throw-away scaffolding under parts that stick out into thin air. Snap them off gently with your fingers once the print has cooled.",
    appliesTo: "playsmart",
  },
  "playsmart-remove-model": {
    id: "playsmart-remove-model",
    youtubeId: "0FW4VNpvngw",
    title: "Polaroid PlaySmart — Remove models from the print bed",
    durationLabel: "0:36",
    caption:
      "Wait until the glass bed cools back to room temperature. Most prints loosen by themselves so you can lift them off gently by hand.",
    safetyNote: "Never pull or prise at a print while the bed is still hot.",
    appliesTo: "playsmart",
  },
  "playsmart-nozzle-replace": {
    id: "playsmart-nozzle-replace",
    youtubeId: "K7gjHV0LgTY",
    title: "Polaroid PlaySmart — How to replace the nozzle",
    durationLabel: "1:47",
    caption:
      "Use Settings then Replace Nozzle on the screen and the supplied Allen key when a nozzle cannot be cleared. Re-run Bed Levelling and Print Bed Calibration afterwards.",
    safetyNote: "Only change the nozzle when the screen shows it is below 50°C.",
    appliesTo: "playsmart",
  },
  "playsmart-nozzle-unblock": {
    id: "playsmart-nozzle-unblock",
    youtubeId: "M0tttlo42v0",
    title: "Polaroid PlaySmart — How to unblock the nozzle",
    durationLabel: "1:19",
    caption:
      "Shows Polaroid's own steps for clearing a blocked nozzle when Load will not push plastic through. Stop and ask an experienced technician if gentle steps do not clear it.",
    safetyNote: "Follow the screen prompts carefully and never touch a hot nozzle.",
    appliesTo: "playsmart",
  },
};

export function getOfficialVideo(id: string | undefined): OfficialVideo | null {
  if (!id) return null;
  return OFFICIAL_VIDEOS[id] ?? null;
}

export function videoWatchUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

export const VIDEOS_LAST_CHECKED = LAST_VERIFIED_DATE;
