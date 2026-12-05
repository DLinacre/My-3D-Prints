import type { PrinterId } from "./printers";
import { LAST_VERIFIED_DATE } from "./printers";

export type SoftwareCategory = "polaroid-slicer" | "slicer" | "modelling" | "driver";
export type Availability = "verified-download" | "web-app" | "publisher-unavailable";

export interface SoftwareItem {
  id: string;
  name: string;
  category: SoftwareCategory;
  whatItDoes: string;
  whyYouNeedIt: string;
  publisher: string;
  officialPageUrl: string;
  officialPageLabel: string;
  directWindowsX64Url: string | null;
  directWindowsX64MsiUrl?: string | null;
  directWindowsArm64Url?: string | null;
  checksumUrl?: string | null;
  legacyUrlChecked?: string;
  supportedWindows: string;
  windows11Verified: boolean | null;
  version: string | null;
  releaseDate: string | null;
  lastChecked: string;
  checksumStatus: string;
  signatureGuidance: string;
  accountNote: string;
  costNote: string;
  relevantPrinters: PrinterId[] | "all";
  printerCompatibility: Partial<Record<PrinterId, string>>;
  availability: Availability;
  beginnerPriority: "start-here" | "when-needed" | "later" | "blocked";
  installSteps: string[];
  sourceNote: string;
}

