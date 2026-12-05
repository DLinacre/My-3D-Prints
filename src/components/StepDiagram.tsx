"use client";

import { useId } from "react";
import type { DiagramKind } from "@/data/lessons";

export interface DiagramMeta {
  caption: string;
  legend: string[];
}

export const DIAGRAM_META: Record<DiagramKind, DiagramMeta> = {
  "anatomy-general": {
    caption: "The five parts found on most home 3D printers.",
    legend: ["Filament spool — plastic thread", "Guide tube — keeps filament straight", "Print head & hot nozzle", "Glass print bed", "Control screen"],
  },
  "anatomy-playsmart": {
    caption: "Labelled view of the Polaroid PlaySmart (front and right side).",
    legend: ["PTFE guide tube", "Extruder feeder levers", "Print head & 0.4 mm nozzle", "Heated glass bed (moves up/down)", "Front touchscreen (LCD)", "Precise Filament Holder & Scale (on the RIGHT)"],
  },
  "anatomy-250s": {
    caption: "Labelled view of the Polaroid ModelSmart 250S.",
    legend: ["Smart cartridge holder (on the LEFT)", "Filament tube", "Top-right touchscreen", "Front door — keep closed while printing", "Print head & nozzle inside", "Removable UNHEATED glass bed on magnets"],
  },
  "layers-fdm": {
    caption: "How FDM printing stacks thin layers from bottom to top.",
    legend: ["Hot nozzle lays a thin line of melted plastic", "Each new layer bonds to the one below", "Finished solid object built from ~0.2 mm layers"],
  },
  "filament-path": {
    caption: "The journey of filament from spool to nozzle.",
    legend: ["1.75 mm filament unwinds from spool", "Motor gears grip and push it down", "Heater melts plastic (burns skin)", "0.4 mm nozzle opening — NEVER touch when hot"],
  },
  "safe-table": {
    caption: "Where to place your printer safely.",
    legend: ["Flat, sturdy table — no wobble", "Easy-to-reach wall socket", "Fresh air ventilation", "Keep away from water, curtains and draughts"],
  },
  "box-playsmart": {
    caption: "PlaySmart box contents (User Guide p. 5).",
    legend: ["PlaySmart printer (5 kg)", "Precise Filament Holder & Scale", "1 kg Polaroid PLA spool", "Heated glass bed & power cable", "PTFE tube, SD card & 3 spare nozzles"],
  },
  "box-250s": {
    caption: "ModelSmart 250S box contents — use TWO people to lift.",
    legend: ["ModelSmart 250S — TWO people to lift", "Glass bed & Z-Axis sticky sheets", "750 g PLA smart cartridge", "Left-side holder + 4 screws", "24 V power adapter, 3 m USB & 512 MB SD card"],
  },
  "serial-base": {
    caption: "PlaySmart serial number is on the underside — unplug first.",
    legend: ["Switch OFF and unplug power first", "Carefully tip or lift (5 kg)", "Photograph the base serial label"],
  },
  "serial-rear": {
    caption: "ModelSmart 250S serial number — never lift it alone.",
    legend: ["Rear rating label starts with PL-250-", "Also printed on the outer box", "Or tap Information on the top LCD"],
  },
  "blue-tape": {
    caption: "Remove all blue transport tape from the PlaySmart bed.",
    legend: ["Blue tape on the heated bed", "Peel every piece off before switching on", "Check nothing is left underneath the bed"],
  },
  "ptfe-connect": {
    caption: "Push both ends of the clear PTFE tube fully home.",
    legend: ["Top end into print head push-fitting", "Bottom end into extruder feeder", "Tug very gently to check it is seated"],
  },
  "power-back": {
    caption: "Power socket and on/off switch on the back of the printer.",
    legend: ["Firm power plug connection at the back", "Rocker ON/OFF switch (I = on, O = off)", "Wall socket kept within easy reach"],
  },
  "glass-bed-insert": {
    caption: "Slide the 250S glass bed under the rear ridge first, then onto the magnets.",
    legend: ["Angle the back edge under the metal ridge", "Lower gently onto the two front magnets", "Glass sits flat — nothing trapped underneath"],
  },
  "holder-left": {
    caption: "Attach the 250S smart cartridge holder on the LEFT side.",
    legend: ["Plug cable into back of holder", "Holder mounts on the LEFT side", "4 crosshead screws — hand-tighten only"],
  },
  "scale-right": {
    caption: "PlaySmart filament scale sits on the RIGHT of the printer.",
    legend: ["Spool sits flat on the scale", "Scale weighs remaining grams", "Right-hand side, tube path stays smooth"],
  },
  "lcd-welcome": {
    caption: "Follow the printer's touchscreen menu one button at a time.",
    legend: ["Tap the named button on screen", "Wi-Fi / app can be skipped for now", "Wait for Ready / Main Menu"],
  },
  "pla-petg": {
    caption: "PLA is easiest for beginners; PETG and P-Wood come later (PlaySmart).",
    legend: ["PLA — start here (easiest, low shrinkage)", "PETG — tougher, can string (PlaySmart only)", "P-Wood — wood-filled, abrasive (leave for later)"],
  },
  "diameter-175": {
    caption: "Always buy 1.75 mm filament — NOT 2.85 mm.",
    legend: ["1.75 mm — fits both Polaroid printers", "2.85 mm (3 mm) — TOO THICK, will not fit"],
  },
  "cartridge-chip": {
    caption: "Polaroid 750 g smart cartridge with electronic chip (ModelSmart 250S).",
    legend: ["750 g PLA or Wood ONLY", "Chip tells printer material & grams left", "Red transport plug removed before loading"],
  },
  "cut-angle": {
    caption: "Snip the filament tip to a slant so it slides in easily.",
    legend: ["Cut tip at roughly 45°", "Hold the loose end so spool cannot tangle", "Keep filament straight while feeding"],
  },
  "load-levers": {
    caption: "PlaySmart: squeeze the extruder levers and feed 2 cm into the tube.",
    legend: ["Squeeze side levers gently together", "Push filament UP from underneath", "Stop when ~2 cm shows in clear tube"],
  },
  "lcd-load": {
    caption: "PlaySmart LCD: Filament → Load → 10mm more → Confirm.",
    legend: ["Tap Filament at the bottom", "Tap Load and wait for heating", "Tap 10mm more until clean plastic flows, then Confirm"],
  },
  "lcd-unload": {
    caption: "PlaySmart LCD: Filament → Unload → Finish.",
    legend: ["Tap Filament then Unload", "Wait for automatic retraction", "Tap Finish, squeeze levers and pull gently"],
  },
  "cartridge-insert": {
    caption: "250S: click cartridge onto left holder, trim 5 cm, feed tube.",
    legend: ["Remove red plug from cartridge side", "Push onto holder until it clicks", "Cut off first 5 cm and push through tube"],
  },
  "change-filament-250s": {
    caption: "250S top LCD: Main Menu → Change Filament → Continue.",
    legend: ["Tap Change Filament on Main Menu", "Answer No on first load (Yes if replacing)", "Hold gentle pressure and tap Continue"],
  },
  "clean-glass": {
    caption: "Clean, cool glass gives the first layer a strong grip.",
    legend: ["Wait until bed is completely cool", "Warm water or glass cleaner on a cloth", "Dry fully and avoid finger grease"],
  },
  "zaxis-sheet": {
    caption: "Apply a Z-Axis sheet slowly from one edge (ModelSmart 250S).",
    legend: ["Peel 'this side down' backing", "Smooth onto clean glass, avoid bubbles", "Peel top film & print within 15 minutes"],
  },
  "level-nuts": {
    caption: "PlaySmart bed levelling: two nuts under each corner + 80 gsm paper.",
    legend: ["Loosen lower Screw Nut first (2–3 mm gap)", "Anti-clockwise Levelling Nut = WIDER gap", "Clockwise Levelling Nut = NARROWER gap", "Lock Screw Nut back up afterwards"],
  },
  "calibrate-paper": {
    caption: "PlaySmart Print Bed Calibration — nozzle below 50°C, slight paper drag.",
    legend: ["Nozzle MUST be below 50°C", "Slide 80 gsm paper under nozzle", "Use 0.1 mm arrows until paper drags slightly"],
  },
  "auto-level": {
    caption: "ModelSmart 250S levels and calibrates itself before each print.",
    legend: ["No manual corner screws to adjust", "Print head probes automatically", "Just keep glass seated flat on magnets"],
  },
  "official-download": {
    caption: "Use the publisher's real website — avoid advert download buttons.",
    legend: ["Check the web address (e.g. ultimaker.com, github.com/Ultimaker)", "Pick Windows x64 unless your PC says ARM", "Check Properties → Digital Signatures"],
  },
  "sd-check": {
    caption: "Check the original SD card that came in your printer's box.",
    legend: ["Put card into PC card reader", "Copy original files to your PC BEFORE formatting anything", "Look for installer or ready-made test print"],
  },
  "cura-custom": {
    caption: "Cura Custom FFF Printer settings from Polaroid's PlaySmart guide.",
    legend: ["X = 120 mm, Y = 120 mm, Z = 120 mm", "Heated Bed = ticked", "Extruder 1 material diameter = 1.75 mm", "Material profiles: NO official download currently"],
  },
  "stl-triangles": {
    caption: "An STL file stores only the outer skin as tiny triangles.",
    legend: ["Thousands of triangles describe the surface", "No colour, no temperatures inside STL", "Slicer turns the skin into layers"],
  },
  "model-website": {
    caption: "Choose simple, tested beginner models from real model libraries.",
    legend: ["Search 'easy phone stand no supports'", "Check photos of other people's prints ('Makes')", "Use the model page's real Download button — not an advert"],
  },
  "download-zip": {
    caption: "Right-click a .zip download and choose Extract All in Windows.",
    legend: ["Downloaded .zip archive in Downloads folder", "Right-click → Extract All", "Open extracted folder to find the .stl file"],
  },
  "import-library": {
    caption: "Import your .stl, .3mf or .obj into My 3D Prints.",
    legend: ["Tap New Project", "Choose your model file", "Preview, measure and save notes locally"],
  },
  "tinkercad-workplane": {
    caption: "Tinkercad editor: blue grid = print bed, shapes on the right.",
    legend: ["Basic Shapes panel on the right", "Blue Workplane grid (1 square = 1 mm)", "White handles resize; black cone lifts/lowers"],
  },
  "solid-hole": {
    caption: "Solid shapes add plastic; striped Hole shapes cut it away.",
    legend: ["Solid shape (adds material)", "Hole shape (striped — cuts material)", "Overlap them where you want the cut"],
  },
  "align-group": {
    caption: "Align centres (L), then Group (Ctrl+G) to make one solid piece.",
    legend: ["Select both shapes (Ctrl+A)", "Click middle black Align dots to centre", "Group (Ctrl+G) actually cuts the hole"],
  },
  "export-stl": {
    caption: "Tinkercad Export → choose .STL for 3D printing.",
    legend: ["Select only the part you want", "Click Export at top right", "Click .STL under 'For 3D Print'"],
  },
  "slicer-pipeline": {
    caption: "The whole journey: Design/Download → Slice → Transfer → Print.",
    legend: ["1. STL model (the shape)", "2. Slicer (cuts into layers + settings)", "3. Print file on SD card / USB", "4. Printer builds layers"],
  },
  "place-on-bed": {
    caption: "Model must sit flat on the virtual print bed with zero gap.",
    legend: ["Flat bottom touching bed grid", "Inside the printable box (not grey/outside)", "Leave 5 mm margin if using a brim"],
  },
  "layer-height": {
    caption: "Layer height: thinner = smoother & slower; 0.20 mm is the sweet spot.",
    legend: ["0.10 mm — finer detail, ~2× longer", "0.20 mm — Normal default, start here", "0.30 mm — faster, more visible ridges"],
  },
  "infill": {
    caption: "Solid outer walls + top/bottom skins, with a light grid inside.",
    legend: ["Solid outer wall (shell)", "Solid top and bottom layers", "~15% grid infill inside saves plastic & time"],
  },
  "supports": {
    caption: "Overhangs steeper than ~30–45° need temporary support scaffolding.",
    legend: ["Overhang floating over empty air", "Support scaffolding built from the bed", "Snaps off by hand after printing"],
  },
  "brim": {
    caption: "A brim adds a flat single-layer rim around the base for extra grip.",
    legend: ["Object base", "5 mm brim attached to first layer", "Stops corners lifting (warping); peels off after"],
  },
  "spool-label-temp": {
    caption: "Match the material setting to your loaded spool. Never guess temperatures.",
    legend: ["Read the spool's printed temperature range", "Select PLA in slicer when PLA is loaded", "Wrong material profile = clogs or warping"],
  },
  "save-gcode": {
    caption: "Save the sliced print file onto your SD card or USB stick.",
    legend: ["Check time & grams estimate", "Short, clear file name (max 8 chars on 250S)", "Eject safely in Windows before removing card"],
  },
  "sd-insert-front": {
    caption: "PlaySmart front slots: SD card metal contacts face UP.",
    legend: ["Front SD card slot — contacts UP", "Front USB flash drive port", "Then tap New Print on LCD"],
  },
  "sd-insert-back": {
    caption: "ModelSmart 250S rear SD card slot must always have a card inserted.",
    legend: ["SD card slot on the BACK", "Must stay inserted even over USB", "USB-B port for PC cable beside it"],
  },
  "first-layer": {
    caption: "Watch the first layer: smooth, touching lines that stay stuck.",
    legend: ["GOOD: slightly flattened, touching lines", "TOO HIGH: round loose strings, gaps", "TOO LOW: scraped thin film or nothing comes out"],
  },
  "monitor-print": {
    caption: "Check progress regularly from a distance — hands out of moving parts.",
    legend: ["Progress bar / percentage on LCD", "Step back between checks — ventilate the room", "Keep fingers, hair, children and pets away"],
  },
  "pause-print": {
    caption: "Pause/Cancel takes a few seconds to finish queued moves — then stays hot.",
    legend: ["Tap Pause or Cancel on screen", "Head finishes last few moves & parks", "Nozzle & bed stay HOT — wait before reaching in"],
  },
  "cool-bed": {
    caption: "Let the PlaySmart bed cool to room temperature — prints release themselves.",
    legend: ["Check bed °C on the LCD", "Wait until cool to the touch", "Cooling plastic shrinks slightly and lets go"],
  },
  "lift-print": {
    caption: "Lift the cooled object gently by hand and peel off the brim.",
    legend: ["Gentle finger lift once cool", "Peel brim rim away from base", "Avoid sharp tools against glass"],
  },
  "peel-sheet": {
    caption: "250S removal: peel Z-Axis sheet off glass first, then peel print off sheet.",
    legend: ["Lift glass out of printer", "Peel sticky sheet off glass", "Flex sheet gently to release your object"],
  },
  "wipe-exterior": {
    caption: "Switch off first; wipe outside with a slightly damp cloth.",
    legend: ["Power OFF before cleaning", "Lightly damp cloth — never dripping", "Be gentle on the touchscreen"],
  },
  "nozzle-care": {
    caption: "Check under the cooled print head for leftover plastic blobs.",
    legend: ["Let nozzle cool completely", "Remove loose strands carefully", "Never open electrical covers"],
  },
  "trouble-extrude": {
    caption: "Free a feed jam: push collar down, lift tube up, run Load with gentle pressure.",
    legend: ["Push small push-fitting ring DOWN", "Pull clear tube UP gently", "Run Load / Preheat & feed gently by hand"],
  },
  "trouble-unload": {
    caption: "Stuck unload: at most 2 gentle pulls, then Load to loosen, then Unload again.",
    legend: ["Remove top tube first", "Try Unload while gently pulling (max 2×)", "If stuck, Load a little to loosen, then Unload"],
  },
  "trouble-first-layer": {
    caption: "One side squashed and one side loose means an unlevel bed.",
    legend: ["Squashed / scraped side (too close)", "Gappy / round side (too far)", "Re-run Bed Levelling or reseat glass flat"],
  },
  "trouble-warp": {
    caption: "Warped corners lift away from the bed as plastic cools and shrinks.",
    legend: ["Lifted corner = warping", "Clean bed + PLA selected + Brim ON", "Keep away from open windows / fans"],
  },
  "trouble-knock": {
    caption: "Knocking during printing means the feeder gear is slipping.",
    legend: ["Check spool is not tangled", "Unload, snip tip at an angle, reload", "Check nozzle is not scraping bed"],
  },
  "trouble-bed-heat": {
    caption: "PlaySmart cold bed fix: power OFF, reseat bed cable after 30 seconds.",
    legend: ["Switch OFF at the back first", "Disconnect bed cable for 30+ seconds", "Reconnect firmly and power on"],
  },
  "trouble-spaghetti": {
    caption: "Loose 'spaghetti' strands mean the object came unstuck — Cancel the print.",
    legend: ["Object detached from bed", "Loose plastic building on nozzle", "Tap Cancel and wait to cool before cleaning"],
  },
  "trouble-support": {
    caption: "Remove supports and smooth brim edges safely.",
    legend: ["Snap supports off with fingers/pliers", "File brim edge with fine sandpaper", "If using a knife, cut AWAY from your body"],
  },
  "grinder-parts": {
    caption: "Decorative two-part model: smooth cup + smooth lid. NO teeth, NOT for food/herbs.",
    legend: ["Bottom cup: 56 mm wide, 18 mm tall, 4 mm walls", "Smooth hollow inside — NO grinding teeth", "Lid rests on top — decorative desk pot only"],
  },
  "grinder-lid": {
    caption: "Lid geometry: 56 mm top disc + 47 mm locating ring inside a 48 mm opening.",
    legend: ["56 mm flat top disc (4 mm thick)", "47 mm outer locating ring (3 mm wall)", "0.5 mm clearance per side so it slips on easily"],
  },
  "phone-stand-shape": {
    caption: "Phone stand: flat base, sloped wedge back and front lip with cable gap.",
    legend: ["70 × 80 mm stable base", "Sloped backrest holds viewing angle", "Front lip with 20 mm charging plug gap"],
  },
  "cable-organiser-shape": {
    caption: "Cable organiser: solid 6 mm base with five 6 mm open-top slots.",
    legend: ["80 × 24 mm block, 14 mm tall", "Five 6 mm slots hold cable bodies", "Prints flat with NO supports"],
  },
  "parcel-waiting": {
    caption: "Expected printer — NOT confirmed until you check the real machine's label and features.",
    legend: ["Box on the way (or collection day booked)", "EXPECTED — loading & printing lessons stay locked", "On arrival: unplug, check PL-1001-00 base label + front screen + right scale"],
  },
  "spool-look": {
    caption: "What a 1.75 mm PLA filament spool looks like (250S uses a chipped 750 g cartridge instead).",
    legend: ["Round reel of thin 1.75 mm plastic thread", "Label says PLA + 1.75 mm + maker's temp range", "Loose end tucked in so it cannot tangle", "Keep spare spools sealed and dry"],
  },
  "pc-prep": {
    caption: "Get your Windows PC ready while you wait — no printer needed.",
    legend: ["Settings > System > About: check x64 vs ARM", "Keep at least 5 GB free disk space", "Built-in SD reader or a simple USB SD reader", "Create a 'My 3D Prints' folder in Documents"],
  },
  "dont-buy-yet": {
    caption: "Save your money: what NOT to buy or install before your printer arrives.",
    legend: ["NO extra filament, nozzles or enclosures yet", "NO 'SmartPrep' from mirror/download sites", "NO 2.85 mm filament, ABS or TPU", "NO forum start G-code or temperature guesses"],
  },
  "airflow-distance": {
    caption: "Even PLA releases invisible particles and vapours — ventilate and keep your distance (HSE RR1146 / NIOSH 2024-103).",
    legend: ["Fresh-air ventilation in the room", "Watch the first layer go down", "Step back — don't sit beside it all print", "Keep children, pets & asthma sufferers away"],
  },
  "cura-version-gap": {
    caption: "Available download ≠ verified printer setup: Polaroid's V1.1 guide targeted Cura 4.5.0.",
    legend: ["Today: Cura 5.14.0 from UltiMaker (verified download)", "Polaroid V1.1 guide: written for Cura 4.5.0", "Missing: official Polaroid printer & material profiles", "UNVERIFIED: Custom FFF start/end G-code & temps"],
  },
  "sd-sample-file": {
    caption: "Look for a ready-to-print file (.gcode) on the original SD card — not an .stl design.",
    legend: ["Copy the whole card to your PC first", "Ready-to-print: .gcode (PlaySmart) — needs no slicer", "Design only: .stl — still needs a verified slicer profile", "Never format the original card"],
  },
};

