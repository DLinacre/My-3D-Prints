import type { DiagramKind } from "./lessons";
import { PRINTERS, type VerifiedPrinterId } from "./printers";
import { EMISSIONS_SOURCES, type ExternalSourceLink } from "./safety";

export interface PreArrivalItem {
  id: string;
  title: string;
  diagram: DiagramKind | Record<VerifiedPrinterId, DiagramKind>;
  explanation: Record<VerifiedPrinterId, string>;
  actionLabel: string;
  source: string;
  extraSources?: ExternalSourceLink[];
}

export const PRE_ARRIVAL_ITEMS: PreArrivalItem[] = [
  {
    id: "box-contents",
    title: "Know what should be in the box",
    diagram: { playsmart: "box-playsmart", "modelsmart-250s": "box-250s" },
    explanation: {
      playsmart:
        "A new PlaySmart box holds the printer (~5 kg), 1 kg PLA spool, round Precise scale/holder, clear PTFE tube, heated glass bed, power lead, SD card, 3 spare nozzles and guides. A second-hand box may be missing some — don't plug in until you've looked.",
      "modelsmart-250s":
        "A 250S box holds the heavy printer (TWO adults to lift), glass bed, Z-Axis sticky sheets, one chipped 750 g PLA cartridge, left holder with 4 screws, 24 V power brick, USB lead, tube and 512 MB SD card.",
    },
    actionLabel: "I know what to check in the box",
    source: "PlaySmart User Guide pp. 5–6; ModelSmart 250S User Guide pp. 4–6",
  },
  {
    id: "parts-to-find",
    title: "Spot the parts before touching anything",
    diagram: { playsmart: "anatomy-playsmart", "modelsmart-250s": "anatomy-250s" },
    explanation: {
      playsmart:
        "On arrival look for the front touchscreen, the separate round scale on the right, the glass bed inside, the feeder levers and clear tube. The serial label is underneath — switch off and unplug before tipping it to look.",
      "modelsmart-250s":
        "Look for the top-right touchscreen, full front door, left-side screwed cartridge holder and unheated glass bed on magnets. Read the PL-250- label on the back or box — never lift or tilt it alone.",
    },
    actionLabel: "I know which parts to look for",
    source: "Polaroid User Guides — Parts & Serial Number Location",
  },
  {
    id: "spool-look",
    title: "Recognise a filament spool",
    diagram: "spool-look",
    explanation: {
      playsmart:
        "Filament looks like a neat reel of thin plastic wire. For a PlaySmart the label must say 1.75 mm and PLA — keep hold of the loose end so the reel cannot unwind into a knot.",
      "modelsmart-250s":
        "The 250S does NOT take ordinary loose spools: it needs a round Polaroid 750 g PLA or Wood cartridge with an electronic chip on the side. Official cartridges are discontinued, so check one comes with the printer before buying.",
    },
    actionLabel: "I know what the plastic looks like",
    source: "PlaySmart User Guide pp. 8, 21–22; ModelSmart 250S User Guide pp. 11, 27",
  },
  {
    id: "sd-card-role",
    title: "Know what the little SD card does",
    diagram: "sd-check",
    explanation: {
      playsmart:
        "The SD card carries finished print files from your PC into the printer's front slot — and some original cards still hold Polaroid software or a sample print. Copy everything on it to your PC first; never format it.",
      "modelsmart-250s":
        "The 512 MB SD card must ALWAYS stay in the back of the 250S, even when printing over USB, and may hold the Polaroid Prep installer. Copy its contents to your PC first and never format it.",
    },
    actionLabel: "I will copy — never format — the SD card",
    source: "PlaySmart User Guide p. 9; ModelSmart 250S User Guide pp. 7–9, 25",
  },
  {
    id: "pc-prep",
    title: "Get your Windows PC ready now",
    diagram: "pc-prep",
    explanation: {
      playsmart:
        "Open Settings > System > About and note whether 'System type' says x64 or ARM-based processor. Check you have 5 GB free space, a way to read an SD card (built-in slot or USB reader), and make a 'My 3D Prints' folder in Documents.",
      "modelsmart-250s":
        "Open Settings > System > About to note x64 vs ARM, keep 5 GB free, and check you have an SD card reader plus a free USB port. Polaroid Prep only listed Windows 7/8/10 — Windows 11 support is unverified, so never turn off Windows security to force it.",
    },
    actionLabel: "My Windows PC is checked",
    source: "Microsoft Windows 11 Settings > System > About; Polaroid User Guides — System Requirements",
  },
  {
    id: "dont-buy-yet",
    title: "What NOT to buy or install yet",
    diagram: "dont-buy-yet",
    explanation: {
      playsmart:
        "Wait for the box: it already includes PLA and spare nozzles. Don't buy 2.85 mm filament, ABS/TPU or an enclosure yet, don't download 'SmartPrep' from mirror sites, and don't install Cura expecting it to work without verified Polaroid G-code and profiles.",
      "modelsmart-250s":
        "Do NOT buy ordinary filament spools, PETG/ABS, Cura or PrusaSlicer for a 250S — none of them work with its chipped cartridges. Never download 'Polaroid Prep' from mirror sites.",
    },
    actionLabel: "I won't buy extras or use mirror sites yet",
    source: "My 3D Prints Download Centre verification log (2026-12-04); Polaroid User Guides p. 21 / p. 27",
  },
  {
    id: "air-space",
    title: "Pick a ventilated spot away from your chair",
    diagram: "airflow-distance",
    explanation: {
      playsmart:
        "Choose a sturdy flat table near a reachable wall socket in a room with fresh air — not in a closed bedroom or right beside where you sit all day. Even PLA releases invisible particles while printing, so leave ~45 cm clear on the right for the scale and room to step back.",
      "modelsmart-250s":
        "Choose a strong, level table (it takes two adults to lift) near a reachable socket in a ventilated room, with space to open the front door and reach the rear SD slot. Keep it away from where you sit all day.",
    },
    actionLabel: "I have a safe, ventilated spot in mind",
    source: "Polaroid User Guides — Safety (p. 4); HSE RR1146 (2019); NIOSH 2024-103",
    extraSources: [EMISSIONS_SOURCES.hseRR1146, EMISSIONS_SOURCES.nioshSummary],
  },
];

export function getPreArrivalDiagram(
  item: PreArrivalItem,
  printerId: VerifiedPrinterId,
): DiagramKind {
  return typeof item.diagram === "string" ? item.diagram : item.diagram[printerId];
}

export function getExpectedBoxContents(printerId: VerifiedPrinterId): {
  items: string[];
  source: string;
} {
  const profile = PRINTERS[printerId];
  return { items: profile.boxContents, source: profile.boxContentsSource ?? "" };
}