export const SOFTWARE_CATALOGUE: SoftwareItem[] = [
  {
    id: "polaroid-smartprep",
    name: "Polaroid SmartPrep",
    category: "polaroid-slicer",
    whatItDoes: "Turns an .stl 3D model into a G-code print file for the Polaroid PlaySmart.",
    whyYouNeedIt:
      "The PlaySmart cannot print an .stl file directly. It needs a prepared G-code file.",
    publisher: "Environmental Business Products Ltd (Polaroid 3D licensee — London operation closed April 2024)",
    officialPageUrl: "https://www.denner.group/uk#contact",
    officialPageLabel: "Contact Denner UK (current owner of EBP brands)",
    directWindowsX64Url: null,
    legacyUrlChecked: "https://www.polaroid3d.com/software/",
    supportedWindows: "Manual listed Windows 7, 8 and 10 only. Windows 11: NO VERIFIED INFORMATION.",
    windows11Verified: null,
    version: null,
    releaseDate: null,
    lastChecked: LAST_VERIFIED_DATE,
    checksumStatus: "NO DATA AVAILABLE — no official installer is currently published.",
    signatureGuidance:
      "If you have the original installer on your printer's bundled SD card, right-click it > Properties > Digital Signatures before running it. Do not run unsigned copies from download mirrors.",
    accountNote: "Originally required your printer serial number and email on polaroid3d.com. That form no longer exists.",
    costNote: "Was supplied free with the PlaySmart.",
    relevantPrinters: ["playsmart"],
    printerCompatibility: {
      playsmart: "Official PlaySmart slicer — currently unavailable from the publisher.",
    },
    availability: "publisher-unavailable",
    beginnerPriority: "blocked",
    installSteps: [
      "Check the SD card that came in the PlaySmart box. Some units shipped with the installer or ready-to-print sample files on the card — copy everything to your PC before changing anything.",
      "If you already have SmartPrep installed on another Windows PC you own, you can copy your own installation or installer — never download it from a mirror site.",
      "If you only have UltiMaker Cura 5.14.0, do NOT assume it is a drop-in replacement: Polaroid's V1.1 Cura guide was written for Cura 4.5.0 with extra Polaroid profile files. Contact Denner UK to request the official PlaySmart Cura profiles and verified start/end G-code before printing a Cura-sliced file.",
      "Do not use random serial numbers or third-party 'cracked' installers.",
    ],
    sourceNote:
      "Checked 2026-12-04: polaroid3d.com/software redirects to denner.group/uk, which displays 'Closure of the DEBP' (letter dated 18 April 2024) and has no 3D printer downloads.",
  },
  {
    id: "polaroid-prep",
    name: "Polaroid Prep (with Helpful Printer Driver)",
    category: "polaroid-slicer",
    whatItDoes:
      "Turns an .stl model into the ModelSmart 250S print file and includes the Polaroid Helpful Printer Driver for USB and cartridge-level reading.",
    whyYouNeedIt:
      "The ModelSmart 250S uses Polaroid's own print file format and automatic calibration. No verified third-party slicer profile exists for it.",
    publisher: "Environmental Business Products Ltd (Polaroid 3D licensee — London operation closed April 2024)",
    officialPageUrl: "https://www.denner.group/uk#contact",
    officialPageLabel: "Contact Denner UK (current owner of EBP brands)",
    directWindowsX64Url: null,
    legacyUrlChecked: "http://howpolaroidareyou.com/software",
    supportedWindows:
      "Original support pages listed Windows 7, 8 and 10. Windows 11: NO VERIFIED INFORMATION.",
    windows11Verified: null,
    version: null,
    releaseDate: null,
    lastChecked: LAST_VERIFIED_DATE,
    checksumStatus: "NO DATA AVAILABLE — no official installer is currently published.",
    signatureGuidance:
      "Check the original 512 MB SD card supplied with your printer first. Only run an installer from your own original media or directly from Denner/Polaroid support, and check Properties > Digital Signatures.",
    accountNote: "Originally required serial number (PL-250-...) and email. That download portal is suspended.",
    costNote: "Was supplied free with the ModelSmart 250S.",
    relevantPrinters: ["modelsmart-250s"],
    printerCompatibility: {
      "modelsmart-250s":
        "Official ModelSmart 250S slicer and driver — currently unavailable from the publisher.",
    },
    availability: "publisher-unavailable",
    beginnerPriority: "blocked",
    installSteps: [
      "Insert the original 512 MB SD card from your printer into your PC and check for a Polaroid Prep installer or pre-sliced test models.",
      "If a ready-to-print test file is on the SD card, keep the card inserted in the back of the printer and use LCD > Print to try your first test print without a PC.",
      "If you need Polaroid Prep, contact Denner UK with your serial number and proof of purchase and ask for the official Windows installer.",
      "If Windows 11 blocks an old installer or driver, do not disable Windows security. Ask Denner UK whether Windows 11 is supported.",
    ],
    sourceNote:
      "Checked 2026-12-04: howpolaroidareyou.com/software returns 'Account Suspended'; polaroid3d.com redirects to Denner UK with the April 2024 DEBP closure letter.",
  },
  {
    id: "ultimaker-cura",
    name: "UltiMaker Cura",
    category: "slicer",
    whatItDoes:
      "Free, open-source slicing software. Slices an .stl, .obj or .3mf model into thin layers and saves a G-code file.",
    whyYouNeedIt:
      "Only needed if your original SD card has no sample print and you want to slice your own model. Polaroid documented Cura historically — but Cura 5.14.0 is NOT yet verified end-to-end for the PlaySmart.",
    publisher: "UltiMaker B.V.",
    officialPageUrl: "https://ultimaker.com/software/ultimaker-cura/",
    officialPageLabel: "UltiMaker Cura official download page",
    directWindowsX64Url:
      "https://github.com/Ultimaker/Cura/releases/download/5.14.0/UltiMaker-Cura-5.14.0-win64-X64.exe",
    directWindowsX64MsiUrl:
      "https://github.com/Ultimaker/Cura/releases/download/5.14.0/UltiMaker-Cura-5.14.0-win64-X64.msi",
    directWindowsArm64Url:
      "https://github.com/Ultimaker/Cura/releases/download/5.14.0/UltiMaker-Cura-5.14.0-win64-ARM64.exe",
    supportedWindows: "64-bit Windows 10 and Windows 11 (x64 and ARM64 builds).",
    windows11Verified: true,
    version: "5.14.0",
    releaseDate: "2026-11-05",
    lastChecked: LAST_VERIFIED_DATE,
    checksumStatus:
      "No published SHA-256 file for the Windows EXE/MSI on the GitHub release page (only Linux AppImage .asc signature is published).",
    signatureGuidance:
      "After downloading, right-click the file > Properties > Digital Signatures and confirm the signer is UltiMaker. If there is no valid signature, delete the file and download again from UltiMaker.",
    accountNote: "No account required — click Skip on the sign-in screen.",
    costNote: "Free and open source (LGPL). Cura Enterprise is optional and not needed.",
    relevantPrinters: ["playsmart"],
    printerCompatibility: {
      playsmart:
        "Download verified; PlaySmart setup NOT verified end-to-end. Polaroid's Cura Installation Guide V1.1 targeted Cura 4.5.0 plus extra Polaroid printer/material profile files. Cura 5.14.0 has no Polaroid profiles, and its generic Custom FFF start/end G-code and PlaySmart temperatures are UNVERIFIED. Check /first-print before slicing.",
      "modelsmart-250s":
        "NO VERIFIED INFORMATION — Cura outputs standard G-code, while the ModelSmart 250S expects Polaroid Prep files. Do not use Cura for the 250S.",
      "other-polaroid": "NO VERIFIED INFORMATION.",
    },
    availability: "verified-download",
    beginnerPriority: "when-needed",
    installSteps: [
      "First check your original PlaySmart SD card on the First Print page — a genuine ready-made sample file needs no slicer at all.",
      "Download the Windows x64 EXE (most Windows 11 PCs are x64). Choose ARM64 only if Settings > System > About says ARM-based processor.",
      "Right-click the installer > Properties > Digital Signatures and confirm UltiMaker, then run it. Click Skip when Cura offers an account.",
      "Know the version gap: Polaroid's Cura Installation Guide V1.1 was written for Cura 4.5.0 and separate Polaroid profile files that are no longer hosted officially. Menus in Cura 5.14.0 look different.",
      "If adding a Custom FFF Printer in Cura 5.14.0 (Add a non-networked printer > Custom > Custom FFF Printer), only Polaroid's machine dimensions are verified: 120 × 120 × 120 mm, Heated Bed ticked, 1.75 mm filament.",
      "STOP before printing: do NOT print with Cura's default Custom FFF start/end G-code or guessed temperatures. Verify PlaySmart start/end G-code and material temperatures from original Polaroid profiles/media or Denner UK first (see First Print).",
    ],
    sourceNote:
      "Software download verified via official Ultimaker/Cura GitHub release 5.14.0 (published 2026-11-05) and ultimaker.com. Cura 5.14.0 definition tree contains no Polaroid files. Polaroid Cura Installation Guide V1.1 targets Cura 4.5.0; PlaySmart start/end G-code and temperatures in Cura 5.14.0 remain UNVERIFIED.",
  },
  {
    id: "tinkercad",
    name: "Autodesk Tinkercad",
    category: "modelling",
    whatItDoes:
      "A free 3D design tool that runs in your web browser. Combine simple blocks and cylinders, or cut shapes with 'holes', then export .STL or .OBJ.",
    whyYouNeedIt:
      "The easiest way for a complete beginner to design a phone stand, cable organiser or the decorative learning model. Nothing to install.",
    publisher: "Autodesk, Inc.",
    officialPageUrl: "https://www.tinkercad.com/",
    officialPageLabel: "Open Tinkercad in your browser",
    directWindowsX64Url: null,
    supportedWindows:
      "Windows 10 and Windows 11 in Microsoft Edge (Chromium) or Google Chrome 50+ with WebGL. Needs a screen at least 864 px wide.",
    windows11Verified: true,
    version: "Web app (always current; no installer version)",
    releaseDate: null,
    lastChecked: LAST_VERIFIED_DATE,
    checksumStatus: "Not applicable — runs in the browser; there is NO official Windows EXE.",
    signatureGuidance:
      "Only use tinkercad.com. Autodesk does not publish a Tinkercad desktop installer — avoid third-party 'Tinkercad EXE' wrappers.",
    accountNote: "Requires a free Autodesk account to save designs in Tinkercad's cloud.",
    costNote: "Free for everyone. No paid tier.",
    relevantPrinters: "all",
    printerCompatibility: {
      playsmart: "Exports .STL, which you can preview here and slice for the PlaySmart.",
      "modelsmart-250s": "Exports .STL, which Polaroid Prep imports.",
    },
    availability: "web-app",
    beginnerPriority: "start-here",
    installSteps: [
      "Open https://www.tinkercad.com in Microsoft Edge or Google Chrome on your Windows 11 PC.",
      "Choose Sign up for free (or Log in if you already have an Autodesk account).",
      "Select 3D Design > Create, then follow Lesson 8 or My First Project in My 3D Prints.",
      "When finished, click Export > .STL and save it into Documents\\My 3D Prints\\01 Original Designs.",
    ],
    sourceNote:
      "Verified against Autodesk Tinkercad Help Center technical requirements (Windows 10/11, Edge Chromium, WebGL, 864 px minimum viewport).",
  },
  {
    id: "blender",
    name: "Blender",
    category: "modelling",
    whatItDoes:
      "A powerful free, open-source 3D creation programme for modelling, sculpting and animation. Exports STL/OBJ/3MF.",
    whyYouNeedIt:
      "Optional later step for organic or artistic shapes. Much harder than Tinkercad — not needed for your first print.",
    publisher: "Blender Foundation",
    officialPageUrl: "https://www.blender.org/download/",
    officialPageLabel: "Blender official download page",
    directWindowsX64Url:
      "https://www.blender.org/download/release/Blender5.3/blender-5.3.0-windows-x64.msi/",
    directWindowsArm64Url:
      "https://www.blender.org/download/release/Blender5.3/blender-5.3.0-windows-arm64.msi/",
    checksumUrl: "https://download.blender.org/release/Blender5.3/blender-5.3.0.sha256",
    supportedWindows: "Windows 11, 10 and 8.1 (64-bit x64, plus Windows on Arm build).",
    windows11Verified: true,
    version: "5.3.0",
    releaseDate: "2026-11-10",
    lastChecked: LAST_VERIFIED_DATE,
    checksumStatus: "Published SHA-256 and MD5 checksum files available on download.blender.org.",
    signatureGuidance:
      "Verify SHA-256 with: Get-FileHash .\\blender-5.3.0-windows-x64.msi -Algorithm SHA256 in PowerShell and compare with blender-5.3.0.sha256. Also check the MSI digital signature (Stichting Blender Foundation).",
    accountNote: "No account required. Optional donations on the page can be dismissed.",
    costNote: "Free and open source (GPL), forever.",
    relevantPrinters: "all",
    printerCompatibility: {
      playsmart: "Modelling tool only — exports meshes; does not control the printer.",
      "modelsmart-250s": "Modelling tool only — exports .STL for Polaroid Prep.",
    },
    availability: "verified-download",
    beginnerPriority: "later",
    installSteps: [
      "Finish Tinkercad lessons first — Blender has a steep learning curve.",
      "Download the Windows x64 Installer (.msi) from blender.org.",
      "Optionally check its SHA-256 hash against the publisher's .sha256 file.",
      "Double-click the .msi and follow the Windows installer prompts.",
    ],
    sourceNote: "Verified directly on blender.org/download on 2026-12-04 (v5.3.0, released 10 Nov 2026).",
  },
  {
    id: "freecad",
    name: "FreeCAD",
    category: "modelling",
    whatItDoes:
      "Free, open-source precise engineering CAD. Draw exact measurements for brackets, boxes and parts that must fit real objects.",
    whyYouNeedIt:
      "Optional later step when you outgrow Tinkercad and need exact parametric measurements.",
    publisher: "The FreeCAD Project Association / FreeCAD contributors",
    officialPageUrl: "https://github.com/FreeCAD/FreeCAD/releases/tag/26.3",
    officialPageLabel: "FreeCAD 26.3 official GitHub release",
    directWindowsX64Url:
      "https://github.com/FreeCAD/FreeCAD/releases/download/26.3/FreeCAD_26.3-Windows-x86_64-installer.exe",
    supportedWindows: "64-bit Windows 10 and Windows 11 (x86_64 installer).",
    windows11Verified: true,
    version: "26.3",
    releaseDate: "2026-12-03",
    lastChecked: LAST_VERIFIED_DATE,
    checksumStatus:
      "No separate SHA-256 checksum asset published on the 26.3 GitHub release page.",
    signatureGuidance:
      "Check Properties > Digital Signatures after download. Windows SmartScreen may warn for open-source installers that are not code-signed; only proceed if downloaded directly from github.com/FreeCAD/FreeCAD.",
    accountNote: "No account required.",
    costNote: "Free and open source (LGPL).",
    relevantPrinters: "all",
    printerCompatibility: {
      playsmart: "Modelling tool only — export .STL from the Mesh Design workbench.",
      "modelsmart-250s": "Modelling tool only — export .STL for Polaroid Prep.",
    },
    availability: "verified-download",
    beginnerPriority: "later",
    installSteps: [
      "Learn Tinkercad first unless you specifically need exact mechanical drawings.",
      "Download FreeCAD_26.3-Windows-x86_64-installer.exe from the official FreeCAD GitHub release.",
      "Run the installer and approve Windows prompts only for the genuine FreeCAD installer.",
    ],
    sourceNote: "Verified via official FreeCAD/FreeCAD GitHub release 26.3 (published 2026-12-03).",
  },
  {
    id: "prusaslicer",
    name: "PrusaSlicer",
    category: "slicer",
    whatItDoes: "Another well-known free, open-source slicer made by Prusa Research.",
    whyYouNeedIt:
      "You do NOT need it right now. There is no verified Polaroid printer profile for your machine.",
    publisher: "Prusa Research a.s.",
    officialPageUrl: "https://github.com/prusa3d/PrusaSlicer/releases/tag/version_2.9.7",
    officialPageLabel: "PrusaSlicer 2.9.7 official GitHub release",
    directWindowsX64Url:
      "https://github.com/prusa3d/PrusaSlicer/releases/download/version_2.9.7/PrusaSlicer-2.9.7-setup.exe",
    supportedWindows: "64-bit Windows 10 and Windows 11.",
    windows11Verified: true,
    version: "2.9.7",
    releaseDate: "2026-11-02",
    lastChecked: LAST_VERIFIED_DATE,
    checksumStatus: "No separate SHA-256 checksum asset published on the GitHub release page.",
    signatureGuidance: "Check Properties > Digital Signatures for Prusa Research before running.",
    accountNote: "No account required.",
    costNote: "Free and open source (AGPL).",
    relevantPrinters: ["playsmart", "modelsmart-250s", "other-polaroid"],
    printerCompatibility: {
      playsmart:
        "NO VERIFIED PROFILE — use an original SD-card sample print or original SmartPrep. Cura 5.14.0 also lacks verified PlaySmart G-code/profiles (Polaroid's V1.1 guide was for Cura 4.5.0).",
      "modelsmart-250s": "NO VERIFIED PROFILE — not compatible with Polaroid Prep's file workflow.",
      "other-polaroid": "NO VERIFIED INFORMATION.",
    },
    availability: "verified-download",
    beginnerPriority: "later",
    installSteps: [
      "Skip this for now — installing two slicers makes learning harder.",
      "Only consider PrusaSlicer in future if a verified printer profile becomes available for your machine.",
    ],
    sourceNote:
      "Listed for completeness so you are not sent to unofficial mirrors when searching for slicers. Verified on official prusa3d/PrusaSlicer GitHub release 2.9.7.",
  },
];

export function getSoftwareForPrinter(printerId: PrinterId | null): SoftwareItem[] {
  if (!printerId) return [];
  return SOFTWARE_CATALOGUE.filter((item) => {
    if (item.relevantPrinters === "all") return true;
    return item.relevantPrinters.includes(printerId);
  });
}

export const GENERAL_MODELLING_SOFTWARE = SOFTWARE_CATALOGUE.filter(
  (item) => item.relevantPrinters === "all" && item.beginnerPriority !== "later",
);