export function getDiagramMeta(kind: DiagramKind): DiagramMeta {
  return (
    DIAGRAM_META[kind] ?? {
      caption: "Illustrated step diagram",
      legend: [{ n: 1, text: "Follow the simple instruction on this screen." }],
    }
  );
}

interface StepDiagramProps {
  kind: DiagramKind;
  replayKey?: number;
  className?: string;
}

// Palette via CSS variables so both graphite and light themes stay crisp.
const C = {
  accent: "var(--accent)",
  amber: "var(--amber)",
  sky: "var(--sky)",
  rose: "var(--rose)",
  success: "var(--success)",
  text: "var(--text)",
  muted: "var(--muted)",
  surface: "var(--surface)",
  elevated: "var(--elevated)",
  border: "var(--border-strong)",
  bg: "var(--bg)",
};

function Marker({ x, y, n, tone = C.accent }: { x: number; y: number; n: number | string; tone?: string }) {
  return (
    <g className="pulse-target">
      <circle cx={x} cy={y} r={14} fill={C.bg} stroke={tone} strokeWidth={2.5} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill={tone}>
        {n}
      </text>
    </g>
  );
}

function Arrow({
  d,
  tone = C.accent,
  flow = false,
  width = 3,
}: {
  d: string;
  tone?: string;
  flow?: boolean;
  width?: number;
}) {
  const id = `arr-${tone.replace(/[^a-z]/gi, "")}`;
  return (
    <>
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill={tone} />
        </marker>
      </defs>
      <path
        d={d}
        fill="none"
        stroke={tone}
        strokeWidth={width}
        strokeLinecap="round"
        markerEnd={`url(#${id})`}
        className={flow ? "flow-line" : undefined}
      />
    </>
  );
}

function SvgText({ x, y, children, size = 13, tone = C.text, anchor = "middle", bold = true }: {
  x: number; y: number; children: React.ReactNode; size?: number; tone?: string; anchor?: "start" | "middle" | "end"; bold?: boolean;
}) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 500} fill={tone} textAnchor={anchor} fontFamily="inherit">
      {children}
    </text>
  );
}

function Spool({ cx, cy, r = 42, filament = C.amber, chip = false }: { cx: number; cy: number; r?: number; filament?: string; chip?: boolean }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={C.elevated} stroke={C.border} strokeWidth={3} />
      <circle cx={cx} cy={cy} r={r - 8} fill="none" stroke={filament} strokeWidth={10} opacity={0.85} />
      <circle cx={cx} cy={cy} r={r * 0.36} fill={C.surface} stroke={C.border} strokeWidth={2.5} />
      <circle cx={cx} cy={cy} r={r * 0.16} fill={C.bg} stroke={C.border} strokeWidth={2} />
      {chip && <rect x={cx + r - 10} y={cy - 10} width={16} height={20} rx={3} fill={C.success} stroke={C.bg} strokeWidth={1.5} />}
    </g>
  );
}

function Nozzle({ x, y, hot = true }: { x: number; y: number; hot?: boolean }) {
  return (
    <g>
      <rect x={x - 34} y={y} width={68} height={34} rx={6} fill={C.elevated} stroke={C.border} strokeWidth={2.5} />
      <rect x={x - 22} y={y + 34} width={44} height={14} rx={3} fill={hot ? C.rose : C.muted} opacity={0.85} />
      <path d={`M${x - 10} ${y + 48} L${x + 10} ${y + 48} L${x + 3} ${y + 68} L${x - 3} ${y + 68} Z`} fill={C.amber} stroke={C.bg} strokeWidth={1.5} />
      {hot && (
        <path d={`M${x - 14} ${y + 54} q -5 6 0 12 M${x + 14} ${y + 54} q 5 6 0 12`} stroke={C.rose} strokeWidth={2} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
}

function PlaySmartBody({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      {/* Open white/light frame */}
      <rect x={0} y={0} width={210} height={250} rx={14} fill={C.elevated} stroke={C.border} strokeWidth={4} />
      <rect x={18} y={18} width={174} height={172} rx={6} fill={C.bg} stroke={C.border} strokeWidth={2} />
      {/* Gantry rail & head */}
      <line x1={28} y1={48} x2={182} y2={48} stroke={C.border} strokeWidth={5} />
      <Nozzle x={92} y={34} />
      {/* Heated glass bed */}
      <rect x={30} y={158} width={150} height={10} rx={3} fill={C.sky} opacity={0.8} />
      <line x1={40} y1={168} x2={40} y2={186} stroke={C.border} strokeWidth={4} />
      <line x1={170} y1={168} x2={170} y2={186} stroke={C.border} strokeWidth={4} />
      {/* Front LCD */}
      <rect x={60} y={204} width={90} height={32} rx={5} fill={C.bg} stroke={C.accent} strokeWidth={2} />
      <line x1={70} y1={214} x2={140} y2={214} stroke={C.accent} strokeWidth={3} />
      <line x1={70} y1={225} x2={115} y2={225} stroke={C.muted} strokeWidth={3} />
    </g>
  );
}

function ModelSmartBody({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      {/* Left cartridge holder */}
      <rect x={-36} y={60} width={34} height={96} rx={8} fill={C.elevated} stroke={C.border} strokeWidth={3} />
      {/* Enclosed cabinet */}
      <rect x={0} y={0} width={230} height={250} rx={14} fill={C.elevated} stroke={C.border} strokeWidth={4} />
      {/* Top-right LCD */}
      <rect x={140} y={-14} width={76} height={26} rx={5} fill={C.bg} stroke={C.accent} strokeWidth={2.5} />
      {/* Blue door frame */}
      <rect x={16} y={24} width={198} height={212} rx={10} fill="none" stroke={C.sky} strokeWidth={6} opacity={0.85} />
      <rect x={26} y={34} width={178} height={192} rx={6} fill={C.bg} opacity={0.92} />
      {/* Inside head & unheated glass bed */}
      <Nozzle x={115} y={56} />
      <rect x={40} y={178} width={150} height={9} rx={3} fill={C.sky} opacity={0.75} />
      <circle cx={58} cy={192} r={4} fill={C.muted} />
      <circle cx={172} cy={192} r={4} fill={C.muted} />
      {/* Door handle */}
      <rect x={194} y={110} width={6} height={34} rx={3} fill={C.sky} />
    </g>
  );
}

function BrowserFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <g>
      <rect x={40} y={26} width={560} height={322} rx={14} fill={C.surface} stroke={C.border} strokeWidth={2.5} />
      <rect x={40} y={26} width={560} height={40} rx={14} fill={C.elevated} />
      <line x1={40} y1={66} x2={600} y2={66} stroke={C.border} strokeWidth={2} />
      <circle cx={62} cy={46} r={5} fill={C.rose} />
      <circle cx={80} cy={46} r={5} fill={C.amber} />
      <circle cx={98} cy={46} r={5} fill={C.success} />
      <rect x={120} y={35} width={450} height={22} rx={11} fill={C.bg} />
      <SvgText x={132} y={51} size={12} tone={C.muted} anchor="start">{title}</SvgText>
      {children}
    </g>
  );
}

function Grid({ x, y, w, h, step = 24, tone = C.border }: { x: number; y: number; w: number; h: number; step?: number; tone?: string }) {
  const lines = [];
  for (let gx = x; gx <= x + w; gx += step) lines.push(<line key={`v${gx}`} x1={gx} y1={y} x2={gx} y2={y + h} stroke={tone} strokeWidth={1} opacity={0.55} />);
  for (let gy = y; gy <= y + h; gy += step) lines.push(<line key={`h${gy}`} x1={x} y1={gy} x2={x + w} y2={gy} stroke={tone} strokeWidth={1} opacity={0.55} />);
  return <g>{lines}</g>;
}

function LcdMock({ x, y, w = 250, h = 190, title, buttons, highlight = 0 }: {
  x: number; y: number; w?: number; h?: number; title: string; buttons: string[]; highlight?: number;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={16} fill={C.elevated} stroke={C.border} strokeWidth={4} />
      <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} rx={8} fill={C.bg} stroke={C.accent} strokeWidth={2} />
      <SvgText x={x + w / 2} y={y + 40} size={15} tone={C.accent}>{title}</SvgText>
      {buttons.map((label, i) => {
        const isHi = i === highlight;
        const by = y + 54 + i * 38;
        return (
          <g key={label + i} className={isHi ? "pulse-target" : undefined}>
            <rect x={x + 26} y={by} width={w - 52} height={30} rx={7} fill={isHi ? C.accent : C.elevated} stroke={isHi ? C.accent : C.border} strokeWidth={1.5} />
            <SvgText x={x + w / 2} y={by + 20} size={13} tone={isHi ? C.bg : C.text}>{label}</SvgText>
          </g>
        );
      })}
    </g>
  );
}

