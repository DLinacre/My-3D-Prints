import type { DiagramKind } from "./lessons";

export interface FirstPrintGate {
  id: "cura-version-known" | "gcode-verified" | "temps-verified";
  title: string;
  diagram: DiagramKind;
  /** One short plain-English explanation. */
  explanation: string;
  actionLabel: string;
  source: string;
}

/**
 * Checks a PlaySmart owner must genuinely satisfy before printing a file
 * sliced in Cura 5.14.0 when no original SD-card sample print is available.
 * None of these supply invented temperatures or start/end G-code.
 */
export const PLAYSMART_CURA_GATES: FirstPrintGate[] = [
  {
    id: "cura-version-known",
    title: "1. Understand the Cura 4.5.0 vs 5.14.0 gap",
    diagram: "cura-version-gap",
    explanation:
      "Polaroid's Cura Installation Guide V1.1 was written for Cura 4.5.0 plus separate Polaroid printer and material profile files. Cura 5.14.0 is available today, but those Polaroid profile files are no longer hosted officially and the screens look different.",
    actionLabel: "I understand the guide was for Cura 4.5.0",
    source: "Polaroid Cura Installation Guide — Windows (V1.1); UltiMaker Cura 5.14.0 release (2026-11-05)",
  },
  {
    id: "gcode-verified",
    title: "2. Have verified PlaySmart start & end G-code",
    diagram: "cura-custom",
    explanation:
      "Cura's generic Custom FFF start/end G-code (the homing and priming moves before and after printing) has NOT been verified on PlaySmart hardware. Only tick this if you have PlaySmart G-code from original Polaroid profile files/media or directly from Denner UK — never from a forum guess.",
    actionLabel: "I have verified Polaroid start & end G-code",
    source: "My 3D Prints Cura compatibility review — no verified PlaySmart G-code in Cura 5.14.0 defaults",
  },
  {
    id: "temps-verified",
    title: "3. Have verified nozzle & bed temperatures",
    diagram: "spool-label-temp",
    explanation:
      "PlaySmart nozzle and bed temperatures inside Cura 5.14.0 are NO VERIFIED INFORMATION without Polaroid's material profiles, and we never invent numbers. Once you have official Polaroid PLA/PETG/P-Wood profiles, HSE RR1146 advises using the lowest nozzle temperature inside the filament maker's recommended range.",
    actionLabel: "I have verified Polaroid material temperatures",
    source: "Polaroid PlaySmart User Guide pp. 25, 27; HSE RR1146 (2019)",
  },
];

export function allCuraGatesSatisfied(checks: Record<string, boolean>): boolean {
  return PLAYSMART_CURA_GATES.every((gate) => checks[gate.id] === true);
}
