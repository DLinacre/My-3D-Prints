export type PrinterId =
  | "playsmart"
  | "modelsmart-250s"
  | "other-polaroid"
  | "unsure";

export type VerifiedPrinterId = "playsmart" | "modelsmart-250s";

export interface MaterialSupport {
  name: string;
  packaging: string;
  colours: string;
  notes: string;
}

export interface PrinterProfile {
  id: PrinterId;
  name: string;
  shortName: string;
  modelNumber: string | null;
  verified: boolean;
  yearIntroduced: number | null;
  tagline: string;
  visualClues: string[];
  labelLocation: string;
  labelSafety: string | null;
  specs: {
    /** Width (X), Depth (Y), Height (Z) in millimetres. */
    buildVolumeMm: { x: number; y: number; z: number } | null;
    filamentDiameterMm: number | null;
    nozzleDiameterMm: number | null;
    heatedBed: boolean | null;
    bedSurface: string;
    levelling: "manual-assisted" | "automatic" | null;
    levellingSummary: string;
    layerHeightMicrons: { min: number; max: number } | null;
    speedMmS: { min: number; max: number; default: number | null } | null;
  };
  supportedMaterials: MaterialSupport[];
  unsupportedMaterialNote: string;
  acceptedModelFormats: string[];
  printFileDescription: string;
  transferMethods: string[];
  officialSlicerName: string;
  officialSlicerStatus: "publisher-unavailable" | "unverified";
  /** Honest note on alternative slicers — never implies unverified G-code/profiles are safe. */
  alternativeSlicerNote: string;
  hasVerifiedDropInSlicer: boolean;
  boxContents: string[];
  boxContentsSource: string | null;
  serialLocation: string;
  manual: {
    title: string;
    referenceUrl: string;
    archivedCopyNote: string;
  } | null;
}

export const LAST_VERIFIED_DATE = "2026-12-04";