function renderScene(kind: DiagramKind): React.ReactNode {
  switch (kind) {
    case "anatomy-playsmart":
      return (
        <>
          <PlaySmartBody x={190} y={50} />
          {/* PTFE tube & scale */}
          <path d="M285 84 C290 30 420 30 450 110" fill="none" stroke={C.sky} strokeWidth={5} opacity={0.8} />
          <ellipse cx={495} cy={290} rx={70} ry={16} fill={C.elevated} stroke={C.border} strokeWidth={3} />
          <Spool cx={495} cy={220} r={56} filament={C.accent} />
          <rect x={218} y={175} width={34} height={38} rx={6} fill={C.amber} opacity={0.85} />
          <Marker x={305} y={38} n={1} />
          <Marker x={205} y={194} n={2} tone={C.amber} />
          <Marker x={282} y={110} n={3} tone={C.rose} />
          <Marker x={295} y={212} n={4} tone={C.sky} />
          <Marker x={295} y={272} n={5} />
          <Marker x={565} y={220} n={6} />
        </>
      );
    case "anatomy-250s":
      return (
        <>
          <ModelSmartBody x={240} y={60} />
          <Spool cx={162} cy={160} r={44} filament={C.accent} chip />
          <path d="M196 140 C215 130 225 110 250 110" fill="none" stroke={C.amber} strokeWidth={4} />
          <Marker x={112} y={115} n={1} />
          <Marker x={220} y={104} n={2} tone={C.amber} />
          <Marker x={430} y={44} n={3} />
          <Marker x={486} y={190} n={4} tone={C.sky} />
          <Marker x={355} y={120} n={5} tone={C.rose} />
          <Marker x={355} y={242} n={6} tone={C.sky} />
        </>
      );
    case "anatomy-general":
      return (
        <>
          <Spool cx={100} cy={110} r={48} />
          <path d="M140 130 C200 140 230 90 285 105" fill="none" stroke={C.amber} strokeWidth={4} className="flow-line" />
          <rect x={250} y={50} width={190} height={260} rx={14} fill={C.elevated} stroke={C.border} strokeWidth={3} />
          <Nozzle x={330} y={80} />
          <rect x={270} y={230} width={150} height={10} rx={3} fill={C.sky} />
          <rect x={300} y={268} width={90} height={30} rx={5} fill={C.bg} stroke={C.accent} strokeWidth={2} />
          <Marker x={50} y={65} n={1} />
          <Marker x={205} y={105} n={2} tone={C.amber} />
          <Marker x={355} y={110} n={3} tone={C.rose} />
          <Marker x={425} y={235} n={4} tone={C.sky} />
          <Marker x={400} y={283} n={5} />
        </>
      );
    case "layers-fdm":
      return (
        <>
          <rect x={140} y={310} width={360} height={12} rx={4} fill={C.sky} />
          <g className="layer-stack">
            <path d="M180 310 L225 290 L430 290 L385 310 Z" fill={C.accent} opacity={0.45} stroke={C.accent} strokeWidth={1.5} />
            <path d="M185 294 L230 274 L425 274 L380 294 Z" fill={C.accent} opacity={0.6} stroke={C.accent} strokeWidth={1.5} />
            <path d="M192 278 L237 258 L418 258 L373 278 Z" fill={C.accent} opacity={0.75} stroke={C.accent} strokeWidth={1.5} />
            <path d="M200 262 L245 242 L410 242 L365 262 Z" fill={C.accent} opacity={0.9} stroke={C.accent} strokeWidth={1.5} />
            <path d="M210 246 L255 226 L400 226 L355 246 Z" fill={C.accent} stroke={C.bg} strokeWidth={1.5} />
          </g>
          <Nozzle x={310} y={110} />
          <line x1={310} y1={178} x2={310} y2={226} stroke={C.amber} strokeWidth={3} />
          <Arrow d="M530 280 L530 180" tone={C.amber} />
          <SvgText x={545} y={234} size={13} tone={C.amber} anchor="start">Up</SvgText>
          <Marker x={335} y={150} n={1} tone={C.rose} />
          <Marker x={440} y={226} n={2} />
          <Marker x={180} y={310} n={3} />
        </>
      );
    case "filament-path":
      return (
        <>
          <Spool cx={100} cy={190} r={62} filament={C.accent} />
          <path d="M150 150 C220 110 250 100 315 100 L315 190" fill="none" stroke={C.amber} strokeWidth={4} className="flow-line" />
          <rect x={280} y={80} width={70} height={56} rx={10} fill={C.elevated} stroke={C.border} strokeWidth={3} />
          <circle cx={302} cy={108} r={11} fill={C.bg} stroke={C.muted} strokeWidth={3} />
          <circle cx={328} cy={108} r={11} fill={C.bg} stroke={C.muted} strokeWidth={3} />
          <Nozzle x={315} y={160} />
          <rect x={230} y={280} width={170} height={10} rx={3} fill={C.sky} />
          <path d="M315 228 q -8 18 4 34 q 8 10 -2 18" fill="none" stroke={C.amber} strokeWidth={3} />
          <Marker x={48} y={130} n={1} />
          <Marker x={356} y={90} n={2} />
          <Marker x={356} y={190} n={3} tone={C.rose} />
          <Marker x={345} y={232} n={4} tone={C.amber} />
          <rect x={420} y={120} width={190} height={110} rx={12} fill={C.rose} fillOpacity={0.1} stroke={C.rose} strokeWidth={2} />
          <SvgText x={515} y={160} size={16} tone={C.rose}>HOT: burns skin</SvgText>
          <SvgText x={515} y={188} size={13} tone={C.text}>Never touch the nozzle</SvgText>
          <SvgText x={515} y={210} size={12} tone={C.muted}>0.4 mm opening</SvgText>
        </>
      );
    case "safe-table":
      return (
        <>
          <rect x={120} y={270} width={400} height={18} rx={4} fill={C.border} />
          <line x1={160} y1={288} x2={145} y2={355} stroke={C.border} strokeWidth={10} />
          <line x1={480} y1={288} x2={495} y2={355} stroke={C.border} strokeWidth={10} />
          <PlaySmartBody x={230} y={30} scale={0.92} />
          {/* Wall socket */}
          <rect x={550} y={150} width={44} height={60} rx={6} fill={C.surface} stroke={C.border} strokeWidth={2.5} />
          <line x1={564} y1={172} x2={564} y2={186} stroke={C.text} strokeWidth={3} />
          <line x1={578} y1={172} x2={578} y2={186} stroke={C.text} strokeWidth={3} />
          <path d="M445 240 C500 240 545 220 570 210" fill="none" stroke={C.text} strokeWidth={3} />
          {/* Airflow */}
          <path d="M60 110 q 20 -12 40 0 t 40 0" fill="none" stroke={C.success} strokeWidth={3} className="flow-line" />
          <path d="M60 140 q 20 -12 40 0 t 40 0" fill="none" stroke={C.success} strokeWidth={3} className="flow-line" />
          {/* No drinks / curtains */}
          <circle cx={90} cy={252} r={22} fill={C.bg} stroke={C.rose} strokeWidth={3} />
          <line x1={75} y1={237} x2={105} y2={267} stroke={C.rose} strokeWidth={3.5} />
          <Marker x={130} y={268} n={1} />
          <Marker x={572} y={140} n={2} tone={C.amber} />
          <Marker x={100} y={85} n={3} tone={C.success} />
          <Marker x={90} y={252} n={4} tone={C.rose} />
        </>
      );
    case "box-playsmart":
    case "box-250s": {
      const is250 = kind === "box-250s";
      return (
        <>
          {is250 ? <ModelSmartBody x={210} y={40} scale={0.85} /> : <PlaySmartBody x={240} y={40} scale={0.85} />}
          <Spool cx={100} cy={120} r={44} chip={is250} />
          <rect x={60} y={220} width={110} height={10} rx={3} fill={C.sky} />
          <rect x={490} y={90} width={80} height={110} rx={10} fill={C.elevated} stroke={C.border} strokeWidth={3} />
          <path d="M505 120 h50 M505 145 h50 M505 170 h30" stroke={C.muted} strokeWidth={3} />
          <rect x={495} y={235} width={70} height={44} rx={6} fill={C.bg} stroke={C.accent} strokeWidth={2} />
          <SvgText x={530} y={262} size={12} tone={C.accent}>SD</SvgText>
          {is250 && (
            <g>
              <circle cx={130} cy={315} r={18} fill={C.amber} fillOpacity={0.12} stroke={C.amber} strokeWidth={2.5} />
              <SvgText x={130} y={321} size={14} tone={C.amber}>2×</SvgText>
              <SvgText x={158} y={321} size={13} tone={C.amber} anchor="start">Two people to lift!</SvgText>
            </g>
          )}
          <Marker x={is250 ? 300 : 310} y={55} n={1} />
          <Marker x={450} y={210} n={2} tone={C.amber} />
          <Marker x={55} y={80} n={3} />
          <Marker x={60} y={220} n={4} tone={C.sky} />
          <Marker x={575} y={235} n={5} />
        </>
      );
    }
    case "serial-base":
      return (
        <>
          <g transform="translate(320 195) rotate(-14)">
            <rect x={-110} y={-70} width={220} height={140} rx={14} fill={C.elevated} stroke={C.border} strokeWidth={4} />
            <rect x={-75} y={-25} width={150} height={56} rx={6} fill={C.surface} stroke={C.amber} strokeWidth={2.5} />
            <SvgText x={0} y={-4} size={12} tone={C.muted}>SERIAL NUMBER</SvgText>
            <SvgText x={0} y={18} size={14} tone={C.text}>PL-1001-XXXXXX</SvgText>
          </g>
          <path d="M120 90 L190 90 M145 80 L145 120 M165 80 L165 120" stroke={C.rose} strokeWidth={4} strokeLinecap="round" />
          <SvgText x={120} y={145} size={13} tone={C.rose}>Unplug first</SvgText>
          <Arrow d="M140 250 C110 210 140 160 190 140" tone={C.amber} />
          {/* Phone camera */}
          <rect x={485} y={90} width={64} height={110} rx={10} fill={C.bg} stroke={C.accent} strokeWidth={3} />
          <circle cx={517} cy={135} r={14} fill="none" stroke={C.accent} strokeWidth={2.5} />
          <Arrow d="M480 170 L415 185" />
          <Marker x={115} y={70} n={1} tone={C.rose} />
          <Marker x={155} y={235} n={2} tone={C.amber} />
          <Marker x={555} y={95} n={3} />
        </>
      );
    case "serial-rear":
    case "power-back":
    case "sd-insert-back":
    case "trouble-bed-heat": {
      const isPower = kind === "power-back" || kind === "trouble-bed-heat";
      const isSd = kind === "sd-insert-back";
      return (
        <>
          <rect x={190} y={55} width={260} height={250} rx={14} fill={C.elevated} stroke={C.border} strokeWidth={4} />
          <SvgText x={320} y={80} size={13} tone={C.muted}>BACK OF PRINTER</SvgText>
          {/* Rating label */}
          <rect x={215} y={100} width={130} height={62} rx={5} fill={C.surface} stroke={kind === "serial-rear" ? C.amber : C.border} strokeWidth={2.5} />
          <SvgText x={280} y={124} size={11} tone={C.muted}>MODEL / SERIAL</SvgText>
          <SvgText x={280} y={145} size={12} tone={C.text}>PL-250-…</SvgText>
          {/* Power & rocker switch */}
          <rect x={225} y={225} width={64} height={44} rx={5} fill={C.bg} stroke={isPower ? C.amber : C.border} strokeWidth={3} />
          <rect x={320} y={225} width={46} height={44} rx={5} fill={C.bg} stroke={isPower ? C.accent : C.border} strokeWidth={3} />
          <SvgText x={343} y={240} size={11} tone={C.text}>I</SvgText>
          <SvgText x={343} y={260} size={11} tone={C.muted}>O</SvgText>
          <path d="M257 247 C170 247 130 270 95 300" fill="none" stroke={isPower ? C.amber : C.muted} strokeWidth={4} className={isPower ? "flow-line" : undefined} />
          <rect x={55} y={275} width={42} height={58} rx={5} fill={C.surface} stroke={C.border} strokeWidth={2.5} />
          {/* SD / USB */}
          <rect x={388} y={130} width={44} height={8} rx={3} fill={C.bg} stroke={isSd ? C.accent : C.border} strokeWidth={2.5} />
          {isSd && (
            <g className="pulse-target">
              <path d="M505 108 h36 l10 10 v44 h-46 z" fill={C.sky} stroke={C.bg} strokeWidth={2} />
              <Arrow d="M492 134 L440 134" tone={C.accent} />
            </g>
          )}
          {kind === "serial-rear" ? (
            <>
              <Marker x={355} y={100} n={1} tone={C.amber} />
              <rect x={475} y={90} width={120} height={70} rx={8} fill={C.surface} stroke={C.border} strokeWidth={2} />
              <SvgText x={535} y={118} size={12} tone={C.muted}>OUTER BOX</SvgText>
              <SvgText x={535} y={140} size={12} tone={C.text}>PL-250-…</SvgText>
              <Marker x={585} y={90} n={2} />
              <Marker x={475} y={200} n={3} />
              <SvgText x={515} y={205} size={12} tone={C.accent} anchor="end">LCD → Information</SvgText>
            </>
          ) : isSd ? (
            <>
              <Marker x={410} y={115} n={1} />
              <rect x={390} y={180} width={34} height={26} rx={3} fill={C.bg} stroke={C.border} strokeWidth={2} />
              <Marker x={435} y={193} n={2} tone={C.sky} />
              <SvgText x={460} y={198} size={12} tone={C.muted} anchor="start">USB</SvgText>
            </>
          ) : (
            <>
              <Marker x={220} y={247} n={1} tone={C.amber} />
              <Marker x={343} y={212} n={2} />
              <Marker x={55} y={275} n={3} />
              {kind === "trouble-bed-heat" && (
                <g>
                  <rect x={460} y={110} width={150} height={120} rx={12} fill={C.amber} fillOpacity={0.1} stroke={C.amber} strokeWidth={2} />
                  <SvgText x={535} y={150} size={16} tone={C.amber}>Wait 30+ sec</SvgText>
                  <SvgText x={535} y={178} size={13} tone={C.text}>Power OFF first</SvgText>
                  <SvgText x={535} y={202} size={13} tone={C.text}>Reseat bed cable</SvgText>
                </g>
              )}
            </>
          )}
        </>
      );
    }
    case "blue-tape":
      return (
        <>
          <PlaySmartBody x={215} y={55} />
          <g className="pulse-target">
            <rect x={252} y={184} width={28} height={24} fill={C.sky} stroke={C.bg} strokeWidth={1.5} />
            <rect x={362} y={184} width={28} height={24} fill={C.sky} stroke={C.bg} strokeWidth={1.5} />
          </g>
          <Arrow d="M266 178 C230 140 180 140 150 115" tone={C.sky} />
          <Arrow d="M376 178 C415 140 460 140 490 115" tone={C.sky} />
          <Marker x={245} y={205} n={1} tone={C.sky} />
          <Marker x={145} y={110} n={2} tone={C.sky} />
          <Marker x={470} y={285} n={3} />
          <SvgText x={480} y={290} size={12} tone={C.muted} anchor="start">Nothing under bed</SvgText>
        </>
      );
    case "ptfe-connect":
    case "trouble-extrude":
    case "trouble-unload": {
      const trouble = kind !== "ptfe-connect";
      return (
        <>
          <Nozzle x={320} y={185} hot={false} />
          {/* Push fitting ring */}
          <rect x={298} y={170} width={44} height={16} rx={4} fill={trouble ? C.amber : C.accent} stroke={C.bg} strokeWidth={2} className="pulse-target" />
          {/* Tube */}
          <path
            d={trouble ? "M320 160 C320 80 450 70 470 140" : "M320 178 C320 70 460 60 480 140"}
            fill="none"
            stroke={C.sky}
            strokeWidth={9}
            opacity={0.65}
            strokeLinecap="round"
          />
          <path d="M320 260 L320 120" fill="none" stroke={C.amber} strokeWidth={4} className="flow-line" />
          <Arrow d={trouble ? "M320 140 L320 95" : "M320 95 L320 165"} tone={C.amber} />
          {trouble && <Arrow d="M370 170 L370 195" tone={C.accent} />}
          <Marker x={365} y={178} n={1} tone={C.amber} />
          <Marker x={475} y={105} n={2} tone={C.sky} />
          <Marker x={280} y={110} n={3} />
          <SvgText x={320} y={310} size={14} tone={trouble ? C.amber : C.muted}>
            {kind === "trouble-unload" ? "Pull gently — max 2 tries" : trouble ? "Gentle hand pressure only" : "Both ends pushed fully home"}
          </SvgText>
        </>
      );
    }
    case "glass-bed-insert":
      return (
        <>
          <rect x={150} y={245} width={340} height={26} rx={6} fill={C.elevated} stroke={C.border} strokeWidth={3} />
          {/* Rear metal ridge */}
          <path d="M150 245 L150 226 L235 226 L235 245" fill={C.border} stroke={C.muted} strokeWidth={2} />
          <circle cx={390} cy={245} r={8} fill={C.muted} />
          <circle cx={455} cy={245} r={8} fill={C.muted} />
          <g className="pulse-target" transform="translate(30 -45) rotate(-8 320 245)">
            <rect x={165} y={236} width={320} height={10} rx={3} fill={C.sky} opacity={0.85} />
          </g>
          <Arrow d="M160 175 C200 195 215 215 225 232" tone={C.accent} />
          <Arrow d="M440 165 L440 220" tone={C.accent} />
          <Marker x={185} y={218} n={1} />
          <Marker x={455} y={245} n={2} />
          <Marker x={320} y={295} n={3} />
          <SvgText x={320} y={322} size={14} tone={C.muted}>Sits completely flat</SvgText>
        </>
      );
    case "holder-left":
    case "cartridge-insert":
    case "cartridge-chip": {
      const isChip = kind === "cartridge-chip";
      return (
        <>
          <ModelSmartBody x={290} y={55} scale={0.95} />
          <Spool cx={190} cy={160} r={58} filament={C.accent} chip />
          {kind === "holder-left" && (
            <>
              <path d="M235 205 C255 215 265 205 285 195" fill="none" stroke={C.success} strokeWidth={4} className="flow-line" />
              <circle cx={278} cy={95} r={5} fill={C.amber} />
              <circle cx={278} cy={205} r={5} fill={C.amber} />
              <Marker x={240} y={228} n={1} tone={C.success} />
              <Marker x={140} y={100} n={2} />
              <Marker x={278} y={75} n={3} tone={C.amber} />
            </>
          )}
          {kind === "cartridge-insert" && (
            <>
              <rect x={128} y={152} width={12} height={18} rx={2} fill={C.rose} />
              <Arrow d="M120 160 L88 160" tone={C.rose} />
              <path d="M240 140 C265 130 275 120 300 120" fill="none" stroke={C.amber} strokeWidth={4} />
              <Marker x={100} y={135} n={1} tone={C.rose} />
              <Marker x={245} y={95} n={2} />
              <Marker x={290} y={110} n={3} tone={C.amber} />
            </>
          )}
          {isChip && (
            <>
              <Marker x={135} y={100} n={1} />
              <Marker x={248} y={150} n={2} tone={C.success} />
              <Marker x={115} y={160} n={3} tone={C.rose} />
              <rect x={120} y={152} width={12} height={18} rx={2} fill={C.rose} />
              <rect x={60} y={290} width={520} height={50} rx={10} fill={C.amber} fillOpacity={0.1} stroke={C.amber} strokeWidth={1.5} />
              <SvgText x={320} y={320} size={14} tone={C.amber}>ModelSmart 250S: PLA and Wood 750 g cartridges ONLY</SvgText>
            </>
          )}
        </>
      );
    }
    case "scale-right":
      return (
        <>
          <PlaySmartBody x={150} y={60} scale={0.95} />
          <ellipse cx={480} cy={300} rx={82} ry={18} fill={C.elevated} stroke={C.accent} strokeWidth={3} />
          <Spool cx={480} cy={220} r={66} filament={C.accent} />
          <path d="M420 190 C380 120 290 70 250 105" fill="none" stroke={C.amber} strokeWidth={4} className="flow-line" />
          <rect x={438} y={316} width={84} height={22} rx={5} fill={C.bg} stroke={C.border} strokeWidth={2} />
          <SvgText x={480} y={332} size={13} tone={C.success}>1,000 g</SvgText>
          <Marker x={545} y={175} n={1} />
          <Marker x={480} y={327} n={2} tone={C.success} />
          <Marker x={380} y={100} n={3} tone={C.amber} />
          <SvgText x={95} y={340} size={14} tone={C.accent} anchor="start">RIGHT side →</SvgText>
        </>
      );
    case "lcd-welcome":
    case "pause-print":
    case "monitor-print": {
      const isPause = kind === "pause-print";
      return (
        <>
          <LcdMock
            x={90}
            y={75}
            w={230}
            h={210}
            title={isPause ? "Printing 42%" : kind === "monitor-print" ? "PlaySmart / 250S" : "Welcome"}
            buttons={
              isPause
                ? ["Pause", "Cancel", "42% complete"]
                : kind === "monitor-print"
                  ? ["New Print", "Progress: 65%", "Nozzle: HOT"]
                  : ["English", "Start / Next", "Skip Wi-Fi"]
            }
            highlight={isPause ? 0 : 1}
          />
          <rect x={365} y={85} width={220} height={190} rx={14} fill={C.surface} stroke={C.border} strokeWidth={2} />
          {isPause ? (
            <>
              <SvgText x={475} y={130} size={15} tone={C.amber}>Finishing last moves…</SvgText>
              <SvgText x={475} y={175} size={15} tone={C.rose}>Still HOT!</SvgText>
              <SvgText x={475} y={210} size={13} tone={C.muted}>Hands out until cool</SvgText>
              <Marker x={305} y={115} n={1} />
              <Marker x={475} y={145} n={2} tone={C.amber} />
              <Marker x={475} y={185} n={3} tone={C.rose} />
            </>
          ) : kind === "monitor-print" ? (
            <>
              {/* Eye icon */}
              <path d="M410 170 Q475 115 540 170 Q475 225 410 170 Z" fill="none" stroke={C.accent} strokeWidth={3} />
              <circle cx={475} cy={170} r={18} fill="none" stroke={C.accent} strokeWidth={3} />
              <SvgText x={475} y={245} size={13} tone={C.muted}>Look, don&apos;t touch</SvgText>
              <Marker x={305} y={150} n={1} />
              <Marker x={545} y={130} n={2} />
              <Marker x={475} y={255} n={3} tone={C.amber} />
            </>
          ) : (
            <>
              <SvgText x={475} y={130} size={15} tone={C.accent}>Ready / Main Menu</SvgText>
              <SvgText x={475} y={168} size={13} tone={C.muted}>One tap at a time</SvgText>
              <SvgText x={475} y={205} size={13} tone={C.success}>SD card works offline</SvgText>
              <Marker x={305} y={150} n={1} />
              <Marker x={475} y={175} n={2} />
              <Marker x={475} y={120} n={3} tone={C.success} />
            </>
          )}
        </>
      );
    }
    case "pla-petg":
      return (
        <>
          <Spool cx={140} cy={170} r={68} filament={C.success} />
          <rect x={65} y={260} width={150} height={54} rx={10} fill={C.success} fillOpacity={0.12} stroke={C.success} strokeWidth={2.5} />
          <SvgText x={140} y={283} size={18} tone={C.success}>PLA ★</SvgText>
          <SvgText x={140} y={303} size={12} tone={C.text}>Start here</SvgText>
          <Spool cx={320} cy={170} r={68} filament={C.sky} />
          <SvgText x={320} y={283} size={17} tone={C.sky}>PETG</SvgText>
          <SvgText x={320} y={303} size={12} tone={C.muted}>PlaySmart only</SvgText>
          <Spool cx={500} cy={170} r={68} filament={C.amber} />
          <SvgText x={500} y={283} size={17} tone={C.amber}>P-Wood</SvgText>
          <SvgText x={500} y={303} size={12} tone={C.muted}>Later — abrasive</SvgText>
          <Marker x={75} y={105} n={1} tone={C.success} />
          <Marker x={255} y={105} n={2} tone={C.sky} />
          <Marker x={435} y={105} n={3} tone={C.amber} />
        </>
      );
    case "diameter-175":
      return (
        <>
          {/* Ruler */}
          <rect x={90} y={80} width={460} height={44} rx={6} fill={C.elevated} stroke={C.border} strokeWidth={2} />
          {Array.from({ length: 19 }, (_, i) => (
            <line key={i} x1={110 + i * 23} y1={80} x2={110 + i * 23} y2={i % 5 === 0 ? 108 : 96} stroke={C.muted} strokeWidth={2} />
          ))}
          <line x1={110} y1={180} x2={530} y2={180} stroke={C.success} strokeWidth={6} strokeLinecap="round" />
          <line x1={110} y1={255} x2={530} y2={255} stroke={C.rose} strokeWidth={11} strokeLinecap="round" />
          <SvgText x={320} y={212} size={16} tone={C.success}>1.75 mm — YES, fits your Polaroid</SvgText>
          <SvgText x={320} y={292} size={16} tone={C.rose}>2.85 mm / 3 mm — NO, too thick</SvgText>
          <Marker x={85} y={180} n={1} tone={C.success} />
          <Marker x={85} y={255} n={2} tone={C.rose} />
        </>
      );
    case "cut-angle":
      return (
        <>
          <path d="M90 210 L390 210 L430 178" fill="none" stroke={C.amber} strokeWidth={10} strokeLinecap="round" />
          {/* Scissors */}
          <circle cx={445} cy={130} r={20} fill="none" stroke={C.accent} strokeWidth={4} />
          <circle cx={475} cy={165} r={20} fill="none" stroke={C.accent} strokeWidth={4} />
          <line x1={458} y1={146} x2={395} y2={235} stroke={C.muted} strokeWidth={4} />
          <line x1={462} y1={152} x2={515} y2={235} stroke={C.muted} strokeWidth={4} />
          <line x1={380} y1={150} x2={440} y2={230} stroke={C.rose} strokeWidth={3} strokeDasharray="6 5" />
          <Marker x={405} y={155} n={1} tone={C.rose} />
          <Marker x={220} y={180} n={2} />
          <Marker x={300} y={240} n={3} tone={C.amber} />
          <SvgText x={320} y={320} size={15} tone={C.muted}>A slanted tip slides into the feeder easily</SvgText>
        </>
      );
    case "load-levers":
      return (
        <>
          <rect x={250} y={170} width={140} height={90} rx={14} fill={C.elevated} stroke={C.border} strokeWidth={3} />
          <rect x={226} y={182} width={24} height={64} rx={8} fill={C.amber} className="pulse-target" />
          <rect x={390} y={182} width={24} height={64} rx={8} fill={C.amber} className="pulse-target" />
          <path d="M320 170 L320 70" stroke={C.sky} strokeWidth={18} opacity={0.35} strokeLinecap="round" />
          <line x1={320} y1={330} x2={320} y2={135} stroke={C.amber} strokeWidth={5} />
          <Arrow d="M320 315 L320 245" tone={C.accent} />
          <Arrow d="M195 214 L222 214" tone={C.amber} />
          <Arrow d="M445 214 L418 214" tone={C.amber} />
          <Marker x={195} y={175} n={1} tone={C.amber} />
          <Marker x={350} y={310} n={2} />
          <Marker x={355} y={90} n={3} tone={C.sky} />
          <SvgText x={380} y={80} size={13} tone={C.sky} anchor="start">~2 cm visible</SvgText>
        </>
      );
    case "lcd-load":
    case "lcd-unload": {
      const unload = kind === "lcd-unload";
      return (
        <>
          <LcdMock
            x={195}
            y={65}
            w={250}
            h={240}
            title="Filament"
            buttons={unload ? ["Filament → Unload", "Retracting…", "Finish"] : ["Load", "10mm more", "Confirm"]}
            highlight={unload ? 0 : 1}
          />
          <Marker x={180} y={130} n={1} />
          <Marker x={455} y={168} n={2} tone={C.amber} />
          <Marker x={455} y={206} n={3} tone={C.success} />
          <SvgText x={320} y={340} size={14} tone={C.muted}>
            {unload ? "Wait for retraction before pulling" : "Tap 10mm more until clean plastic flows"}
          </SvgText>
        </>
      );
    }
    case "change-filament-250s":
      return (
        <>
          <LcdMock
            x={195}
            y={60}
            w={250}
            h={250}
            title="Main Menu"
            buttons={["Change Filament", "No / Yes", "Continue"]}
            highlight={0}
          />
          <Marker x={180} y={128} n={1} />
          <Marker x={455} y={166} n={2} tone={C.amber} />
          <Marker x={455} y={204} n={3} tone={C.success} />
          <SvgText x={320} y={345} size={14} tone={C.muted}>Top-right touchscreen on the 250S</SvgText>
        </>
      );
    case "clean-glass":
      return (
        <>
          <rect x={120} y={180} width={400} height={34} rx={6} fill={C.sky} opacity={0.55} stroke={C.sky} strokeWidth={2.5} />
          {/* Cloth */}
          <path d="M250 130 L370 120 L395 175 L265 182 Z" fill={C.accent} opacity={0.85} className="pulse-target" />
          {/* Droplets */}
          <path d="M200 105 q -10 14 0 20 q 10 -6 0 -20 M440 105 q -10 14 0 20 q 10 -6 0 -20" fill={C.sky} />
          <Marker x={130} y={155} n={1} tone={C.sky} />
          <Marker x={330} y={115} n={2} />
          <Marker x={490} y={245} n={3} tone={C.success} />
          <SvgText x={320} y={270} size={14} tone={C.success}>Cool · Clean · Completely dry</SvgText>
        </>
      );
    case "zaxis-sheet":
    case "peel-sheet": {
      const peel = kind === "peel-sheet";
      return (
        <>
          <rect x={140} y={245} width={360} height={22} rx={5} fill={C.sky} opacity={0.6} stroke={C.sky} strokeWidth={2} />
          <path
            d={peel ? "M140 243 L380 243 C440 243 470 170 500 135" : "M140 243 L380 243 C430 243 460 200 500 180 L500 220 C460 235 430 245 380 245"}
            fill={C.accent}
            fillOpacity={0.28}
            stroke={C.accent}
            strokeWidth={3}
            className="pulse-target"
          />
          {peel && (
            <path d="M230 243 L270 213 L390 213 L350 243 Z" fill={C.amber} stroke={C.bg} strokeWidth={2} />
          )}
          <Arrow d={peel ? "M500 130 L535 95" : "M220 205 L350 205"} tone={C.accent} />
          <Marker x={170} y={225} n={1} />
          <Marker x={380} y={215} n={2} />
          <Marker x={520} y={180} n={3} tone={C.amber} />
          <SvgText x={320} y={315} size={14} tone={C.muted}>
            {peel ? "Peel sheet off glass, then peel object off sheet" : "Smooth slowly from one edge — no bubbles"}
          </SvgText>
        </>
      );
    }
    case "level-nuts":
    case "calibrate-paper": {
      const cal = kind === "calibrate-paper";
      return (
        <>
          <Nozzle x={320} y={45} hot={false} />
          {/* Paper */}
          <rect x={190} y={148} width={260} height={6} rx={2} fill={C.text} className="pulse-target" />
          <SvgText x={465} y={153} size={12} tone={C.text} anchor="start">80 gsm paper</SvgText>
          {/* Bed + nuts cross-section */}
          <rect x={150} y={158} width={340} height={14} rx={4} fill={C.sky} />
          <line x1={320} y1={172} x2={320} y2={290} stroke={C.muted} strokeWidth={8} />
          <rect x={292} y={186} width={56} height={20} rx={5} fill={C.amber} stroke={C.bg} strokeWidth={2} />
          <SvgText x={365} y={201} size={12} tone={C.amber} anchor="start">Levelling Nut</SvgText>
          <rect x={298} y={232} width={44} height={18} rx={4} fill={C.border} stroke={C.muted} strokeWidth={2} />
          <SvgText x={365} y={246} size={12} tone={C.muted} anchor="start">Screw Nut (lock)</SvgText>
          <rect x={150} y={288} width={340} height={14} rx={4} fill={C.elevated} stroke={C.border} strokeWidth={2} />
          {cal ? (
            <>
              <Marker x={280} y={60} n={1} tone={C.sky} />
              <SvgText x={190} y={70} size={13} tone={C.sky} anchor="end">&lt; 50°C</SvgText>
              <Marker x={190} y={150} n={2} />
              <Marker x={450} y={150} n={3} />
              <SvgText x={320} y={342} size={14} tone={C.muted}>Adjust 0.1 mm arrows until slight paper drag</SvgText>
            </>
          ) : (
            <>
              <Marker x={270} y={240} n={1} />
              <path d="M260 196 a 36 18 0 1 1 8 18" fill="none" stroke={C.accent} strokeWidth={2.5} />
              <Marker x={250} y={175} n={2} />
              <Marker x={390} y={175} n={3} tone={C.rose} />
              <Marker x={270} y={265} n={4} tone={C.success} />
              <SvgText x={320} y={342} size={13} tone={C.muted}>↺ Anti-clockwise = wider gap · ↻ Clockwise = narrower gap</SvgText>
            </>
          )}
        </>
      );
    }
    case "auto-level":
      return (
        <>
          <ModelSmartBody x={215} y={55} />
          <path d="M330 170 L285 235 L375 235 L330 170" fill="none" stroke={C.success} strokeWidth={3} strokeDasharray="6 5" className="flow-line" />
          <circle cx={285} cy={238} r={6} fill={C.success} />
          <circle cx={375} cy={238} r={6} fill={C.success} />
          <circle cx={330} cy={238} r={6} fill={C.success} />
          <Marker x={460} y={170} n={1} tone={C.success} />
          <Marker x={330} y={140} n={2} />
          <Marker x={330} y={245} n={3} tone={C.sky} />
          <SvgText x={330} y={345} size={14} tone={C.success}>250S probes the bed automatically — no screws!</SvgText>
        </>
      );
    case "official-download":
    case "sd-check":
    case "cura-custom": {
      if (kind === "sd-check") {
        return (
          <>
            <path d="M100 90 h90 l24 24 v150 h-114 z" fill={C.sky} stroke={C.bg} strokeWidth={3} />
            <rect x={118} y={120} width={72} height={44} rx={4} fill={C.surface} />
            <SvgText x={154} y={147} size={15} tone={C.text}>SD</SvgText>
            <Arrow d="M230 185 L315 185" tone={C.accent} />
            <rect x={330} y={85} width={230} height={170} rx={14} fill={C.elevated} stroke={C.border} strokeWidth={3} />
            <rect x={355} y={115} width={180} height={100} rx={6} fill={C.bg} />
            <SvgText x={445} y={152} size={14} tone={C.accent}>Removable Disk (E:)</SvgText>
            <SvgText x={445} y={182} size={12} tone={C.muted}>Test print / Installer?</SvgText>
            <Marker x={85} y={90} n={1} tone={C.sky} />
            <Marker x={272} y={160} n={2} />
            <Marker x={535} y={115} n={3} tone={C.success} />
            <SvgText x={320} y={315} size={14} tone={C.amber}>Copy original card files to your PC before changing anything</SvgText>
          </>
        );
      }
      if (kind === "cura-custom") {
        return (
          <BrowserFrame title="UltiMaker Cura — Machine Settings">
            <SvgText x={70} y={98} size={15} tone={C.accent} anchor="start">Polaroid PlaySmart (Custom FFF Printer)</SvgText>
            {[
              ["X (Width)", "120 mm", 1],
              ["Y (Depth)", "120 mm", 1],
              ["Z (Height)", "120 mm", 1],
              ["Heated Bed", "✓ Ticked", 2],
              ["Material diameter", "1.75 mm", 3],
            ].map(([k, v, n], i) => (
              <g key={String(k)}>
                <SvgText x={80} y={136 + i * 34} size={14} tone={C.muted} anchor="start">{k}</SvgText>
                <rect x={300} y={116 + i * 34} width={150} height={26} rx={5} fill={C.bg} stroke={C.accent} strokeWidth={1.5} />
                <SvgText x={375} y={134 + i * 34} size={13} tone={C.text}>{v}</SvgText>
                {i === 0 && <Marker x={475} y={129} n={n} />}
                {i === 3 && <Marker x={475} y={231} n={n} tone={C.success} />}
                {i === 4 && <Marker x={475} y={265} n={n} tone={C.amber} />}
              </g>
            ))}
            <SvgText x={320} y={332} size={12} tone={C.amber}>Material profiles: request from Denner UK — not bundled in Cura</SvgText>
          </BrowserFrame>
        );
      }
      return (
        <BrowserFrame title="https://ultimaker.com/software/ultimaker-cura/">
          <rect x={70} y={90} width={340} height={150} rx={10} fill={C.elevated} />
          <SvgText x={90} y={125} size={16} tone={C.text} anchor="start">Official publisher page</SvgText>
          <SvgText x={90} y={155} size={13} tone={C.muted} anchor="start">✓ Padlock + exact domain</SvgText>
          <SvgText x={90} y={182} size={13} tone={C.muted} anchor="start">✓ Windows x64 / ARM64</SvgText>
          <rect x={90} y={200} width={170} height={28} rx={7} fill={C.accent} />
          <SvgText x={175} y={219} size={12} tone={C.bg}>Download for free</SvgText>
          <rect x={440} y={110} width={135} height={95} rx={10} fill={C.rose} fillOpacity={0.12} stroke={C.rose} strokeWidth={2} strokeDasharray="5 4" />
          <SvgText x={507} y={150} size={15} tone={C.rose}>ADVERT</SvgText>
          <SvgText x={507} y={175} size={12} tone={C.rose}>Avoid!</SvgText>
          <Marker x={420} y={46} n={1} />
          <Marker x={270} y={214} n={2} />
          <rect x={70} y={265} width={500} height={56} rx={10} fill={C.surface} stroke={C.border} strokeWidth={2} />
          <SvgText x={90} y={290} size={13} tone={C.text} anchor="start">File Properties → Digital Signatures → check publisher</SvgText>
          <SvgText x={90} y={310} size={12} tone={C.muted} anchor="start">Never disable Windows SmartScreen or antivirus</SvgText>
          <Marker x={555} y={290} n={3} tone={C.amber} />
        </BrowserFrame>
      );
    }
    case "stl-triangles":
      return (
        <>
          <path d="M320 70 L460 285 L180 285 Z" fill={C.accent} fillOpacity={0.12} stroke={C.accent} strokeWidth={2.5} />
          {[
            "M320 70 L265 180 L375 180 Z",
            "M265 180 L180 285 L320 285 Z",
            "M265 180 L375 180 L320 285 Z",
            "M375 180 L460 285 L320 285 Z",
            "M320 70 L320 125 L265 180",
            "M320 125 L375 180",
          ].map((d) => (
            <path key={d} d={d} fill="none" stroke={C.accent} strokeWidth={2} />
          ))}
          <Marker x={465} y={120} n={1} />
          <Marker x={160} y={285} n={2} tone={C.amber} />
          <Marker x={490} y={285} n={3} tone={C.sky} />
          <SvgText x={320} y={330} size={15} tone={C.muted}>.stl = surface triangles only (no colour or heat settings)</SvgText>
        </>
      );
    case "model-website":
    case "download-zip":
    case "import-library": {
      if (kind === "download-zip") {
        return (
          <>
            <rect x={110} y={90} width={150} height={180} rx={12} fill={C.elevated} stroke={C.amber} strokeWidth={3} />
            <rect x={168} y={110} width={34} height={60} rx={4} fill={C.amber} />
            <SvgText x={185} y={225} size={15} tone={C.text}>model.zip</SvgText>
            <rect x={280} y={110} width={180} height={110} rx={10} fill={C.surface} stroke={C.border} strokeWidth={2} />
            <SvgText x={370} y={140} size={12} tone={C.muted}>Right-click menu</SvgText>
            <rect x={290} y={155} width={160} height={30} rx={5} fill={C.accent} />
            <SvgText x={370} y={175} size={13} tone={C.bg}>Extract All…</SvgText>
            <Arrow d="M465 165 L515 165" tone={C.accent} />
            <rect x={520} y={120} width={90} height={110} rx={8} fill={C.accent} fillOpacity={0.15} stroke={C.accent} strokeWidth={2.5} />
            <SvgText x={565} y={180} size={14} tone={C.accent}>.stl</SvgText>
            <Marker x={100} y={90} n={1} tone={C.amber} />
            <Marker x={450} y={155} n={2} />
            <Marker x={580} y={110} n={3} tone={C.success} />
            <SvgText x={320} y={325} size={14} tone={C.muted}>Never use pre-sliced .gcode made for someone else&apos;s printer</SvgText>
          </>
        );
      }
      return (
        <BrowserFrame title={kind === "model-website" ? "www.thingiverse.com" : "My 3D Prints — New Project"}>
          <rect x={70} y={88} width={320} height={40} rx={10} fill={C.bg} stroke={C.border} strokeWidth={2} />
          <SvgText x={88} y={114} size={14} tone={C.muted} anchor="start">
            {kind === "model-website" ? "easy phone stand no supports" : "Choose .stl, .3mf or .obj file…"}
          </SvgText>
          <Marker x={400} y={108} n={1} />
          <rect x={70} y={150} width={150} height={110} rx={10} fill={C.elevated} stroke={C.success} strokeWidth={2} />
          <SvgText x={145} y={195} size={14} tone={C.success}>✓ Printed by</SvgText>
          <SvgText x={145} y={218} size={14} tone={C.success}>other makers</SvgText>
          <Marker x={220} y={150} n={2} tone={C.success} />
          <rect x={250} y={150} width={320} height={48} rx={10} fill={C.accent} />
          <SvgText x={410} y={180} size={15} tone={C.bg}>
            {kind === "model-website" ? "Download all files (.zip)" : "Save to My Projects"}
          </SvgText>
          <Marker x={570} y={140} n={3} />
          <SvgText x={320} y={305} size={14} tone={C.muted}>
            {kind === "model-website" ? "Check 'Makes' photos before downloading" : "Stored privately in your browser — no upload"}
          </SvgText>
        </BrowserFrame>
      );
    }
    case "tinkercad-workplane":
    case "solid-hole":
    case "align-group":
    case "export-stl":
    case "phone-stand-shape":
    case "cable-organiser-shape":
    case "grinder-parts":
    case "grinder-lid": {
      return (
        <BrowserFrame title="www.tinkercad.com — 3D Design">
          {/* Right shapes panel */}
          <rect x={458} y={66} width={142} height={282} fill={C.elevated} />
          <SvgText x={529} y={90} size={12} tone={C.muted}>Basic Shapes</SvgText>
          <rect x={475} y={104} width={28} height={28} rx={3} fill={C.rose} />
          <ellipse cx={545} cy={118} rx={18} ry={10} fill={C.rose} />
          <rect x={527} y={118} width={36} height={18} fill={C.rose} />
          <rect x={472} y={165} width={112} height={30} rx={6} fill={C.bg} stroke={C.border} strokeWidth={1.5} />
          <SvgText x={528} y={185} size={11} tone={C.text}>Solid / Hole</SvgText>
          {kind === "export-stl" && (
            <g className="pulse-target">
              <rect x={470} y={220} width={116} height={34} rx={7} fill={C.accent} />
              <SvgText x={528} y={242} size={13} tone={C.bg}>Export → .STL</SvgText>
            </g>
          )}
          {(kind === "align-group" || kind === "solid-hole") && (
            <g>
              <rect x={470} y={215} width={116} height={30} rx={6} fill={C.sky} fillOpacity={0.2} stroke={C.sky} strokeWidth={1.5} />
              <SvgText x={528} y={235} size={12} tone={C.sky}>Align (L)</SvgText>
              <rect x={470} y={255} width={116} height={32} rx={6} fill={C.accent} />
              <SvgText x={528} y={276} size={12} tone={C.bg}>Group (Ctrl+G)</SvgText>
            </g>
          )}
          {/* Workplane grid */}
          <Grid x={56} y={80} w={390} h={256} step={22} tone={C.sky} />
          {kind === "tinkercad-workplane" && (
            <g>
              <path d="M220 230 L220 165 L290 165 L290 230 Z" fill={C.rose} opacity={0.85} />
              <path d="M220 165 L240 148 L310 148 L290 165 Z" fill={C.rose} opacity={0.6} />
              <path d="M290 165 L310 148 L310 213 L290 230 Z" fill={C.rose} opacity={0.7} />
              <rect x={216} y={226} width={8} height={8} fill={C.text} />
              <path d="M255 148 L255 108" stroke={C.text} strokeWidth={2} />
              <path d="M248 115 L255 103 L262 115 Z" fill={C.text} />
              <Marker x={475} y={100} n={1} />
              <Marker x={70} y={310} n={2} tone={C.sky} />
              <Marker x={205} y={228} n={3} />
            </g>
          )}
          {(kind === "solid-hole" || kind === "align-group") && (
            <g>
              <ellipse cx={245} cy={230} rx={90} ry={32} fill={kind === "align-group" ? C.accent : C.rose} opacity={0.85} />
              <rect x={155} y={160} width={180} height={70} fill={kind === "align-group" ? C.accent : C.rose} opacity={0.85} />
              <ellipse cx={245} cy={160} rx={90} ry={32} fill={kind === "align-group" ? C.accent : C.rose} stroke={C.bg} strokeWidth={2} />
              <ellipse cx={245} cy={160} rx={kind === "align-group" ? 48 : 56} ry={kind === "align-group" ? 17 : 20} fill={kind === "align-group" ? C.bg : C.elevated} stroke={C.text} strokeWidth={2} strokeDasharray={kind === "align-group" ? "0" : "5 4"} />
              <Marker x={155} y={160} n={1} />
              <Marker x={310} y={140} n={2} tone={C.sky} />
              <Marker x={245} y={265} n={3} tone={C.amber} />
            </g>
          )}
          {kind === "export-stl" && (
            <g className="pulse-target">
              <rect x={120} y={130} width={230} height={150} rx={12} fill={C.surface} stroke={C.accent} strokeWidth={2.5} />
              <SvgText x={235} y={165} size={14} tone={C.text}>For 3D Print</SvgText>
              <rect x={145} y={190} width={180} height={48} rx={8} fill={C.accent} />
              <SvgText x={235} y={220} size={18} tone={C.bg}>.STL</SvgText>
              <Marker x={350} y={130} n={1} />
              <Marker x={586} y={220} n={2} />
              <Marker x={235} y={250} n={3} />
            </g>
          )}
          {(kind === "grinder-parts" || kind === "grinder-lid") && (
            <g>
              {/* Cup cross-section */}
              <path d="M95 250 L95 165 L110 165 L110 230 L210 230 L210 165 L225 165 L225 250 Z" fill={C.amber} opacity={0.9} />
              <SvgText x={160} y={278} size={12} tone={C.amber}>Smooth cup</SvgText>
              {/* Lid cross-section */}
              <path d="M260 165 L420 165 L420 182 L260 182 Z" fill={C.accent} opacity={0.9} />
              {kind === "grinder-lid" && (
                <path d="M290 182 L290 218 L306 218 L306 182 M374 182 L374 218 L390 218 L390 182" fill={C.accent} opacity={0.9} />
              )}
              <SvgText x={340} y={148} size={12} tone={C.accent}>{kind === "grinder-lid" ? "56 mm disc + 47 mm ring" : "Smooth lid (NO teeth)"}</SvgText>
              <Marker x={90} y={200} n={1} tone={C.amber} />
              <Marker x={160} y={215} n={2} tone={C.success} />
              <Marker x={340} y={165} n={3} />
            </g>
          )}
          {kind === "phone-stand-shape" && (
            <g>
              <rect x={100} y={245} width={270} height={24} fill={C.sky} opacity={0.9} />
              <path d="M140 245 L140 130 L260 245 Z" fill={C.sky} opacity={0.75} />
              <rect x={100} y={215} width={45} height={30} fill={C.sky} />
              <rect x={190} y={215} width={45} height={30} fill={C.sky} />
              <Marker x={110} y={270} n={1} />
              <Marker x={150} y={130} n={2} />
              <Marker x={167} y={230} n={3} tone={C.amber} />
            </g>
          )}
          {kind === "cable-organiser-shape" && (
            <g>
              <rect x={85} y={235} width={300} height={26} fill={C.accent} opacity={0.85} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect key={i} x={85 + i * 52} y={175} width={32} height={60} fill={C.accent} opacity={0.85} />
              ))}
              {[0, 1, 2].map((i) => (
                <line key={i} x1={133 + i * 104} y1={120} x2={133 + i * 104} y2={235} stroke={C.amber} strokeWidth={4} />
              ))}
              <Marker x={85} y={265} n={1} />
              <Marker x={133} y={190} n={2} tone={C.amber} />
              <Marker x={340} y={170} n={3} />
            </g>
          )}
        </BrowserFrame>
      );
    }
    case "slicer-pipeline": {
      const items = [
        { x: 85, label: "STL", sub: "3D shape", tone: C.sky },
        { x: 245, label: "Slicer", sub: "Cut layers", tone: C.accent },
        { x: 405, label: "SD / USB", sub: "Print file", tone: C.amber },
        { x: 555, label: "Print", sub: "Object!", tone: C.success },
      ];
      return (
        <>
          {items.map((item, i) => (
            <g key={item.label}>
              <rect x={item.x - 60} y={115} width={120} height={120} rx={16} fill={C.elevated} stroke={item.tone} strokeWidth={3} />
              <SvgText x={item.x} y={170} size={18} tone={item.tone}>{item.label}</SvgText>
              <SvgText x={item.x} y={198} size={12} tone={C.muted}>{item.sub}</SvgText>
              <Marker x={item.x} y={92} n={i + 1} tone={item.tone} />
              {i < 3 && <Arrow d={`M${item.x + 64} 175 L${item.x + 92} 175`} tone={C.muted} />}
            </g>
          ))}
          <SvgText x={320} y={305} size={15} tone={C.muted}>A printer cannot print an STL directly — always slice first</SvgText>
        </>
      );
    }
    case "place-on-bed":
      return (
        <>
          <Grid x={110} y={100} w={420} h={220} step={28} tone={C.border} />
          <rect x={110} y={100} width={420} height={220} fill="none" stroke={C.accent} strokeWidth={3} />
          <path d="M250 260 L310 260 L310 195 L250 195 Z" fill={C.accent} opacity={0.85} className="pulse-target" />
          <path d="M310 195 L335 175 L335 240 L310 260 Z" fill={C.accent} opacity={0.65} />
          <path d="M250 195 L275 175 L335 175 L310 195 Z" fill={C.accent} />
          <rect x={132} y={122} width={376} height={176} fill="none" stroke={C.amber} strokeWidth={2} strokeDasharray="6 5" />
          <Marker x={245} y={260} n={1} />
          <Marker x={115} y={100} n={2} />
          <Marker x={508} y={122} n={3} tone={C.amber} />
          <SvgText x={320} y={355} size={13} tone={C.muted}>Bottom flat on grid · 5 mm inside edge for brim</SvgText>
        </>
      );
    case "layer-height":
      return (
        <>
          {[
            { x: 135, layers: 8, h: 14, label: "0.10 mm", tone: C.sky },
            { x: 320, layers: 4, h: 28, label: "0.20 mm ★", tone: C.accent },
            { x: 505, layers: 3, h: 37, label: "0.30 mm", tone: C.amber },
          ].map((col, idx) => (
            <g key={col.label}>
              {Array.from({ length: col.layers }, (_, i) => (
                <rect key={i} x={col.x - 65} y={275 - (i + 1) * col.h} width={130} height={col.h - 3} rx={3} fill={col.tone} opacity={0.45 + (i / col.layers) * 0.5} />
              ))}
              <SvgText x={col.x} y={308} size={14} tone={col.tone}>{col.label}</SvgText>
              <Marker x={col.x - 65} y={85} n={idx + 1} tone={col.tone} />
            </g>
          ))}
          <line x1={40} y1={278} x2={600} y2={278} stroke={C.border} strokeWidth={3} />
          <SvgText x={320} y={348} size={13} tone={C.muted}>Start at 0.20 mm (Normal) — good detail without doubling print time</SvgText>
        </>
      );
    case "infill":
      return (
        <>
          <rect x={190} y={70} width={260} height={240} rx={10} fill={C.accent} fillOpacity={0.15} stroke={C.accent} strokeWidth={14} />
          <path d="M205 110 L435 110 M205 270 L435 270" stroke={C.accent} strokeWidth={10} />
          {[-60, -20, 20, 60, 100, 140, 180].map((offset) => (
            <g key={offset}>
              <line x1={200 + offset} y1={115} x2={320 + offset} y2={265} stroke={C.sky} strokeWidth={2.5} opacity={0.8} />
              <line x1={320 + offset} y1={115} x2={200 + offset} y2={265} stroke={C.sky} strokeWidth={2.5} opacity={0.8} />
            </g>
          ))}
          <Marker x={180} y={190} n={1} />
          <Marker x={320} y={70} n={2} />
          <Marker x={455} y={190} n={3} tone={C.sky} />
          <SvgText x={320} y={350} size={14} tone={C.muted}>15% infill default — solid outside, light grid inside</SvgText>
        </>
      );
    case "supports":
      return (
        <>
          <line x1={100} y1={310} x2={540} y2={310} stroke={C.border} strokeWidth={6} />
          {/* Overhang T-shape */}
          <rect x={270} y={180} width={100} height={130} fill={C.accent} opacity={0.85} />
          <rect x={150} y={110} width={340} height={70} rx={6} fill={C.accent} opacity={0.85} />
          {/* Zigzag supports */}
          <path d="M185 310 L200 285 L185 260 L200 235 L185 210 L200 182" fill="none" stroke={C.amber} strokeWidth={4} />
          <path d="M440 310 L455 285 L440 260 L455 235 L440 210 L455 182" fill="none" stroke={C.amber} strokeWidth={4} />
          <Marker x={150} y={145} n={1} />
          <Marker x={175} y={245} n={2} tone={C.amber} />
          <Marker x={520} y={245} n={3} tone={C.success} />
          <SvgText x={530} y={270} size={12} tone={C.muted} anchor="end">Snap off</SvgText>
          <SvgText x={530} y={288} size={12} tone={C.muted} anchor="end">after print</SvgText>
        </>
      );
    case "brim":
    case "trouble-warp": {
      const warp = kind === "trouble-warp";
      return (
        <>
          <path d="M140 290 L240 230 L500 230 L400 290 Z" fill={warp ? C.rose : C.amber} fillOpacity={0.25} stroke={warp ? C.rose : C.amber} strokeWidth={3} />
          <path d={warp ? "M190 290 L260 245 L460 245 L400 235 L460 230 L500 245 L400 290 Z" : "M195 288 L265 245 L445 245 L375 288 Z"} fill={C.accent} opacity={0.85} />
          <Marker x={380} y={262} n={1} />
          <Marker x={160} y={282} n={2} tone={warp ? C.rose : C.amber} />
          <Marker x={505} y={225} n={3} tone={C.success} />
          <SvgText x={320} y={345} size={14} tone={C.muted}>
            {warp ? "Clean bed + Brim ON + no cold draughts = flat corners" : "5 mm single-layer rim holds the base down"}
          </SvgText>
        </>
      );
    }
    case "spool-label-temp":
      return (
        <>
          <Spool cx={170} cy={185} r={88} filament={C.accent} />
          <rect x={112} y={152} width={116} height={66} rx={8} fill={C.surface} stroke={C.border} strokeWidth={2} />
          <SvgText x={170} y={176} size={14} tone={C.accent}>PLA 1.75 mm</SvgText>
          <SvgText x={170} y={202} size={12} tone={C.muted}>Read spool label</SvgText>
          <Arrow d="M280 185 L355 185" tone={C.accent} />
          <rect x={370} y={105} width={200} height={160} rx={14} fill={C.elevated} stroke={C.border} strokeWidth={2.5} />
          <SvgText x={470} y={145} size={14} tone={C.muted}>Slicer material</SvgText>
          <rect x={395} y={165} width={150} height={40} rx={8} fill={C.accent} />
          <SvgText x={470} y={192} size={16} tone={C.bg}>PLA ✓</SvgText>
          <SvgText x={462} y={236} size={12} tone={C.amber} bold={false}>Match your spool!</SvgText>
          <Marker x={170} y={80} n={1} />
          <Marker x={470} y={95} n={2} />
          <Marker x={558} y={256} n={3} tone={C.amber} />
        </>
      );
    case "save-gcode":
      return (
        <>
          <rect x={90} y={90} width={220} height={170} rx={14} fill={C.elevated} stroke={C.border} strokeWidth={2.5} />
          <SvgText x={200} y={130} size={14} tone={C.muted}>Estimate</SvgText>
          <SvgText x={200} y={168} size={20} tone={C.accent}>1 hr 25 min</SvgText>
          <SvgText x={200} y={202} size={16} tone={C.text}>18 g of PLA</SvgText>
          <Arrow d="M320 175 L385 175" tone={C.accent} />
          <path d="M400 105 h90 l22 22 v130 h-112 z" fill={C.sky} stroke={C.bg} strokeWidth={3} />
          <SvgText x={456} y={185} size={15} tone={C.bg}>POT01</SvgText>
          <rect x={460} y={285} width={120} height={36} rx={8} fill={C.surface} stroke={C.success} strokeWidth={2} />
          <SvgText x={520} y={308} size={13} tone={C.success}>Eject safely ⏏</SvgText>
          <Marker x={95} y={90} n={1} />
          <Marker x={512} y={110} n={2} tone={C.sky} />
          <Marker x={520} y={272} n={3} tone={C.success} />
        </>
      );
    case "sd-insert-front":
      return (
        <>
          <PlaySmartBody x={215} y={50} />
          <path d="M70 130 h50 l14 14 v76 h-64 z" fill={C.sky} stroke={C.bg} strokeWidth={2.5} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={80 + i * 11} y={136} width={6} height={18} fill={C.amber} />
          ))}
          <Arrow d="M145 175 L232 245" tone={C.accent} />
          <Marker x={102} y={125} n={1} tone={C.amber} />
          <Marker x={415} y={260} n={2} />
          <SvgText x={428} y={265} size={12} tone={C.muted} anchor="start">USB port</SvgText>
          <Marker x={320} y={270} n={3} />
        </>
      );
    case "first-layer":
    case "trouble-first-layer": {
      if (kind === "trouble-first-layer") {
        return (
          <>
            <line x1={90} y1={250} x2={550} y2={285} stroke={C.sky} strokeWidth={10} />
            <Nozzle x={320} y={130} hot={false} />
            <path d="M120 246 L300 261" stroke={C.rose} strokeWidth={2} />
            <path d="M340 256 L530 278" stroke={C.amber} strokeWidth={7} strokeDasharray="12 8" strokeLinecap="round" />
            <Marker x={150} y={220} n={1} tone={C.rose} />
            <Marker x={480} y={235} n={2} tone={C.amber} />
            <Marker x={320} y={110} n={3} />
            <SvgText x={320} y={340} size={14} tone={C.muted}>Squashed one side + loose other side = unlevel bed</SvgText>
          </>
        );
      }
      const cols = [
        { x: 130, label: "GOOD ✓", tone: C.success, w: 7, dash: undefined },
        { x: 320, label: "TOO HIGH", tone: C.amber, w: 5, dash: "10 10" },
        { x: 510, label: "TOO LOW", tone: C.rose, w: 1.5, dash: "24 14" },
      ];
      return (
        <>
          {cols.map((col, idx) => (
            <g key={col.label}>
              <rect x={col.x - 82} y={80} width={164} height={210} rx={12} fill={C.elevated} stroke={col.tone} strokeWidth={2} />
              {[0, 1, 2, 3, 4].map((r) => (
                <line
                  key={r}
                  x1={col.x - 62}
                  y1={120 + r * 22}
                  x2={col.x + 62}
                  y2={120 + r * 22}
                  stroke={col.tone}
                  strokeWidth={col.w}
                  strokeLinecap="round"
                  strokeDasharray={col.dash}
                />
              ))}
              <SvgText x={col.x} y={258} size={13} tone={col.tone}>{col.label}</SvgText>
              <Marker x={col.x} y={72} n={idx + 1} tone={col.tone} />
            </g>
          ))}
          <SvgText x={320} y={338} size={14} tone={C.muted}>Stay and watch until the whole first outline is down</SvgText>
        </>
      );
    }
    case "cool-bed":
    case "lift-print":
    case "wipe-exterior":
    case "nozzle-care":
    case "trouble-knock":
    case "trouble-spaghetti":
    case "trouble-support": {
      if (kind === "trouble-spaghetti") {
        return (
          <>
            <line x1={120} y1={300} x2={520} y2={300} stroke={C.sky} strokeWidth={10} />
            <path d="M170 290 q 40 -50 90 0 t 100 -10 t 90 5" fill="none" stroke={C.amber} strokeWidth={5} className="flow-line" />
            <Nozzle x={350} y={70} />
            <path d="M320 140 q 30 -45 60 0 q 20 30 -30 40 q -50 -10 -30 -40" fill={C.rose} opacity={0.75} />
            <rect x={445} y={90} width={130} height={48} rx={10} fill={C.rose} />
            <SvgText x={510} y={120} size={16} tone={C.bg}>Cancel ✕</SvgText>
            <Marker x={200} y={250} n={1} tone={C.amber} />
            <Marker x={385} y={140} n={2} tone={C.rose} />
            <Marker x={565} y={90} n={3} tone={C.rose} />
            <SvgText x={320} y={345} size={14} tone={C.muted}>Tap Cancel, let it park and cool before cleaning</SvgText>
          </>
        );
      }
      if (kind === "trouble-knock") {
        return (
          <>
            <Spool cx={150} cy={185} r={72} filament={C.rose} />
            <path d="M110 140 C210 120 120 230 240 200" fill="none" stroke={C.rose} strokeWidth={5} />
            <rect x={380} y={120} width={120} height={120} rx={16} fill={C.elevated} stroke={C.border} strokeWidth={3} />
            <SvgText x={440} y={175} size={16} tone={C.amber}>Knock!</SvgText>
            <SvgText x={440} y={205} size={16} tone={C.amber}>Click!</SvgText>
            <Marker x={120} y={135} n={1} tone={C.rose} />
            <Marker x={500} y={120} n={2} />
            <Marker x={320} y={300} n={3} tone={C.accent} />
            <SvgText x={320} y={330} size={14} tone={C.muted}>Untangle spool · fresh angled tip · check nozzle gap</SvgText>
          </>
        );
      }
      if (kind === "nozzle-care") {
        return (
          <>
            <Nozzle x={260} y={80} hot={false} />
            <path d="M260 150 q 14 24 -4 42" fill="none" stroke={C.amber} strokeWidth={5} />
            <path d="M370 130 L275 178 M380 142 L275 178" stroke={C.muted} strokeWidth={3} strokeLinecap="round" />
            <Marker x={210} y={95} n={1} tone={C.sky} />
            <Marker x={280} y={185} n={2} tone={C.amber} />
            <Marker x={480} y={220} n={3} tone={C.rose} />
            <SvgText x={480} y={250} size={13} tone={C.rose}>Never open covers</SvgText>
          </>
        );
      }
      if (kind === "trouble-support") {
        return (
          <>
            <rect x={210} y={120} width={220} height={120} rx={10} fill={C.accent} opacity={0.85} />
            <path d="M200 240 L215 265 L200 290 L215 315" stroke={C.amber} strokeWidth={5} fill="none" />
            <path d="M440 240 L425 265 L440 290 L425 315" stroke={C.amber} strokeWidth={5} fill="none" />
            <Marker x={200} y={275} n={1} tone={C.amber} />
            <Marker x={320} y={255} n={2} />
            <path d="M490 120 L560 180" stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
            <Arrow d="M525 150 L575 195" tone={C.rose} />
            <Marker x={560} y={120} n={3} tone={C.rose} />
            <SvgText x={320} y={350} size={14} tone={C.muted}>Cut AWAY from hands · sand rough brim edges</SvgText>
          </>
        );
      }
      // cool-bed / lift-print / wipe-exterior
      const isWipe = kind === "wipe-exterior";
      const isLift = kind === "lift-print";
      return (
        <>
          {isWipe ? <PlaySmartBody x={220} y={55} /> : (
            <>
              <rect x={130} y={250} width={380} height={16} rx={5} fill={isLift ? C.sky : C.sky} opacity={isLift ? 0.8 : 0.35} stroke={C.sky} strokeWidth={2} />
              <g className={isLift ? "pulse-target" : undefined} transform={isLift ? "translate(0,-55)" : undefined}>
                <path d="M250 250 L290 220 L390 220 L350 250 Z" fill={C.accent} />
                <rect x={250} y={200} width={100} height={50} fill={C.accent} opacity={0.85} />
                {isLift && <Arrow d="M300 185 L300 135" tone={C.success} />}
              </g>
            </>
          )}
          {isWipe ? (
            <>
              <path d="M390 120 L460 110 L470 160 L400 170 Z" fill={C.accent} opacity={0.85} className="pulse-target" />
              <Marker x={180} y={60} n={1} tone={C.rose} />
              <Marker x={460} y={110} n={2} />
              <Marker x={320} y={270} n={3} tone={C.amber} />
            </>
          ) : (
            <>
              <rect x={470} y={100} width={110} height={64} rx={10} fill={C.elevated} stroke={isLift ? C.success : C.sky} strokeWidth={2.5} />
              <SvgText x={525} y={140} size={20} tone={isLift ? C.success : C.sky}>{isLift ? "22°C ✓" : "60°C → 22°C"}</SvgText>
              <Marker x={470} y={132} n={1} tone={C.sky} />
              <Marker x={400} y={200} n={2} tone={C.success} />
              <Marker x={235} y={250} n={3} tone={C.amber} />
            </>
          )}
          <SvgText x={320} y={330} size={14} tone={C.muted}>
            {isWipe ? "Power OFF · slightly damp cloth · gentle on screen" : isLift ? "Lift gently by hand once completely cool" : "Wait for bed °C to return to room temperature"}
          </SvgText>
        </>
      );
    }
    case "parcel-waiting":
      return (
        <>
          {/* Delivery parcel */}
          <path d="M80 130 L175 90 L270 130 L175 170 Z" fill={C.amber} fillOpacity={0.25} stroke={C.amber} strokeWidth={3} />
          <path d="M80 130 L80 240 L175 285 L175 170 Z" fill={C.elevated} stroke={C.amber} strokeWidth={3} />
          <path d="M270 130 L270 240 L175 285 L175 170 Z" fill={C.surface} stroke={C.amber} strokeWidth={3} />
          <rect x={105} y={192} width={48} height={34} rx={4} fill={C.bg} stroke={C.border} strokeWidth={2} />
          <SvgText x={129} y={214} size={11} tone={C.muted}>LABEL?</SvgText>
          <Marker x={75} y={110} n={1} tone={C.amber} />

          <Arrow d="M290 190 L365 190" tone={C.muted} />

          {/* Locked badge in middle */}
          <rect x={315} y={112} width={125} height={44} rx={22} fill={C.amber} fillOpacity={0.15} stroke={C.amber} strokeWidth={2.5} />
          <SvgText x={377} y={140} size={13} tone={C.amber}>EXPECTED</SvgText>
          <Marker x={395} y={235} n={2} tone={C.rose} />
          <rect x={360} y={260} width={18} height={16} rx={3} fill={C.rose} />
          <path d="M363 260 v-6 a6 6 0 0 1 12 0 v6" fill="none" stroke={C.rose} strokeWidth={3} />
          <SvgText x={388} y={274} size={12} tone={C.rose} anchor="start">Locked</SvgText>

          {/* Checklist on arrival */}
          <rect x={460} y={80} width={150} height={210} rx={14} fill={C.elevated} stroke={C.accent} strokeWidth={2.5} />
          <SvgText x={535} y={110} size={13} tone={C.accent}>WHEN IT ARRIVES</SvgText>
          {["Unplug first", "Base label", "Front screen", "Right scale"].map((t, i) => (
            <g key={t}>
              <rect x={475} y={130 + i * 34} width={16} height={16} rx={3} fill={C.bg} stroke={C.success} strokeWidth={2} />
              <SvgText x={500} y={143 + i * 34} size={12} tone={C.text} anchor="start">{t}</SvgText>
            </g>
          ))}
          <Marker x={595} y={80} n={3} tone={C.success} />
          <SvgText x={320} y={345} size={14} tone={C.muted}>Expected ≠ confirmed — prepare your space and PC while you wait</SvgText>
        </>
      );

    case "spool-look":
      return (
        <>
          <Spool cx={170} cy={175} r={96} filament={C.accent} />
          <path d="M245 220 C320 250 340 190 400 200" fill="none" stroke={C.accent} strokeWidth={4} className="flow-line" />
          <Marker x={90} y={95} n={1} />
          {/* Spool label card */}
          <rect x={390} y={75} width={200} height={130} rx={12} fill={C.elevated} stroke={C.success} strokeWidth={2.5} />
          <SvgText x={490} y={110} size={20} tone={C.success}>PLA · 1.75 mm</SvgText>
          <SvgText x={490} y={140} size={13} tone={C.text} bold={false}>Maker&apos;s temp range</SvgText>
          <SvgText x={490} y={164} size={13} tone={C.text} bold={false}>Net weight (e.g. 1 kg)</SvgText>
          <SvgText x={490} y={186} size={12} tone={C.muted} bold={false}>Read label before buying</SvgText>
          <Marker x={575} y={75} n={2} tone={C.success} />
          {/* Tucked end + dry bag */}
          <rect x={395} y={235} width={190} height={68} rx={10} fill={C.sky} fillOpacity={0.12} stroke={C.sky} strokeWidth={2} />
          <SvgText x={490} y={263} size={13} tone={C.sky}>Tuck loose end in</SvgText>
          <SvgText x={490} y={286} size={12} tone={C.muted} bold={false}>Store sealed &amp; dry</SvgText>
          <Marker x={380} y={200} n={3} tone={C.amber} />
          <Marker x={575} y={235} n={4} tone={C.sky} />
          <SvgText x={320} y={348} size={12} tone={C.muted} bold={false}>PlaySmart: open 1.75 mm spool · 250S: chipped 750 g cartridge ONLY</SvgText>
        </>
      );

    case "pc-prep":
      return (
        <>
          {/* Laptop */}
          <rect x={70} y={65} width={260} height={175} rx={12} fill={C.elevated} stroke={C.border} strokeWidth={3} />
          <rect x={86} y={82} width={228} height={142} rx={6} fill={C.bg} />
          <path d="M45 240 L355 240 L375 265 L25 265 Z" fill={C.surface} stroke={C.border} strokeWidth={3} />
          <SvgText x={200} y={112} size={13} tone={C.accent}>Settings &gt; System &gt; About</SvgText>
          <rect x={105} y={128} width={190} height={34} rx={6} fill={C.accent} fillOpacity={0.15} stroke={C.accent} strokeWidth={1.5} />
          <SvgText x={200} y={150} size={13} tone={C.text}>System type: x64-based</SvgText>
          <SvgText x={200} y={188} size={12} tone={C.success}>Free disk space: 5 GB+ ✓</SvgText>
          <Marker x={55} y={65} n={1} />
          <Marker x={320} y={210} n={2} tone={C.success} />
          {/* SD card + USB reader */}
          <path d="M415 95 h54 l16 16 v84 h-70 z" fill={C.sky} stroke={C.bg} strokeWidth={2.5} />
          <SvgText x={450} y={150} size={14} tone={C.bg}>SD</SvgText>
          <rect x={505} y={110} width={72} height={98} rx={10} fill={C.elevated} stroke={C.border} strokeWidth={2.5} />
          <rect x={527} y={95} width={28} height={20} rx={2} fill={C.muted} />
          <rect x={525} y={128} width={32} height={8} rx={2} fill={C.bg} />
          <SvgText x={541} y={180} size={10} tone={C.text} bold={false}>USB reader</SvgText>
          <Marker x={580} y={110} n={3} tone={C.sky} />
          {/* Documents folder */}
          <path d="M405 245 h60 l12 12 h110 a8 8 0 0 1 8 8 v55 a8 8 0 0 1 -8 8 h-182 a8 8 0 0 1 -8 -8 v-67 a8 8 0 0 1 8 -8 z" fill={C.amber} fillOpacity={0.25} stroke={C.amber} strokeWidth={2.5} />
          <SvgText x={496} y={297} size={12} tone={C.amber}>My 3D Prints</SvgText>
          <Marker x={595} y={250} n={4} tone={C.amber} />
        </>
      );

    case "dont-buy-yet":
      return (
        <>
          {[
            { x: 120, title: "Extra spools", sub: "& nozzles yet", icon: "spool" },
            { x: 320, title: "Mirror sites", sub: "'SmartPrep.exe'", icon: "web" },
            { x: 520, title: "Wrong plastic", sub: "2.85 mm / ABS", icon: "fil" },
          ].map((card, idx) => (
            <g key={card.title}>
              <rect x={card.x - 86} y={85} width={172} height={175} rx={14} fill={C.elevated} stroke={C.rose} strokeWidth={2} />
              <circle cx={card.x} cy={145} r={34} fill={C.rose} fillOpacity={0.12} stroke={C.rose} strokeWidth={3} />
              <path d={`M${card.x - 22} 123 L${card.x + 22} 167`} stroke={C.rose} strokeWidth={4} strokeLinecap="round" />
              <SvgText x={card.x} y={212} size={14} tone={C.text}>{card.title}</SvgText>
              <SvgText x={card.x} y={235} size={12} tone={C.muted}>{card.sub}</SvgText>
              <Marker x={card.x - 72} y={90} n={idx + 1} tone={C.rose} />
            </g>
          ))}
          <rect x={95} y={292} width={450} height={44} rx={22} fill={C.amber} fillOpacity={0.14} stroke={C.amber} strokeWidth={2} />
          <SvgText x={315} y={319} size={13} tone={C.amber}>Never copy forum G-code or temperatures</SvgText>
          <Marker x={545} y={314} n={4} tone={C.amber} />
        </>
      );

    case "airflow-distance":
      return (
        <>
          {/* Window with fresh air on left */}
          <rect x={45} y={70} width={110} height={130} rx={8} fill={C.sky} fillOpacity={0.12} stroke={C.sky} strokeWidth={3} />
          <line x1={100} y1={70} x2={100} y2={200} stroke={C.sky} strokeWidth={3} />
          <line x1={45} y1={135} x2={155} y2={135} stroke={C.sky} strokeWidth={3} />
          <Arrow d="M100 215 L100 245" tone={C.sky} />
          <SvgText x={100} y={268} size={12} tone={C.sky}>Fresh air</SvgText>
          <Marker x={45} y={70} n={1} tone={C.sky} />

          {/* Printer on table in middle-left */}
          <PlaySmartBody x={210} y={75} scale={0.68} />
          <line x1={190} y1={252} x2={375} y2={252} stroke={C.border} strokeWidth={6} />
          {/* Invisible particles / VOCs dots rising */}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={265 + i * 9} cy={70 - (i % 3) * 12} r={3.5} fill={C.amber} opacity={0.75} />
          ))}
          <SvgText x={282} y={40} size={12} tone={C.amber}>UFPs + VOCs</SvgText>
          <Marker x={360} y={90} n={2} tone={C.amber} />

          {/* Distance arrow */}
          <path d="M385 200 L470 200" stroke={C.success} strokeWidth={3} strokeDasharray="6 5" />
          <SvgText x={428} y={188} size={11} tone={C.success}>Step back</SvgText>
          <Marker x={428} y={220} n={3} tone={C.success} />

          {/* Person sitting back at desk */}
          <circle cx={535} cy={130} r={18} fill={C.accent} opacity={0.85} />
          <path d="M535 150 L535 210 L575 210 L575 245 M535 175 L560 195" fill="none" stroke={C.accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M512 165 L512 245 L565 245" fill="none" stroke={C.muted} strokeWidth={4} strokeLinecap="round" />
          <SvgText x={540} y={282} size={12} tone={C.text}>Check first layer,</SvgText>
          <SvgText x={540} y={300} size={12} tone={C.text}>then sit back</SvgText>
          <Marker x={600} y={120} n={4} tone={C.rose} />
          <SvgText x={320} y={345} size={13} tone={C.muted}>Keep children, pets &amp; anyone with asthma away while printing</SvgText>
        </>
      );

    case "cura-version-gap":
      return (
        <>
          {/* Left: Polaroid historical guide */}
          <rect x={45} y={70} width={255} height={235} rx={14} fill={C.elevated} stroke={C.amber} strokeWidth={2.5} />
          <SvgText x={172} y={102} size={14} tone={C.amber}>POLAROID V1.1 GUIDE</SvgText>
          <SvgText x={172} y={138} size={22} tone={C.text}>Cura 4.5.0</SvgText>
          <SvgText x={172} y={168} size={12} tone={C.muted}>+ Polaroid printer profile</SvgText>
          <SvgText x={172} y={190} size={12} tone={C.muted}>+ Polaroid PLA/PETG/P-Wood</SvgText>
          <rect x={70} y={218} width={205} height={56} rx={8} fill={C.rose} fillOpacity={0.12} stroke={C.rose} strokeWidth={1.5} />
          <SvgText x={172} y={241} size={12} tone={C.rose}>Extra Polaroid profiles:</SvgText>
          <SvgText x={172} y={261} size={12} tone={C.rose}>no official download now</SvgText>
          <Marker x={45} y={70} n={2} tone={C.amber} />
          <Marker x={290} y={305} n={3} tone={C.rose} />

          {/* Not-equal sign */}
          <SvgText x={320} y={196} size={34} tone={C.rose}>≠</SvgText>

          {/* Right: Cura 5.14.0 today */}
          <rect x={340} y={70} width={255} height={235} rx={14} fill={C.elevated} stroke={C.accent} strokeWidth={2.5} />
          <SvgText x={467} y={102} size={14} tone={C.accent}>AVAILABLE TODAY</SvgText>
          <SvgText x={467} y={138} size={22} tone={C.text}>Cura 5.14.0</SvgText>
          <SvgText x={467} y={168} size={12} tone={C.success}>Official UltiMaker download ✓</SvgText>
          <SvgText x={467} y={190} size={12} tone={C.muted}>NO Polaroid files built in</SvgText>
          <rect x={362} y={218} width={210} height={56} rx={8} fill={C.amber} fillOpacity={0.12} stroke={C.amber} strokeWidth={1.5} />
          <SvgText x={467} y={241} size={12} tone={C.amber}>Custom FFF start/end G-code</SvgText>
          <SvgText x={467} y={261} size={12} tone={C.amber}>&amp; temps: UNVERIFIED</SvgText>
          <Marker x={580} y={70} n={1} tone={C.accent} />
          <Marker x={590} y={305} n={4} tone={C.amber} />
          <SvgText x={320} y={350} size={13} tone={C.muted}>Verify PlaySmart G-code &amp; temperatures before printing a Cura file</SvgText>
        </>
      );

    case "sd-sample-file":
      return (
        <>
          {/* SD card */}
          <path d="M55 95 h86 l22 22 v150 h-108 z" fill={C.sky} stroke={C.bg} strokeWidth={3} />
          <rect x={72} y={125} width={74} height={42} rx={4} fill={C.surface} />
          <SvgText x={109} y={152} size={15} tone={C.text}>Original SD</SvgText>
          <SvgText x={109} y={225} size={11} tone={C.bg}>Copy to PC first!</SvgText>
          <Marker x={50} y={95} n={1} tone={C.sky} />
          <Marker x={168} y={265} n={4} tone={C.rose} />

          {/* File Explorer window */}
          <rect x={205} y={65} width={385} height={250} rx={12} fill={C.elevated} stroke={C.border} strokeWidth={2.5} />
          <rect x={205} y={65} width={385} height={32} rx={12} fill={C.surface} />
          <SvgText x={225} y={86} size={12} tone={C.muted} anchor="start">SD Card (E:) — copied backup on PC ✓</SvgText>
          {/* Ready-to-print gcode row */}
          <rect x={220} y={112} width={355} height={76} rx={8} fill={C.success} fillOpacity={0.12} stroke={C.success} strokeWidth={2} />
          <SvgText x={236} y={140} size={14} tone={C.success} anchor="start">sample.gcode</SvgText>
          <SvgText x={236} y={168} size={12} tone={C.text} anchor="start" bold={false}>Ready to print — no slicer needed!</SvgText>
          <Marker x={575} y={130} n={2} tone={C.success} />
          {/* STL design row */}
          <rect x={220} y={205} width={355} height={86} rx={8} fill={C.amber} fillOpacity={0.1} stroke={C.amber} strokeWidth={2} />
          <SvgText x={236} y={233} size={14} tone={C.amber} anchor="start">model.stl</SvgText>
          <SvgText x={236} y={258} size={12} tone={C.text} anchor="start" bold={false}>Printer CANNOT read .stl designs.</SvgText>
          <SvgText x={236} y={279} size={12} tone={C.muted} anchor="start" bold={false}>Needs verified profile &amp; G-code first.</SvgText>
          <Marker x={575} y={220} n={3} tone={C.amber} />
          <SvgText x={320} y={348} size={12} tone={C.muted} bold={false}>Some cards have no sample file — check before assuming</SvgText>
        </>
      );
    default:
      return <SvgText x={320} y={190} size={16} tone={C.muted}>Diagram</SvgText>;
  }
}

