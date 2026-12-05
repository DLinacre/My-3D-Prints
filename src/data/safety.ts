export interface ExternalSourceLink {
  label: string;
  href: string;
}

/**
 * Primary occupational-health sources on desktop FFF 3D printer emissions.
 * Both confirm that PLA — although generally lower-emitting than ABS — still
 * releases ultrafine particles (UFPs) and volatile organic compounds (VOCs).
 */
export const EMISSIONS_SOURCES = {
  hseIndex: {
    label: "HSE research index — RR1146 (2019)",
    href: "https://www.hse.gov.uk/research/rrhtm/1101-1200.htm",
  },
  hseRR1146: {
    label: "HSE RR1146: Measuring and controlling emissions from desktop 3D printers (archived)",
    href: "https://webarchive.nationalarchives.gov.uk/ukgwa/20241206190319/https://www.hse.gov.uk/research/rrhtm/rr1146.htm",
  },
  nioshGuide: {
    label: "NIOSH 2024-103: Approaches to Safe 3D Printing (PDF)",
    href: "https://www.cdc.gov/niosh/docs/2024-103/pdfs/2024-103.pdf",
  },
  nioshSummary: {
    label: "NIOSH summary: Safe 3D printing (July 2024)",
    href: "https://www.cdc.gov/niosh/bulletin/2024/safe-3d-printing.html",
  },
} satisfies Record<string, ExternalSourceLink>;

export const EMISSIONS_CITATION =
  "UK HSE report RR1146 (2019) & US NIOSH publication 2024-103 (Approaches to Safe 3D Printing)";

/**
 * Five short, practical rules based on HSE RR1146 and NIOSH 2024-103.
 * Written for absolute beginners — no jargon without a plain-English gloss.
 */
export const VENTILATION_RULES: string[] = [
  "Melting any plastic — including PLA — puts tiny invisible particles (ultrafine particles) and chemical vapours (VOCs) into the air. A mild or sweet smell does NOT mean it is harmless.",
  "Print in a room with good fresh-air ventilation or extraction to the outside — not in a closed bedroom or right beside your desk chair.",
  "Watch the first layer go down, then step back. Check on the printer regularly from a distance instead of sitting beside it watching the whole print.",
  "Keep children, pets, and anyone with asthma or breathing problems away from the printer while it is running. If you add a manufacturer-approved filtered/ventilated enclosure, HSE RR1146 allowed about 20 minutes after printing for particles to clear before opening it.",
  "Follow the Polaroid User Guide and the filament maker's safety data sheet (SDS). Use filament from a reputable supplier, and once you have a verified profile, use the lowest nozzle temperature inside the maker's recommended range (HSE RR1146 found higher nozzle temperatures increased emissions).",
];