export const PRINTERS: Record<PrinterId, PrinterProfile> = {
  playsmart: {
    id: "playsmart",
    name: "Polaroid PlaySmart",
    shortName: "PlaySmart",
    modelNumber: "PL-1001-00",
    verified: true,
    yearIntroduced: 2019,
    tagline: "A compact, lightweight printer with a front touchscreen and a separate filament scale on the right.",
    visualClues: [
      "Small white open-frame box with a clear front panel.",
      "Colour touchscreen on the front near the bottom.",
      "Separate round Polaroid Precise Filament Holder & Scale sits on the right-hand side.",
      "Heated glass print bed moves up and down inside.",
      "SD card slot and USB port are on the front.",
    ],
    labelLocation: "The serial number is printed underneath the base of the printer.",
    labelSafety:
      "Switch the printer off and unplug the power cable before carefully lifting it to read the base. The PlaySmart weighs about 5 kg.",
    specs: {
      buildVolumeMm: { x: 120, y: 120, z: 120 },
      filamentDiameterMm: 1.75,
      nozzleDiameterMm: 0.4,
      heatedBed: true,
      bedSurface: "Removable heated glass print bed",
      levelling: "manual-assisted",
      levellingSummary:
        "On-screen Bed Levelling (4 corner nuts, 80 gsm paper gap) and Print Bed Calibration in Settings.",
      layerHeightMicrons: { min: 50, max: 300 },
      // No verified PlaySmart speed range published in the checked User Guide / Cura guide.
      speedMmS: null,
    },
    supportedMaterials: [
      {
        name: "PLA",
        packaging: "Polaroid Universal Premium PLA — 1 kg spool (1 spool included in the box)",
        colours: "Sold by Polaroid in a range of colours; colour does not change how PLA behaves.",
        notes: "Best choice for your very first print. Easiest of the supported materials to print.",
      },
      {
        name: "PETG",
        packaging: "Polaroid Universal PETG — 1 kg spool",
        colours: "Sold by Polaroid in a range of colours.",
        notes: "Stronger and slightly flexible, but stringier. Learn with PLA first.",
      },
      {
        name: "P-Wood",
        packaging: "Polaroid Universal P-Wood — 500 g spool",
        colours: "Wood-tone composite.",
        notes: "Wood-filled PLA composite. Leave until you are comfortable with PLA.",
      },
    ],
    unsupportedMaterialNote:
      "ABS and TPU are NOT listed in the PlaySmart User Guide technical specifications (p. 21), even though some third-party websites mention them. My 3D Prints only lists PLA, PETG and P-Wood as verified.",
    acceptedModelFormats: [".stl"],
    printFileDescription:
      "G-code (.gcode) file made from your .stl model before printing. A brim needs 5 mm of extra space around the model inside the 120 × 120 mm area.",
    transferMethods: [
      "SD card in the front slot (metal contacts facing upwards)",
      "USB flash drive in the front USB port",
      "Polaroid PlaySmart mobile app over Wi-Fi (app store availability today is unverified)",
    ],
    officialSlicerName: "Polaroid SmartPrep",
    officialSlicerStatus: "publisher-unavailable",
    hasVerifiedDropInSlicer: false,
    alternativeSlicerNote:
      "Polaroid's 'Cura Installation Guide — Windows (V1.1)' targeted Cura 4.5.0 plus separate Polaroid printer and material profile files. UltiMaker Cura 5.14.0 is available today, but has NO built-in PlaySmart profile, those Polaroid profile files are no longer hosted officially, and its Custom FFF start/end G-code and PlaySmart temperatures are NOT verified. Verify G-code and temperatures from original Polaroid media or Denner UK before printing a Cura-sliced file.",
    boxContents: [
      "Polaroid PlaySmart printer (about 5 kg)",
      "1 kg Polaroid Universal PLA spool (1.75 mm)",
      "Polaroid Precise Filament Holder & Scale",
      "Clear PTFE filament guide tube",
      "Removable heated glass print bed",
      "Power cable",
      "SD card",
      "3 spare nozzles and small tools (Allen key)",
      "Quick Start Guide and User Guide",
    ],
    boxContentsSource: "Polaroid PlaySmart User Guide, pp. 5–6",
    serialLocation: "On a label on the underside (base) of the printer.",
    manual: {
      title: "Polaroid PlaySmart User Guide (Environmental Business Products Ltd, ©2019)",
      referenceUrl: "https://www.manualslib.com/manual/1592708/Polaroid-Playsmart.html",
      archivedCopyNote:
        "Original polaroid3d.com support links now redirect to Denner UK. Page references in lessons match the printed 29-page User Guide.",
    },
  },
  "modelsmart-250s": {
    id: "modelsmart-250s",
    name: "Polaroid ModelSmart 250S",
    shortName: "ModelSmart 250S",
    modelNumber: "PL-1000-00",
    verified: true,
    yearIntroduced: 2016,
    tagline: "A larger, heavy enclosed printer with a blue front door, a top touchscreen and auto bed levelling.",
    visualClues: [
      "Large enclosed cabinet with a full-height front door (blue trim on most units).",
      "Colour touchscreen on TOP of the printer, on the right-hand side.",
      "Filament cartridge holder screws onto the LEFT side with 4 screws and has an electrical cable.",
      "Removable UNHEATED glass bed held by magnets at the front.",
      "Uses clear sticky Z-Axis sheets on the glass bed.",
      "SD card slot and USB port are on the BACK. Heavy: needs two people to lift.",
    ],
    labelLocation:
      "The serial number (starting with PL-250-) is on the outer box or on the rear label of the printer. You can also tap Information on the top touchscreen.",
    labelSafety:
      "Do not lift or tilt the ModelSmart 250S on your own. Two people are required to move it. Read the rear label or the on-screen Information page instead.",
    specs: {
      // Manual lists 250(w) × 150(h) × 150(d); normalised here to X=width 250, Y=depth 150, Z=height 150.
      buildVolumeMm: { x: 250, y: 150, z: 150 },
      filamentDiameterMm: 1.75,
      nozzleDiameterMm: 0.4,
      heatedBed: false,
      bedSurface: "Removable unheated glass bed with double-sided adhesive Z-Axis sheets",
      levelling: "automatic",
      levellingSummary:
        "Auto calibration and auto bed levelling run automatically before each print. No manual corner screws to adjust.",
      layerHeightMicrons: { min: 50, max: 350 },
      speedMmS: { min: 20, max: 100, default: 50 },
    },
    supportedMaterials: [
      {
        name: "PLA",
        packaging: "Polaroid 750 g smart-chip PLA cartridge (1 cartridge included in the box)",
        colours: "Black, Blue, Green, Lime, Orange, Pink, Silver, White, Yellow (per original product specification).",
        notes: "Best choice for your first print. The chip tells the printer the material and remaining amount.",
      },
      {
        name: "Wood (P-Wood)",
        packaging: "Polaroid 750 g smart-chip Wood cartridge",
        colours: "Wood-tone composite.",
        notes: "Layer height and speed are fixed automatically by Polaroid Prep for Wood.",
      },
    ],
    unsupportedMaterialNote:
      "PETG, ABS, TPU and Nylon are NOT listed in the ModelSmart 250S User Guide (p. 27). Only PLA and Wood are verified. Do not load other materials.",
    acceptedModelFormats: [".stl"],
    printFileDescription:
      "A printer-ready file saved by Polaroid Prep onto the SD card (reported in independent reviews as .ebp). An SD card must ALWAYS be inserted, even when printing over USB. File names show only 8 characters on the LCD.",
    transferMethods: [
      "SD card in the rear slot (must always be inserted)",
      "USB cable to a Windows PC running Polaroid Prep (SD card still required)",
    ],
    officialSlicerName: "Polaroid Prep",
    officialSlicerStatus: "publisher-unavailable",
    hasVerifiedDropInSlicer: false,
    alternativeSlicerNote:
      "NO VERIFIED ALTERNATIVE SLICER. Cura and PrusaSlicer output standard G-code and cannot make Polaroid Prep print files or read the smart cartridge chip. Use your original Polaroid Prep installer or request it from Denner UK.",
    boxContents: [
      "Polaroid ModelSmart 250S printer (TWO adults to lift)",
      "Removable glass print bed",
      "Pack of clear double-sided Z-Axis sheets",
      "1 × Polaroid 750 g chipped PLA cartridge",
      "Left-side smart cartridge holder with cable and 4 screws",
      "24 V power adapter and power cable",
      "3 m USB cable and clear filament tube",
      "512 MB SD card",
      "Quick Start Guide and User Guide",
    ],
    boxContentsSource: "Polaroid ModelSmart 250S User Guide, pp. 4–6",
    serialLocation: "Rear rating label, outer box, or LCD > Information.",
    manual: {
      title: "Polaroid ModelSmart 250S User Guide (Environmental Business Products Ltd, 2016)",
      referenceUrl: "https://www.manualslib.com/manual/1175118/Polaroid-Modelsmart-250s.html",
      archivedCopyNote:
        "Original howpolaroidareyou.com links show 'Account Suspended' as of 2026-12-04. Page references match the 36-page User Guide.",
    },
  },
  "other-polaroid": {
    id: "other-polaroid",
    name: "Another Polaroid 3D printer",
    shortName: "Other Polaroid",
    modelNumber: null,
    verified: false,
    yearIntroduced: null,
    tagline: "Model-specific settings are not verified for this printer.",
    visualClues: [],
    labelLocation: "Check the rating label on the printer or its printed user guide.",
    labelSafety: "Switch off and unplug before moving any printer.",
    specs: {
      buildVolumeMm: null,
      filamentDiameterMm: null,
      nozzleDiameterMm: null,
      heatedBed: null,
      bedSurface: "NO VERIFIED INFORMATION",
      levelling: null,
      levellingSummary: "NO VERIFIED INFORMATION",
      layerHeightMicrons: null,
      speedMmS: null,
    },
    supportedMaterials: [],
    unsupportedMaterialNote:
      "NO VERIFIED INFORMATION. Check the printed manual for your exact model before buying or loading filament.",
    acceptedModelFormats: [],
    printFileDescription: "NO VERIFIED INFORMATION",
    transferMethods: [],
    officialSlicerName: "NO VERIFIED INFORMATION",
    officialSlicerStatus: "unverified",
    hasVerifiedDropInSlicer: false,
    alternativeSlicerNote: "NO VERIFIED INFORMATION — check the printed manual for your exact model.",
    boxContents: [],
    boxContentsSource: null,
    serialLocation: "NO VERIFIED INFORMATION",
    manual: null,
  },
  unsure: {
    id: "unsure",
    name: "Printer not identified yet",
    shortName: "Not identified",
    modelNumber: null,
    verified: false,
    yearIntroduced: null,
    tagline: "Use the printer wizard so we only show instructions that match your machine.",
    visualClues: [],
    labelLocation: "NO DATA AVAILABLE",
    labelSafety: null,
    specs: {
      buildVolumeMm: null,
      filamentDiameterMm: null,
      nozzleDiameterMm: null,
      heatedBed: null,
      bedSurface: "NO VERIFIED INFORMATION",
      levelling: null,
      levellingSummary: "NO VERIFIED INFORMATION",
      layerHeightMicrons: null,
      speedMmS: null,
    },
    supportedMaterials: [],
    unsupportedMaterialNote: "Identify your printer first.",
    acceptedModelFormats: [],
    printFileDescription: "NO VERIFIED INFORMATION",
    transferMethods: [],
    officialSlicerName: "NO VERIFIED INFORMATION",
    officialSlicerStatus: "unverified",
    hasVerifiedDropInSlicer: false,
    alternativeSlicerNote: "NO VERIFIED INFORMATION — identify your printer first.",
    boxContents: [],
    boxContentsSource: null,
    serialLocation: "NO VERIFIED INFORMATION",
    manual: null,
  },
};