export function StepDiagram({ kind, replayKey = 0, className = "" }: StepDiagramProps) {
  const meta = getDiagramMeta(kind);
  const uid = useId();
  const titleId = `${uid}-title`;

  return (
    <figure
      className={`m-0 ${className}`}
      data-testid="step-diagram"
      data-diagram-kind={kind}
      data-replay-key={replayKey}
    >
      <div
        key={replayKey}
        className="diagram-replay rounded-2xl border border-border bg-bg overflow-hidden"
      >
        <svg
          viewBox="0 0 640 380"
          className="w-full h-auto max-h-[15rem] sm:max-h-[16.5rem] xl:max-h-[15rem] block mx-auto"
          role="img"
          aria-labelledby={titleId}
          preserveAspectRatio="xMidYMid meet"
        >
          <title id={titleId}>{meta.caption}</title>
          {renderScene(kind)}
        </svg>
      </div>
      <figcaption className="mt-3">
        <p className="text-sm font-semibold text-muted mb-2.5">{meta.caption}</p>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 list-none p-0 m-0">
          {meta.legend.map((item, idx) => (
            <li key={item} className="flex items-start gap-2.5 text-[0.95rem] text-text">
              <span
                aria-hidden="true"
                className="shrink-0 inline-flex items-center justify-center h-6 w-6 rounded-full bg-accent-soft text-accent border border-accent/50 text-xs font-extrabold mt-0.5"
              >
                {idx + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}
