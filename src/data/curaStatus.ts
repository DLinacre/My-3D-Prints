/**
 * Single source of truth for Cura ↔ Polaroid PlaySmart compatibility.
 * Kept separate so Downloads, Lesson 6, Lesson 9 and /first-print never drift
 * into claiming Cura 5.14.0 is a verified drop-in replacement.
 */
export const CURA_COMPATIBILITY = {
  currentVersion: "5.14.0",
  currentReleaseDate: "2026-11-05",
  historicalGuideTitle: "Polaroid Cura Installation Guide — Windows (V1.1)",
  historicalGuideCuraVersion: "4.5.0",
  availabilityFact:
    "UltiMaker Cura 5.14.0 (released 5 November 2026) is available to download free from UltiMaker for 64-bit Windows 10/11.",
  historicalFact:
    "Polaroid's own 'Cura Installation Guide — Windows (V1.1)' was written for Cura 4.5.0 and told users to install separate Polaroid printer and material definition/profile files.",
  missingProfilesFact:
    "Cura 5.14.0 has NO built-in Polaroid PlaySmart printer or PLA/PETG/P-Wood material profiles, and Polaroid's separate profile files are no longer hosted on an official download page.",
  unverifiedFact:
    "Cura 5.14.0 is NOT a verified drop-in replacement for SmartPrep. The start/end G-code that Cura generates for a generic Custom FFF Printer, and PlaySmart nozzle/bed temperatures in Cura, have NOT been verified against PlaySmart hardware or official Polaroid files.",
  verifiedDimensionsOnly:
    "Only the machine dimensions from Polaroid's guide are verified here: 120 × 120 × 120 mm bed, heated bed ticked, 0.4 mm nozzle, 1.75 mm filament.",
  beforeSlicingRule:
    "Do NOT print a newly sliced Cura file until PlaySmart start/end G-code and material temperatures have been verified from original Polaroid media/profiles or directly from Denner UK. Never copy temperatures or G-code from forum guesses.",
  shortBadge: "DOWNLOAD VERIFIED · PLAYSMART PROFILE UNVERIFIED",
} as const;