export function isVerifiedPrinter(id: PrinterId | null | undefined): id is VerifiedPrinterId {
  return id === "playsmart" || id === "modelsmart-250s";
}

export function getPrinter(id: PrinterId | null | undefined): PrinterProfile {
  if (!id || !(id in PRINTERS)) return PRINTERS.unsure;
  return PRINTERS[id];
}

/** Geometry-only check: compares a bounding box against the documented maximum model size. */
export function fitsBuildVolume(
  printerId: PrinterId | null | undefined,
  sizeMm: { x: number; y: number; z: number },
): { fits: boolean; reason: string; withBrimFits?: boolean } | null {
  if (!isVerifiedPrinter(printerId)) return null;
  const max = PRINTERS[printerId].specs.buildVolumeMm!;
  const fits = sizeMm.x <= max.x && sizeMm.y <= max.y && sizeMm.z <= max.z;
  const over: string[] = [];
  if (sizeMm.x > max.x) over.push(`width ${sizeMm.x.toFixed(1)} mm > ${max.x} mm`);
  if (sizeMm.y > max.y) over.push(`depth ${sizeMm.y.toFixed(1)} mm > ${max.y} mm`);
  if (sizeMm.z > max.z) over.push(`height ${sizeMm.z.toFixed(1)} mm > ${max.z} mm`);

  if (printerId === "playsmart") {
    const withBrim =
      sizeMm.x + 10 <= max.x && sizeMm.y + 10 <= max.y && sizeMm.z <= max.z;
    return {
      fits,
      withBrimFits: withBrim,
      reason: fits
        ? withBrim
          ? "Fits inside the 120 × 120 × 120 mm PlaySmart space, including room for a 5 mm brim."
          : "Fits inside 120 × 120 × 120 mm, but is too close to the edges for a 5 mm brim (manual p. 25)."
        : `Too big for the PlaySmart: ${over.join(", ")}.`,
    };
  }

  return {
    fits,
    reason: fits
      ? "Fits inside the 250 × 150 × 150 mm ModelSmart 250S space (width × depth × height)."
      : `Too big for the ModelSmart 250S: ${over.join(", ")}.`,
  };
}
