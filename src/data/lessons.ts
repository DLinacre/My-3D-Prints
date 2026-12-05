import type { PrinterId, VerifiedPrinterId } from "./printers";
import { isVerifiedPrinter } from "./printers";
import { EMISSIONS_CITATION, EMISSIONS_SOURCES } from "./safety";
import type { ExternalSourceLink } from "./safety";

export type DiagramKind =
  | "anatomy-general"
  | "anatomy-playsmart"
  | "anatomy-250s"
  | "layers-fdm"
  | "filament-path"
  | "safe-table"
  | "box-playsmart"
  | "box-250s"
  | "serial-base"
  | "serial-rear"
  | "blue-tape"
  | "ptfe-connect"
  | "power-back"
  | "glass-bed-insert"
  | "holder-left"
  | "scale-right"
  | "lcd-welcome"
  | "pla-petg"
  | "diameter-175"
  | "cartridge-chip"
  | "cut-angle"
  | "load-levers"
  | "lcd-load"
  | "lcd-unload"
  | "cartridge-insert"
  | "change-filament-250s"
  | "clean-glass"
  | "zaxis-sheet"
  | "level-nuts"
  | "calibrate-paper"
  | "auto-level"
  | "official-download"
  | "sd-check"
  | "cura-custom"
  | "stl-triangles"
  | "model-website"
  | "download-zip"
  | "import-library"
  | "tinkercad-workplane"
  | "solid-hole"
  | "align-group"
  | "export-stl"
  | "slicer-pipeline"
  | "place-on-bed"
  | "layer-height"
  | "infill"
  | "supports"
  | "brim"
  | "spool-label-temp"
  | "save-gcode"
  | "sd-insert-front"
  | "sd-insert-back"
  | "first-layer"
  | "monitor-print"
  | "pause-print"
  | "cool-bed"
  | "lift-print"
  | "peel-sheet"
  | "wipe-exterior"
  | "nozzle-care"
  | "trouble-extrude"
  | "trouble-unload"
  | "trouble-first-layer"
  | "trouble-warp"
  | "trouble-knock"
  | "trouble-bed-heat"
  | "trouble-spaghetti"
  | "trouble-support"
  | "grinder-parts"
  | "grinder-lid"
  | "phone-stand-shape"
  | "cable-organiser-shape"
  | "parcel-waiting"
  | "spool-look"
  | "pc-prep"
  | "dont-buy-yet"
  | "airflow-distance"
  | "cura-version-gap"
  | "sd-sample-file";

export interface Callout {
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  label: string;
}

export interface LessonStep {
  id: string;
  appliesTo: "all" | VerifiedPrinterId[];
  title: string;
  explanation: string;
  why?: string;
  safety?: string;
  tip?: string;
  diagram: DiagramKind;
  callouts?: Callout[];
  source: string;
  actionLabel?: string;
  externalLink?: { label: string; href: string };
  /** Official Polaroid 3D video ID from OFFICIAL_VIDEOS (PlaySmart only). */
  videoId?: string;
  /** Extra primary references (e.g. HSE + NIOSH) shown as short links. */
  extraSources?: ExternalSourceLink[];
}

export interface Lesson {
  id: number;
  slug: string;
  title: string;
  shortGoal: string;
  minutes: number;
  requiresVerifiedPrinter: boolean;
  accent: "teal" | "amber" | "sky" | "rose";
  steps: LessonStep[];
}

export const LESSONS: Lesson[] = [
  {
    id: 1,
    slug: "what-is-a-3d-printer",
    title: "What is a 3D printer?",
    shortGoal: "Meet the parts of the machine and see how plastic becomes an object.",
    minutes: 4,
    requiresVerifiedPrinter: false,
    accent: "teal",
    steps: [
      {
        id: "l1-s1",
        appliesTo: "all",
        title: "A printer that builds upwards",
        explanation:
          "A 3D printer melts a thin plastic thread called filament. It draws one flat layer on a plate, moves up a tiny amount, and draws the next layer on top.",
        why: "Hundreds of thin layers stacked together become a solid object you can hold.",
        diagram: "layers-fdm",
        source: "Polaroid PlaySmart & ModelSmart 250S User Guides — FDM printing",
      },
      {
        id: "l1-s2-all",
        appliesTo: ["playsmart"],
        title: "Meet your PlaySmart",
        explanation:
          "Your PlaySmart has five main parts: the filament holder on the right, the clear PTFE guide tube, the extruder that pushes plastic, the hot nozzle at the bottom of the print head, and the glass print bed.",
        diagram: "anatomy-playsmart",
        source: "Polaroid PlaySmart User Guide, pp. 5–7, 11",
      },
      {
        id: "l1-s2-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Meet your ModelSmart 250S",
        explanation:
          "Your 250S has five main parts: the smart cartridge holder on the left, the filament tube, the print head and hot nozzle inside, the removable glass print bed, and the colour touchscreen on top.",
        diagram: "anatomy-250s",
        source: "Polaroid ModelSmart 250S User Guide, pp. 5–7",
      },
      {
        id: "l1-s2-general",
        appliesTo: "all",
        title: "The five main parts",
        explanation:
          "Most home 3D printers have the same five parts: a spool of plastic filament, a feeder motor, a heated nozzle, a flat print bed, and a control screen.",
        tip: "Identify your printer next so every diagram matches your exact machine.",
        diagram: "anatomy-general",
        source: "General FDM printer overview",
      },
      {
        id: "l1-s3",
        appliesTo: "all",
        title: "Follow the plastic's journey",
        explanation:
          "Plastic travels from the spool, down the guide tube, through motorised gears, and into the heated nozzle. The nozzle squeezes out a hair-thin line of soft plastic.",
        safety:
          "The nozzle gets hot enough to melt plastic and burn skin in a split second. Never touch the nozzle or reach inside while the printer is on, hot or moving.",
        diagram: "filament-path",
        source: "Polaroid User Guides — Safety Instructions (p. 4)",
      },
      {
        id: "l1-s4",
        appliesTo: "all",
        title: "Three words you will see",
        explanation:
          "CAD means designing a shape on a computer. An STL file is the finished shape. A slicer cuts that shape into layers so your printer knows where to move.",
        why: "You design or download an STL first. Then you slice it. Then you print it.",
        diagram: "slicer-pipeline",
        source: "Polaroid User Guides — How to Print",
      },
    ],
  },
  {
    id: 2,
    slug: "setting-up-the-printer",
    title: "Setting up the printer",
    shortGoal: "Unpack safely, connect every part and switch on for the first time.",
    minutes: 10,
    requiresVerifiedPrinter: true,
    accent: "amber",
    steps: [
      {
        id: "l2-s1",
        appliesTo: "all",
        title: "Choose a safe, steady table",
        explanation:
          "Put the printer on a flat, solid table in a ventilated room, away from where you sit all day, and away from curtains, paper, drinks and busy walkways.",
        why: "Wobble causes wavy prints. Gentle room ventilation clears invisible printing particles without a cold draught blowing straight onto the bed.",
        safety: "Keep the wall socket easy to reach so you can unplug quickly. Do not put the printer in a closed bedroom or right beside your desk chair.",
        diagram: "safe-table",
        source: "Polaroid User Guides — Safety Instructions (p. 4)",
      },
      {
        id: "l2-s2-play",
        appliesTo: ["playsmart"],
        title: "Check everything from the box",
        explanation:
          "Lift out the top foam tray. You should have the PlaySmart printer, a 1 kg PLA spool, the Precise Filament Holder & Scale, a PTFE tube, a heated glass bed, power cable, SD card, 3 spare nozzles and guides.",
        tip: "Lift the filament spool straight up first, then push the scale up through the hole under the foam.",
        diagram: "box-playsmart",
        source: "Polaroid PlaySmart User Guide, pp. 5–6",
        externalLink: {
          label: "See original manual page 5",
          href: "https://www.manualslib.com/manual/1592708/Polaroid-Playsmart.html?page=5",
        },
      },
      {
        id: "l2-s2-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Lift with two people",
        explanation:
          "Ask another adult to help you lift the ModelSmart 250S out of its box onto the table. Open the front door to find the glass bed, 750 g PLA cartridge, left-side holder with 4 screws, 24 V power brick, cables, filament tube, Z-Axis sheets and 512 MB SD card.",
        safety: "This printer is heavy. Never lift it alone.",
        diagram: "box-250s",
        source: "Polaroid ModelSmart 250S User Guide, pp. 4–6",
        externalLink: {
          label: "See original manual page 5",
          href: "https://www.manualslib.com/manual/1175118/Polaroid-Modelsmart-250s.html?page=5",
        },
      },
      {
        id: "l2-s3-play",
        appliesTo: ["playsmart"],
        title: "Write down your serial number first",
        explanation:
          "Switch off and unplug the printer. Carefully tip or lift it just enough to photograph the serial number label on the base, then set it flat again.",
        why: "You may need this serial number if you contact Denner UK for software. Save the photo in My Printer so you never have to lift it again.",
        safety: "Always unplug before lifting. The printer weighs about 5 kg.",
        diagram: "serial-base",
        source: "Polaroid PlaySmart User Guide, pp. 6, 13",
      },
      {
        id: "l2-s3-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Find your serial number without lifting",
        explanation:
          "Look at the label on the back of the printer or on the outer box. It starts with PL-250-. Later you can also tap Information on the top touchscreen.",
        safety: "Do not tilt or lift the 250S to look underneath.",
        diagram: "serial-rear",
        source: "Polaroid ModelSmart 250S User Guide, pp. 7, 27",
      },
      {
        id: "l2-s4-play",
        appliesTo: ["playsmart"],
        title: "Peel off the blue transport tape",
        explanation:
          "Open the front and carefully remove every piece of blue tape holding the heated print bed still. Check that no foam or packaging is left inside.",
        why: "Transport tape stops the bed moving in the box. The bed must be free to move up and down.",
        diagram: "blue-tape",
        source: "Polaroid PlaySmart User Guide, p. 6",
      },
      {
        id: "l2-s4-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Screw on the left cartridge holder",
        explanation:
          "Plug the small cable into the back of the filament cartridge holder. Line it up on the LEFT side of the printer and fit the 4 crosshead screws by hand.",
        why: "The cable lets the printer read the chip on your Polaroid cartridge so it knows the material and how much is left.",
        safety: "Hand-tighten only. Do not overtighten.",
        diagram: "holder-left",
        source: "Polaroid ModelSmart 250S User Guide, p. 6",
      },
      {
        id: "l2-s5-play",
        appliesTo: ["playsmart"],
        title: "Put the filament scale on the right",
        explanation:
          "Place the Polaroid Precise Filament Holder & Scale on the table to the RIGHT of the printer. Sit the spool on it so it can spin freely.",
        diagram: "scale-right",
        source: "Polaroid PlaySmart User Guide, p. 6 & official Polaroid 3D tutorial",
        videoId: "playsmart-holder",
      },
      {
        id: "l2-s5-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Slide in the glass print bed",
        explanation:
          "Hold the glass bed at a slight angle. Slide its back edge under the metal ridge at the back of the print area, then lower the front onto the two magnets.",
        safety: "Glass edges can chip. Hold the glass with two hands and never force it.",
        diagram: "glass-bed-insert",
        source: "Polaroid ModelSmart 250S User Guide, p. 7",
      },
      {
        id: "l2-s6-play",
        appliesTo: ["playsmart"],
        title: "Connect the clear PTFE tube",
        explanation:
          "Push one end of the clear tube firmly into the top of the print head. Push the other end into the extruder feeder. Both ends should sit fully home.",
        why: "This smooth tube guides the plastic thread so it cannot buckle on its way to the hot nozzle.",
        diagram: "ptfe-connect",
        source: "Polaroid PlaySmart User Guide, p. 7",
      },
      {
        id: "l2-s6-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Insert the SD card before anything else",
        explanation:
          "Push the supplied SD card into the slot on the BACK of the printer. Connect the 3 m USB cable to your PC later if you use one.",
        why: "The ModelSmart 250S must always have an SD card inserted to print — even when printing over USB.",
        diagram: "sd-insert-back",
        source: "Polaroid ModelSmart 250S User Guide, p. 7",
      },
      {
        id: "l2-s7",
        appliesTo: "all",
        title: "Plug in and switch on at the back",
        explanation:
          "Connect the power lead firmly to the printer, then to the wall socket. Flip the power switch on the back of the printer.",
        diagram: "power-back",
        source: "Polaroid PlaySmart User Guide p. 7; ModelSmart 250S User Guide p. 7",
      },
      {
        id: "l2-s8-play",
        appliesTo: ["playsmart"],
        title: "Follow the welcome screen",
        explanation:
          "On the front screen, choose English and tap Start. You can skip Wi-Fi and the mobile app for now — tap Next until you reach Finish.",
        why: "You can print from an SD card or USB stick without Wi-Fi or the phone app. Firmware update servers may no longer be available since Polaroid 3D support closed.",
        diagram: "lcd-welcome",
        source: "Polaroid PlaySmart User Guide, p. 7 & official Polaroid 3D setup video",
        videoId: "playsmart-setup",
      },
      {
        id: "l2-s8-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Check the Main Menu",
        explanation:
          "Wait for the top touchscreen to show the Main Menu: Change Filament, Preheat, Information, Print, Settings and Shutdown. Leave the old Doby camera app for later — its service may no longer work.",
        tip: "Tap Information to see your firmware version (for example 1.5.21 / p1.5.9).",
        diagram: "lcd-welcome",
        source: "Polaroid ModelSmart 250S User Guide, pp. 25–27",
      },
    ],
  },
  {
    id: 3,
    slug: "understanding-filament",
    title: "Understanding filament",
    shortGoal: "Know which plastic your printer can use and how to check a spool.",
    minutes: 5,
    requiresVerifiedPrinter: true,
    accent: "sky",
    steps: [
      {
        id: "l3-s1",
        appliesTo: "all",
        title: "Start with PLA",
        explanation:
          "Filament is plastic thread wound onto a reel. PLA is the easiest type for beginners to print, and PLA is what came in a new PlaySmart or 250S box.",
        why: "PLA melts predictably and shrinks very little, so your first object is much more likely to stick and succeed.",
        diagram: "pla-petg",
        source: "Polaroid User Guides — Box Contents & Technical Specifications",
      },
      {
        id: "l3-s1b",
        appliesTo: "all",
        title: "PLA still puts invisible particles into the air",
        explanation:
          "Melting ANY plastic — including PLA — releases tiny invisible particles and chemical vapours (VOCs). A mild or sweet smell does NOT mean the air is harmless.",
        why: "UK HSE (RR1146) and US NIOSH (2024-103) both measured ultrafine particles and VOCs from PLA. PLA usually emits less than ABS, but it is not emission-free, and long-term effects are uncertain.",
        safety:
          "Print in a well-ventilated room, watch the first layer, then step back instead of sitting beside the printer. Keep children, pets and anyone with asthma away while it runs, and follow the Polaroid manual and filament safety sheet.",
        tip: "HSE RR1146 advises using filament from a reputable supplier and — once you have a verified profile — the lowest nozzle temperature inside the maker's recommended range. With a filtered/ventilated enclosure, HSE allowed about 20 minutes after printing before opening it.",
        diagram: "airflow-distance",
        source: EMISSIONS_CITATION,
        extraSources: [EMISSIONS_SOURCES.hseRR1146, EMISSIONS_SOURCES.nioshSummary, EMISSIONS_SOURCES.nioshGuide],
      },
      {
        id: "l3-s2-play",
        appliesTo: ["playsmart"],
        title: "What the PlaySmart supports",
        explanation:
          "The PlaySmart User Guide verifies three materials: PLA (easiest), PETG (tougher, slightly bendy) and P-Wood (wood-filled PLA). All go on 1.75 mm Universal spools.",
        why: "PETG is more heat-resistant than PLA but can leave fine hairs called stringing. P-Wood looks like wood but wears nozzles faster. Learn with PLA first.",
        safety:
          "Websites sometimes claim the PlaySmart prints ABS or TPU. The official manual table (p. 21) does NOT list them, so we do not recommend them.",
        diagram: "pla-petg",
        source: "Polaroid PlaySmart User Guide, p. 21",
      },
      {
        id: "l3-s2-250s",
        appliesTo: ["modelsmart-250s"],
        title: "What the ModelSmart 250S supports",
        explanation:
          "Your 250S User Guide verifies only TWO materials: Polaroid 750 g PLA cartridges and Polaroid 750 g Wood cartridges.",
        safety:
          "Do NOT buy PETG, ABS, TPU or Nylon for this printer. Its glass bed is unheated and its cartridge chip only recognises Polaroid PLA and Wood.",
        diagram: "cartridge-chip",
        source: "Polaroid ModelSmart 250S User Guide, p. 27",
      },
      {
        id: "l3-s3",
        appliesTo: "all",
        title: "Always check 1.75 mm thickness",
        explanation:
          "Look at the spool label before buying. It must say 1.75 mm diameter. Some older printers use thicker 2.85 mm (3 mm) filament — that will NOT fit your Polaroid.",
        diagram: "diameter-175",
        source: "Polaroid PlaySmart User Guide p. 21; ModelSmart 250S User Guide p. 27",
      },
      {
        id: "l3-s4-play",
        appliesTo: ["playsmart"],
        title: "Spool sizes and colours",
        explanation:
          "Your PlaySmart takes open spools on its separate scale: Polaroid sold 1 kg PLA, 1 kg PETG and 500 g P-Wood. Colour only changes how it looks, not how it prints.",
        why: "The Precise scale weighs your spool so you can check you have enough grams of plastic before starting a long print.",
        tip: "The manual warns that damage caused by non-Polaroid filament could affect the old guarantee. These printers are now well past their 12-month guarantee.",
        diagram: "scale-right",
        source: "Polaroid PlaySmart User Guide, pp. 6, 22",
      },
      {
        id: "l3-s4-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Why cartridges have a chip",
        explanation:
          "Polaroid's round 750 g cartridges contain a small electronic chip. It tells the printer which material is loaded and roughly how many grams remain.",
        why: "If Polaroid Prep says a print needs 40 g, the cartridge chip checks you have at least 40 g before you start.",
        tip: "Official cartridges are discontinued and can be hard to find. Keep any empty genuine cartridge casing — do not throw it away.",
        diagram: "cartridge-chip",
        source: "Polaroid ModelSmart 250S User Guide, pp. 11, 22",
      },
      {
        id: "l3-s5",
        appliesTo: "all",
        title: "Keep filament dry",
        explanation:
          "When you are not printing, put part-used spools or cartridges back in a sealed bag or box in a cool, dry cupboard.",
        why: "Plastic slowly absorbs moisture from the air. Damp filament can pop and hiss at the nozzle and make rough, weak prints.",
        diagram: "sd-check",
        source: "Polaroid PlaySmart User Guide, p. 8 (part-used cartridge storage)",
      },
    ],
  },
  {
    id: 4,
    slug: "loading-plastic",
    title: "Loading plastic",
    shortGoal: "Load and unload filament using your exact Polaroid touchscreen menu.",
    minutes: 7,
    requiresVerifiedPrinter: true,
    accent: "teal",
    steps: [
      {
        id: "l4-s1-play",
        appliesTo: ["playsmart"],
        title: "Cut the tip at an angle",
        explanation:
          "Sit your spool on the scale at the right. Find the loose end of filament and snip the tip to a sharp slant with side cutters or scissors.",
        why: "A pointed tip slides into the feeder and nozzle easily instead of catching on the edge.",
        safety: "Hold onto the loose end at all times so the spool does not unwind and tangle.",
        diagram: "cut-angle",
        source: "Polaroid PlaySmart User Guide, p. 8 (34-page v2 guide: cut at an angle)",
      },
      {
        id: "l4-s2-play",
        appliesTo: ["playsmart"],
        title: "Squeeze the levers and feed 2 cm",
        explanation:
          "Keep the filament straight. Gently squeeze the two levers on the side of the extruder feeder together, and push the filament up from underneath until about 2 cm shows inside the clear PTFE tube.",
        diagram: "load-levers",
        source: "Polaroid PlaySmart User Guide, p. 8",
        externalLink: {
          label: "See original manual page 8",
          href: "https://www.manualslib.com/manual/1592708/Polaroid-Playsmart.html?page=8",
        },
      },
      {
        id: "l4-s3-play",
        appliesTo: ["playsmart"],
        title: "Tap Filament, then Load",
        explanation:
          "On the front screen tap Filament, then Load. Wait while the nozzle heats up. The printer will then pull the filament through by itself.",
        why: "Cold plastic cannot be pushed through the nozzle. Heating first protects the motor and gears.",
        tip: "A brief knocking sound during loading can just be the faster loading motor (manual p. 26). You can tap X to cancel while heating.",
        diagram: "lcd-load",
        source: "Polaroid PlaySmart User Guide, pp. 8, 26 & official Polaroid 3D load video",
        videoId: "playsmart-load",
      },
      {
        id: "l4-s4-play",
        appliesTo: ["playsmart"],
        title: "Watch for plastic at the nozzle",
        explanation:
          "Wait until a thin strand curls out of the nozzle. If nothing comes out, tap 10 mm more. If changing colours, keep tapping 10 mm more until only the new colour flows.",
        why: "Polaroid test-printed each PlaySmart at the factory, so a little different-coloured plastic on your very first load is normal.",
        tip: "Once clean plastic flows steadily, tap Confirm. If it never flows, tap Confirm then Unload, snip the tip again and retry.",
        diagram: "lcd-load",
        source: "Polaroid PlaySmart User Guide, pp. 8, 25",
      },
      {
        id: "l4-s5-play",
        appliesTo: ["playsmart"],
        title: "How to unload later",
        explanation:
          "From the home screen tap Filament, then Unload. When it finishes and shows Finish, squeeze the extruder levers and gently pull the filament out from the bottom.",
        safety: "Only pull gently after the unload cycle finishes. Put the spool away in a dry bag.",
        diagram: "lcd-unload",
        source: "Polaroid PlaySmart User Guide, p. 8 & official Polaroid 3D unload video",
        videoId: "playsmart-unload",
      },
      {
        id: "l4-s1-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Start on the top touchscreen",
        explanation:
          "From the Main Menu tap Change Filament. Press Continue to confirm the cartridge, wait for the nozzle to warm up, and answer No when asked if filament is currently loaded (for your first load).",
        why: "The nozzle warms up first because a small amount of plastic must melt and squeeze out to load correctly.",
        diagram: "change-filament-250s",
        source: "Polaroid ModelSmart 250S User Guide, pp. 10–11",
      },
      {
        id: "l4-s2-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Click the cartridge onto the left holder",
        explanation:
          "Unwrap the cartridge and pull the red plug out of its side. Slide the cartridge onto the left-side holder and push gently until you hear it click.",
        diagram: "cartridge-insert",
        source: "Polaroid ModelSmart 250S User Guide, p. 11",
      },
      {
        id: "l4-s3-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Trim 5 cm and thread the tube",
        explanation:
          "Pull out 5 to 15 cm of filament. Cut off the first 5 cm and throw that piece away. Thread the clean end through the filament tube and push it into the side fitting until it stops.",
        why: "The exposed end may have picked up dust. Cutting 5 cm off keeps dirt out of your nozzle.",
        diagram: "cartridge-insert",
        source: "Polaroid ModelSmart 250S User Guide, pp. 11–12",
      },
      {
        id: "l4-s4-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Keep gentle pressure and tap Continue",
        explanation:
          "Hold gentle forward pressure on the filament and tap Continue on the screen. You should feel it being pulled in and see plastic curl out of the nozzle.",
        tip: "If nothing comes out, push gently to be sure it reached the end and tap Repeat Process. When plastic flows and Continue lights up, tap Continue to finish.",
        diagram: "change-filament-250s",
        source: "Polaroid ModelSmart 250S User Guide, p. 12",
      },
      {
        id: "l4-s5-250s",
        appliesTo: ["modelsmart-250s"],
        title: "How to change or remove a cartridge later",
        explanation:
          "To change a cartridge later, tap Change Filament on the Main Menu and answer Yes when asked if filament is currently loaded. Follow the on-screen prompts to retract before sliding the cartridge off.",
        tip: "If the filament level looks wrong, remove the cartridge, wait 5 seconds, click it back in, and tap OK on 'new cartridge' (Polaroid support FAQ).",
        diagram: "change-filament-250s",
        source: "Polaroid ModelSmart 250S User Guide p. 11 & Polaroid 250S support FAQ",
      },
    ],
  },
  {
    id: 5,
    slug: "preparing-the-print-bed",
    title: "Preparing the print bed",
    shortGoal: "Get a clean, flat surface so the first layer sticks properly.",
    minutes: 8,
    requiresVerifiedPrinter: true,
    accent: "amber",
    steps: [
      {
        id: "l5-s1",
        appliesTo: "all",
        title: "Why the first layer matters",
        explanation:
          "Every layer sits on the one below it. If the first layer slides around or has gaps on one side, the whole object can fail.",
        diagram: "first-layer",
        source: "Polaroid ModelSmart 250S User Guide p. 13; PlaySmart User Guide p. 11",
      },
      {
        id: "l5-s2-play",
        appliesTo: ["playsmart"],
        title: "Let the glass bed cool, then clean it",
        explanation:
          "Check the screen to make sure the bed is completely cool. Remove any old plastic, then wipe the glass with a clean cloth and warm water or glass cleaner. Dry it fully.",
        safety:
          "Never put cold water on a hot glass bed — sudden temperature change can crack glass. If you lift the bed out, switch off and unplug its cable first.",
        tip: "Try not to touch the clean glass with bare fingers. Grease from skin stops plastic sticking.",
        diagram: "clean-glass",
        source: "Polaroid PlaySmart User Guide, p. 21",
      },
      {
        id: "l5-s2-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Clean old glue off the glass",
        explanation:
          "Lift the glass bed out by its front edge. Peel off any used Z-Axis sheet, wash the glass with warm water or glass cleaner on a clean cloth, and dry it completely.",
        diagram: "clean-glass",
        source: "Polaroid ModelSmart 250S User Guide, p. 28",
      },
      {
        id: "l5-s3-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Stick down a fresh Z-Axis sheet",
        explanation:
          "Peel the backing marked 'this side down' off a Z-Axis sheet. Smooth the sticky side onto the clean glass slowly from one edge to the other to avoid air bubbles.",
        why: "The 250S bed is not heated. This clear double-sided sheet holds PLA and Wood firmly in place while printing.",
        diagram: "zaxis-sheet",
        source: "Polaroid ModelSmart 250S User Guide, p. 13",
      },
      {
        id: "l5-s4-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Peel the top film and print within 15 minutes",
        explanation:
          "Peel off the top protective film so the top sticky layer is exposed. Slide the glass back under the rear ridge and onto the front magnets. Start your print within 15 minutes.",
        why: "Dust lands on exposed adhesive quickly, and dust weakens its grip.",
        diagram: "zaxis-sheet",
        source: "Polaroid ModelSmart 250S User Guide, p. 13",
      },
      {
        id: "l5-s5-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Good news: levelling is automatic",
        explanation:
          "You do NOT need to turn any screws to level the 250S. It runs auto calibration and auto bed levelling by itself before every print.",
        tip: "Just make sure the glass is seated flat on the magnets and nothing is underneath it.",
        diagram: "auto-level",
        source: "Polaroid ModelSmart 250S User Guide, p. 27 & product specification",
      },
      {
        id: "l5-s3-play",
        appliesTo: ["playsmart"],
        title: "Level the four corners with paper",
        explanation:
          "On the screen go to Settings > Bed Levelling and tap Next. When asked, loosen the 4 lower Screw Nuts under the bed corners to leave a 2–3 mm gap.",
        why: "Loosening the lower locking nuts lets the larger Levelling Nuts raise or lower each corner.",
        diagram: "level-nuts",
        source: "Polaroid PlaySmart User Guide, pp. 11–12",
      },
      {
        id: "l5-s4-play",
        appliesTo: ["playsmart"],
        title: "Adjust each corner to one sheet of paper",
        explanation:
          "Slide a sheet of ordinary 80 gsm printer paper between the nozzle and bed at each corner the screen names. Turn the Levelling Nut anti-clockwise to widen the gap, or clockwise to narrow it, until the paper just drags slightly.",
        why: "Too close scrapes and blocks plastic. Too far lets plastic drop in round strings that do not stick. One sheet of paper is the sweet spot.",
        tip: "When all 4 corners feel the same, hold each Levelling Nut still and hand-tighten the lower Screw Nut upwards (anti-clockwise) to lock it.",
        diagram: "level-nuts",
        source: "Polaroid PlaySmart User Guide, pp. 11–12 & official Polaroid 3D levelling video",
        videoId: "playsmart-level",
      },
      {
        id: "l5-s5-play",
        appliesTo: ["playsmart"],
        title: "Set the nozzle height with Print Bed Calibration",
        explanation:
          "Wait until the nozzle is below 50°C. Go to Settings > Print Bed Calibration. Wipe any old plastic off the nozzle, place 80 gsm paper underneath, and use the on-screen arrows until you feel slight resistance on the paper. Tap Completed.",
        why: "Levelling makes all four corners match. Calibration sets the overall gap across the whole bed.",
        safety: "Never calibrate while the nozzle is hot. Wait for the screen to show under 50°C.",
        diagram: "calibrate-paper",
        source: "Polaroid PlaySmart User Guide, pp. 12–13 & official Polaroid 3D calibration video",
        videoId: "playsmart-calibrate",
      },
    ],
  },
  {
    id: 6,
    slug: "installing-software",
    title: "Installing software",
    shortGoal: "Get safe, genuine free programmes on your Windows 11 PC.",
    minutes: 8,
    requiresVerifiedPrinter: true,
    accent: "sky",
    steps: [
      {
        id: "l6-s1",
        appliesTo: "all",
        title: "Only download from the official publisher",
        explanation:
          "Free programmes should come straight from the company that makes them — never from 'download now' adverts or mirror sites that bundle extra junk.",
        tip: "Open our Software Download Centre in another tab. Every link there was checked on 4 December 2026.",
        diagram: "official-download",
        source: "My 3D Prints Download Centre verification log (2026-12-04)",
        actionLabel: "Open Download Centre",
        externalLink: { label: "Open Download Centre", href: "/downloads" },
      },
      {
        id: "l6-s2-play",
        appliesTo: ["playsmart"],
        title: "Polaroid SmartPrep is no longer downloadable",
        explanation:
          "Polaroid's 3D website closed after its operator was restructured in April 2024. polaroid3d.com now redirects to Denner UK, with no SmartPrep download.",
        why: "We will not send you to unofficial copies. Check your original SD card first: if it has a genuine ready-made sample print file, you can print it without installing any slicer.",
        tip: "If you must slice your own model, Polaroid documented UltiMaker Cura — but read the next two screens before installing or printing anything from Cura.",
        diagram: "sd-sample-file",
        source: "Denner Group DEBP closure letter (18 April 2024); polaroid3d.com checked 2026-12-04",
        externalLink: { label: "Check my SD card on First Print", href: "/first-print" },
      },
      {
        id: "l6-s3-play",
        appliesTo: ["playsmart"],
        title: "Cura 5.14.0 today vs Polaroid's Cura 4.5.0 guide",
        explanation:
          "UltiMaker Cura 5.14.0 is available free from UltiMaker today. But Polaroid's 'Cura Installation Guide V1.1' was written for Cura 4.5.0 plus extra Polaroid printer and material profile files.",
        why: "Software being available to download is NOT the same as being verified for your printer. Cura 5.14.0 menus differ from the 4.5.0 guide, and Polaroid's extra profile files are no longer hosted on an official download page.",
        safety: "Cura 5.14.0 is NOT a verified drop-in SmartPrep replacement. If you install it, check Properties > Digital Signatures for UltiMaker and click Skip on the account screen.",
        diagram: "cura-version-gap",
        source: "Ultimaker/Cura release 5.14.0 (2026-11-05); Polaroid Cura Installation Guide — Windows (V1.1, for Cura 4.5.0)",
        externalLink: {
          label: "See Cura compatibility in Download Centre",
          href: "/downloads#ultimaker-cura",
        },
      },
      {
        id: "l6-s4-play",
        appliesTo: ["playsmart"],
        title: "Verified bed size — UNVERIFIED G-code and temperatures",
        explanation:
          "Polaroid's V1.1 guide verifies only the machine size: 120 × 120 × 120 mm, Heated Bed ticked, 0.4 mm nozzle and 1.75 mm filament (in Cura: Add a non-networked printer > Custom > Custom FFF Printer).",
        why: "Those dimensions stop Cura placing models outside your bed. They do NOT prove that Cura's generic Custom FFF start/end G-code (homing and priming moves) or temperatures are safe for the PlaySmart.",
        safety:
          "Do NOT print a Cura-sliced file until PlaySmart start/end G-code and material temperatures are verified from original Polaroid profiles/media or Denner UK. Never copy temperatures or start G-code from forum guesses.",
        diagram: "cura-custom",
        source: "Polaroid 'Cura Installation Guide — Windows (V1.1)'; PlaySmart User Guide p. 21",
        externalLink: { label: "Open First Print verification gates", href: "/first-print" },
      },
      {
        id: "l6-s2-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Polaroid Prep is no longer downloadable online",
        explanation:
          "The ModelSmart download site (howpolaroidareyou.com) now shows 'Account Suspended', and polaroid3d.com redirects to Denner UK.",
        safety:
          "Do NOT use Cura or PrusaSlicer for the 250S — there is NO VERIFIED PROFILE and they cannot make Polaroid Prep's print files.",
        diagram: "official-download",
        source: "howpolaroidareyou.com & polaroid3d.com checked 2026-12-04",
      },
      {
        id: "l6-s3-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Check your original 512 MB SD card",
        explanation:
          "Put the SD card that came with your 250S into your computer's card reader. Look for a Polaroid Prep installer or any ready-to-print test models already saved on it.",
        why: "If a test print file is already on the card, you can put the card back in the printer and make your very first print straight from the LCD without installing anything.",
        tip: "If you need Polaroid Prep itself, contact Denner UK (link in Download Centre) with your PL-250 serial number and ask for the official Windows installer and Helpful Printer Driver.",
        diagram: "sd-check",
        source: "Polaroid ModelSmart 250S User Guide, pp. 7–9, 25",
        externalLink: { label: "Open Download Centre", href: "/downloads#polaroid-prep" },
      },
      {
        id: "l6-s5",
        appliesTo: "all",
        title: "Open Tinkercad — nothing to install",
        explanation:
          "Tinkercad is where you will design your own objects. It runs inside Microsoft Edge or Chrome at tinkercad.com. There is no official Windows EXE.",
        tip: "Tinkercad needs a free Autodesk account to save your designs online. My 3D Prints itself never needs an account.",
        diagram: "tinkercad-workplane",
        source: "Autodesk Tinkercad Help Center — Technical Requirements",
        externalLink: { label: "Open tinkercad.com", href: "https://www.tinkercad.com/" },
      },
      {
        id: "l6-s6",
        appliesTo: "all",
        title: "Check your Windows processor before downloading",
        explanation:
          "On Windows 11, open Settings > System > About and look at 'System type'. Most PCs say x64-based processor. Only pick ARM64 downloads if yours says ARM-based processor.",
        why: "An x64 installer will not run on an ARM-only programme list without emulation, and an ARM64 installer will not run on an Intel or AMD PC.",
        diagram: "official-download",
        source: "Microsoft Windows 11 Settings > System > About",
      },
    ],
  },
  {
    id: 7,
    slug: "finding-3d-designs",
    title: "Finding 3D designs",
    shortGoal: "Understand STL files, download a model safely and import it here.",
    minutes: 5,
    requiresVerifiedPrinter: false,
    accent: "teal",
    steps: [
      {
        id: "l7-s1",
        appliesTo: "all",
        title: "What is an STL file?",
        explanation:
          "An STL file describes the outside skin of a 3D shape using thousands of tiny triangles. It has no colour and no printer settings — just the shape.",
        why: "Both Polaroid programmes import .stl files. It is the safest, simplest format to start with.",
        diagram: "stl-triangles",
        source: "Polaroid PlaySmart User Guide p. 14; ModelSmart 250S User Guide p. 24",
      },
      {
        id: "l7-s2",
        appliesTo: "all",
        title: "STL, OBJ and 3MF — what's the difference?",
        explanation:
          "STL is just triangles. OBJ can also store colours and textures. 3MF is a newer zipped format that can bundle colour, units and slicer settings.",
        tip: "My 3D Prints can preview all three (.stl, .obj, .3mf). For your Polaroid slicer, export or convert to .stl unless your software says otherwise.",
        diagram: "stl-triangles",
        source: "3MF Consortium specification; Polaroid User Guides (.stl import)",
      },
      {
        id: "l7-s3",
        appliesTo: "all",
        title: "Try a practice file with zero sign-up",
        explanation:
          "The easiest first step is our First Project page. You can download a real, ready-made practice STL (decorative pot and lid, phone stand or cable organiser) right now — no account and no adverts.",
        diagram: "model-website",
        source: "My 3D Prints built-in practice STL generator",
        externalLink: { label: "Get a practice STL", href: "/first-project" },
      },
      {
        id: "l7-s4",
        appliesTo: "all",
        title: "Free model websites",
        explanation:
          "Thingiverse (thingiverse.com) lets you download free STL files without an account. Printables (printables.com) has well-documented models and asks for a free account to download.",
        safety:
          "On free model sites, big bright 'DOWNLOAD' banners are often adverts. Scroll to the model's own 'Thing Files' or 'Download all files' button.",
        tip: "Search for 'easy phone stand no supports' or 'calibration cube 20mm'. Read the photos of other people's printed results ('Makes') before downloading.",
        diagram: "model-website",
        source: "Thingiverse & Printables public download pages (checked 2026-12-04)",
        externalLink: { label: "Browse Thingiverse", href: "https://www.thingiverse.com/" },
      },
      {
        id: "l7-s5",
        appliesTo: "all",
        title: "Unzip the folder",
        explanation:
          "Most downloads arrive as a .zip folder in your Windows Downloads folder. Right-click the .zip file and choose Extract All, then look inside for the file ending in .stl.",
        why: "Slicers usually cannot read a .zip file directly. Extracting gives you the real .stl file inside.",
        tip: "Never use someone else's pre-sliced .gcode from the internet — it was made for a different printer and could crash your nozzle into the bed.",
        diagram: "download-zip",
        source: "Windows 11 File Explorer — Extract All",
      },
      {
        id: "l7-s6",
        appliesTo: "all",
        title: "Save it into My Project Library",
        explanation:
          "Open My Projects, tap New Project, and choose your .stl file. You can spin it in 3D, check its size in millimetres, and keep notes beside it.",
        diagram: "import-library",
        source: "My 3D Prints local IndexedDB library",
        externalLink: { label: "Open My Projects", href: "/projects" },
      },
    ],
  },
  {
    id: 8,
    slug: "creating-my-own-designs",
    title: "Creating my own designs",
    shortGoal: "Make your first 3D shape in Tinkercad using solids, holes and grouping.",
    minutes: 8,
    requiresVerifiedPrinter: false,
    accent: "sky",
    steps: [
      {
        id: "l8-s1",
        appliesTo: "all",
        title: "Meet the Tinkercad workplane",
        explanation:
          "Open tinkercad.com, choose 3D Design and click Create. The blue grid in the middle is the Workplane — think of it as a picture of your printer's glass bed. One grid square is 1 mm.",
        diagram: "tinkercad-workplane",
        source: "Autodesk Tinkercad 3D Design editor",
        externalLink: { label: "Open Tinkercad", href: "https://www.tinkercad.com/join" },
      },
      {
        id: "l8-s2",
        appliesTo: "all",
        title: "Drag out your first shape",
        explanation:
          "On the right-hand panel under Basic Shapes, click the red Box and drag it onto the grid. Click a white corner dot and drag to resize it. Click the black arrow on top and drag UP to lift it, or type 0 to sit it flat on the grid.",
        why: "Anything floating above the grid prints in mid-air unless it has supports. Flat on the grid is always easiest.",
        tip: "Right-drag empty space to spin your view. Scroll the mouse wheel to zoom.",
        diagram: "tinkercad-workplane",
        source: "Autodesk Tinkercad basic controls",
      },
      {
        id: "l8-s3",
        appliesTo: "all",
        title: "Solids add, Holes cut away",
        explanation:
          "Drag a Cylinder onto your box. In the small Shape inspector at the top right, switch it from Solid to Hole. A striped 'hole' shape cuts an empty space wherever it overlaps a solid.",
        why: "Every printable object in Tinkercad is made by adding solid shapes together and cutting bits away with holes.",
        diagram: "solid-hole",
        source: "Autodesk Tinkercad Shape inspector (Solid / Hole)",
      },
      {
        id: "l8-s4",
        appliesTo: "all",
        title: "Align and Group",
        explanation:
          "Drag a selection box around both shapes (or press Ctrl+A). Press L or click Align to centre them using the middle black dots. Then press Ctrl+G or click Group to join them into one solid piece.",
        why: "Grouping is what actually cuts the hole into the solid. If you export without grouping, the hole will not be cut.",
        diagram: "align-group",
        source: "Autodesk Tinkercad Align (L) and Group (Ctrl+G)",
      },
      {
        id: "l8-s5",
        appliesTo: "all",
        title: "Export as an STL",
        explanation:
          "Click the Grouped object so only it is selected (or click empty space to export everything). Click Export at the top right, then click .STL under 'For 3D Print'.",
        tip: "Save it into Documents\\My 3D Prints\\01 Original Designs, then import it into My Projects here to admire your first design in 3D!",
        diagram: "export-stl",
        source: "Autodesk Tinkercad Export menu",
        externalLink: { label: "Try My First Herb Grinder (decorative) project", href: "/first-project" },
      },
    ],
  },
  {
    id: 9,
    slug: "preparing-a-print",
    title: "Preparing a print",
    shortGoal: "Turn your STL into printer instructions — and understand every setting.",
    minutes: 9,
    requiresVerifiedPrinter: true,
    accent: "amber",
    steps: [
      {
        id: "l9-s1",
        appliesTo: "all",
        title: "Slicing turns a shape into layers",
        explanation:
          "Your printer cannot read an STL shape. Slicing software cuts the shape into horizontal layers and writes step-by-step movement and heat instructions for your exact printer.",
        why: "Different printers have different bed sizes, nozzles and start routines. Slicing for the wrong printer can make the nozzle crash into the bed or fail to stick.",
        diagram: "slicer-pipeline",
        source: "Polaroid User Guides — How to Print",
      },
      {
        id: "l9-s2-play",
        appliesTo: ["playsmart"],
        title: "Add your STL and place it flat on the bed",
        explanation:
          "Open Polaroid SmartPrep (from your original media) — or Cura ONLY if you have already passed the First Print G-code and temperature checks. Open your .stl file and drop/place it so the bottom sits flat on the bed.",
        why: "Even a 1 mm gap under your model means the printer tries to print the first layer in thin air. And an unverified Cura profile can send wrong homing moves to the PlaySmart.",
        safety: "Haven't checked Cura's start/end G-code yet? Stop and use an original SD-card sample file first — see First Print.",
        diagram: "place-on-bed",
        source: "Polaroid PlaySmart User Guide, pp. 13–14; My 3D Prints Cura compatibility review",
        externalLink: { label: "Check First Print gates", href: "/first-print" },
      },
      {
        id: "l9-s2-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Add your STL in Polaroid Prep",
        explanation:
          "Open Polaroid Prep (from your original SD card or installer). Click Add model at the top and choose your .stl file. Click Place on desktop if the model is floating above the bed.",
        why: "Every print starts on the glass surface. Placing the model flat on the bed lets Polaroid Prep calculate supports and auto-levelling correctly.",
        safety:
          "If you do not have Polaroid Prep yet, you cannot slice new models for the 250S — there is NO VERIFIED alternative slicer. Use any test file already on your SD card first.",
        diagram: "place-on-bed",
        source: "Polaroid ModelSmart 250S User Guide, pp. 15–17",
      },
      {
        id: "l9-s3",
        appliesTo: "all",
        title: "Choose the right material and printer profile",
        explanation:
          "Before saving, make sure the software has YOUR printer selected and the material set to PLA to match the spool you actually loaded.",
        why: "Different plastics melt at different temperatures. Picking PETG while PLA is loaded (or vice versa) can cause blockages or a warped print.",
        diagram: "spool-label-temp",
        source: "Polaroid PlaySmart User Guide p. 25; ModelSmart 250S User Guide p. 15",
      },
      {
        id: "l9-s4-play",
        appliesTo: ["playsmart"],
        title: "Temperatures: NO VERIFIED NUMBERS in Cura 5.14.0",
        explanation:
          "SmartPrep sets official Polaroid PLA temperatures automatically. In Cura 5.14.0 without Polaroid's missing material profiles, PlaySmart nozzle and bed temperatures are NO VERIFIED INFORMATION — we will not invent them.",
        why: "Too cold and plastic will not flow (clicking feeder, gaps). Too hot and it strings, clogs, and — as HSE RR1146 measured — emits more ultrafine particles as nozzle temperature rises.",
        safety: "Never copy temperatures from forums. Request the official Polaroid PLA/PETG/P-Wood profiles from Denner UK or your original media; once verified, HSE advises the lowest temperature in the filament maker's recommended range.",
        tip: "On the PlaySmart LCD during a print, wait until the first few layers finish before changing temperatures manually — early changes get overwritten by the file (manual p. 27).",
        diagram: "spool-label-temp",
        source: "Polaroid PlaySmart User Guide, pp. 25, 27; HSE RR1146 (2019)",
        extraSources: [EMISSIONS_SOURCES.hseRR1146],
      },
      {
        id: "l9-s4-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Temperatures are set by the smart cartridge",
        explanation:
          "Your 250S reads the chip on the PLA or Wood cartridge and Polaroid Prep uses matching material settings. The glass bed is unheated, so there is no bed temperature to set.",
        why: "That is why you must use genuine chipped Polaroid PLA or Wood cartridges and Z-Axis sheets.",
        diagram: "cartridge-chip",
        source: "Polaroid ModelSmart 250S User Guide, pp. 11, 22, 27",
      },
      {
        id: "l9-s5-play",
        appliesTo: ["playsmart"],
        title: "Layer height: 0.2 mm (Normal) is your friend",
        explanation:
          "Layer height is how thick each slice is. Your PlaySmart can do 0.05 mm to 0.30 mm. Leave it at Normal / 0.20 mm (200 microns) for your first prints.",
        why: "Smaller layers (0.10 mm High) look smoother but take roughly twice as long. Bigger layers (0.30 mm Draft) are faster but show more ridges. 0.20 mm is the balanced default.",
        diagram: "layer-height",
        source: "Polaroid PlaySmart User Guide, pp. 15, 21",
      },
      {
        id: "l9-s5-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Layer height: leave 0.20 mm default",
        explanation:
          "Your 250S supports 0.05 mm to 0.35 mm layers and defaults to 0.20 mm (200 microns). Leave the default for PLA. Wood locks layer height and speed automatically.",
        why: "0.20 mm balances speed and detail. Thinner layers take much longer without making the part stronger.",
        diagram: "layer-height",
        source: "Polaroid ModelSmart 250S User Guide, p. 27 & Polaroid 250S support FAQ",
      },
      {
        id: "l9-s6",
        appliesTo: "all",
        title: "Infill: hollow inside, with a grid",
        explanation:
          "Objects are not printed solid plastic. They get solid outer walls (shell) and top/bottom skins, with a criss-cross grid inside called infill. The default 15% fill density is plenty for most objects.",
        why: "15% infill saves lots of plastic and time while keeping ordinary objects strong. Raise it only if a part will carry heavy weight — and expect a longer print.",
        diagram: "infill",
        source: "Polaroid PlaySmart User Guide, p. 15 (default shell, 15% fill, 6 top/bottom layers)",
      },
      {
        id: "l9-s7",
        appliesTo: "all",
        title: "Supports: scaffolding for overhangs",
        explanation:
          "Plastic cannot be printed onto empty air. Any part sticking out more than about 30–45° from vertical needs temporary scaffolding called supports. Tick Enable Supports only when your shape overhangs.",
        why: "Supports hold up arms, arches and overhangs while printing, then snap off afterwards. Turning them on when not needed wastes plastic and leaves rough marks.",
        diagram: "supports",
        source: "Polaroid PlaySmart User Guide p. 16 (>30° default); ModelSmart 250S Auto Support; Polaroid 3D supports video (PlaySmart)",
        videoId: "playsmart-supports",
      },
      {
        id: "l9-s8",
        appliesTo: "all",
        title: "Brim: a single-layer rim for grip",
        explanation:
          "A brim is a flat extra rim a few millimetres wide around the bottom of your object. It is ON by default in Polaroid software and helps wide or tall prints stay stuck instead of curling.",
        why: "Warm plastic shrinks slightly as it cools. A brim spreads the grip on the bed so corners do not lift (warp). You peel it off at the end.",
        tip: "PlaySmart: a brim needs 5 mm around every side inside the 120 × 120 mm limit (so max object width with brim is 110 mm).",
        diagram: "brim",
        source: "Polaroid PlaySmart User Guide, p. 25 & official Polaroid 3D brim video (PlaySmart)",
        videoId: "playsmart-brim",
      },
      {
        id: "l9-s9-play",
        appliesTo: ["playsmart"],
        title: "Save your G-code file (only once verified)",
        explanation:
          "In SmartPrep click Print, check PLA and Normal quality, then save to your SD card or USB stick. In Cura you can click Slice to preview time and grams — only click Save to Disk for printing once start/end G-code and temperatures are verified.",
        why: "The PlaySmart cannot read an STL; it follows the saved G-code line by line. Unverified start G-code from a generic printer could move the head or bed incorrectly.",
        safety: "Do NOT put an unverified Cura Custom FFF file on your printer. Complete the First Print verification gates first.",
        tip: "Write down the estimated grams and hours in your project notes here so you can check your spool has enough filament.",
        diagram: "save-gcode",
        source: "Polaroid PlaySmart User Guide, pp. 9, 13; My 3D Prints Cura compatibility review",
      },
      {
        id: "l9-s9-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Save with a short 8-character name",
        explanation:
          "Click Print at the top of Polaroid Prep and choose Save to SD card. Give the file a short name of 8 characters or fewer, like POT01.",
        why: "The 250S LCD screen only shows the first 8 characters of a file name. Short names stop you picking the wrong file.",
        diagram: "save-gcode",
        source: "Polaroid ModelSmart 250S User Guide, pp. 16, 25",
      },
    ],
  },
  {
    id: 10,
    slug: "printing",
    title: "Printing",
    shortGoal: "Start your first print, watch the critical first layer and finish safely.",
    minutes: 6,
    requiresVerifiedPrinter: true,
    accent: "teal",
    steps: [
      {
        id: "l10-s1",
        appliesTo: "all",
        title: "Do a 20-second pre-flight check",
        explanation:
          "Before starting: filament loaded and flowing, glass bed clean and seated flat, nothing loose inside, room ventilated with fresh air (no cold draught on the bed), and your chair away from the printer.",
        diagram: "safe-table",
        source: "Polaroid User Guides — Cleaning & Maintenance; NIOSH 2024-103",
      },
      {
        id: "l10-s2-play",
        appliesTo: ["playsmart"],
        title: "Insert your SD card or USB stick",
        explanation:
          "Safely eject the card or USB stick from Windows first. Push it into the matching slot on the FRONT of the PlaySmart. For an SD card, the metal contacts face upwards.",
        diagram: "sd-insert-front",
        source: "Polaroid PlaySmart User Guide, pp. 9, 28",
      },
      {
        id: "l10-s3-play",
        appliesTo: ["playsmart"],
        title: "Tap New Print and Confirm",
        explanation:
          "On the LCD tap New Print at the top left. Tap SD card or USB, tap your file name, then tap Confirm.",
        why: "The bed will rise up and the print head will move to the front-left home corner. Then the nozzle and bed heat up — this can take a few minutes.",
        diagram: "lcd-welcome",
        source: "Polaroid PlaySmart User Guide, p. 9 & official Polaroid 3D print video",
        videoId: "playsmart-print",
      },
      {
        id: "l10-s2-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Put the SD card in the back",
        explanation:
          "Safely eject the SD card in Windows, then push it into the slot on the BACK of the 250S. It must stay inserted during the whole print, even if you started over USB.",
        diagram: "sd-insert-back",
        source: "Polaroid ModelSmart 250S User Guide, pp. 7, 25",
      },
      {
        id: "l10-s3-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Tap Print on the Main Menu",
        explanation:
          "On the top touchscreen tap Print. Use Prev and Next to find your short file name, then tap Print. The printer will run its automatic calibration before starting.",
        diagram: "change-filament-250s",
        source: "Polaroid ModelSmart 250S User Guide, p. 25",
      },
      {
        id: "l10-s4",
        appliesTo: "all",
        title: "Stay and watch the entire first layer",
        explanation:
          "Watch closely until the whole bottom outline is down. Good lines look slightly flattened and stick smoothly to the bed side by side, with no gaps and no loose strands.",
        why: "Around 8 out of 10 beginner print failures start in the first layer. Catching it now saves hours and plastic.",
        tip: "Lines look like round loose spaghetti? Nozzle is too far / bed dirty. No plastic and a scratching sound? Nozzle is too close. Go to Lesson 12.",
        diagram: "first-layer",
        source: "Polaroid PlaySmart User Guide, pp. 12, 27",
      },
      {
        id: "l10-s5",
        appliesTo: "all",
        title: "Step back and check from a distance",
        explanation:
          "Once the first layer is stuck down, step away from the printer instead of sitting beside it. Pop back regularly to check progress on the screen or through the window.",
        why: "HSE RR1146 and NIOSH 2024-103 recommend ventilation and limiting time spent close to a running printer because even PLA releases invisible ultrafine particles and VOCs.",
        safety:
          "Keep fresh air moving, keep hands, hair, children and pets away from moving parts, and never turn the power off mid-print or leave the printer completely unattended (for example overnight or out of the house).",
        diagram: "airflow-distance",
        source: "Polaroid User Guides — Safety Instructions (p. 4); HSE RR1146 (2019); NIOSH 2024-103",
        extraSources: [EMISSIONS_SOURCES.hseRR1146, EMISSIONS_SOURCES.nioshSummary],
      },
      {
        id: "l10-s6",
        appliesTo: "all",
        title: "If it goes wrong: Pause or Cancel",
        explanation:
          "If plastic piles up on the nozzle or the object breaks loose into 'spaghetti', tap Pause or Cancel on the LCD. Wait for the head and bed to stop moving completely.",
        why: "When you press Pause, the printer finishes the last few movement commands in its memory first — this takes a few seconds. That is normal (manual p. 26).",
        safety: "Even after it stops moving, the nozzle and bed stay very hot. Do not reach in yet.",
        diagram: "pause-print",
        source: "Polaroid PlaySmart User Guide, p. 26; ModelSmart 250S User Guide p. 25",
      },
      {
        id: "l10-s7",
        appliesTo: "all",
        title: "Let it return Home before switching off",
        explanation:
          "When the screen says Complete (tap Finish on the 250S), wait until the print head and bed have moved back to their Home position. Only then switch off at the back.",
        diagram: "monitor-print",
        source: "Polaroid PlaySmart User Guide p. 4; ModelSmart 250S User Guide p. 27 (Shutdown)",
      },
    ],
  },
  {
    id: 11,
    slug: "removing-the-finished-object",
    title: "Removing the finished object",
    shortGoal: "Cool, lift off your first object cleanly and tidy up the printer.",
    minutes: 5,
    requiresVerifiedPrinter: true,
    accent: "amber",
    steps: [
      {
        id: "l11-s1-play",
        appliesTo: ["playsmart"],
        title: "Wait until the bed is completely cool",
        explanation:
          "Look at the bed temperature on the LCD and wait until it reaches room temperature. As the plastic and glass cool, your object often loosens by itself.",
        safety:
          "Never pull or chisel at an object while the bed is hot. You can burn yourself, crack the glass, or knock the bed out of level.",
        diagram: "cool-bed",
        source: "Polaroid PlaySmart User Guide, p. 25",
      },
      {
        id: "l11-s2-play",
        appliesTo: ["playsmart"],
        title: "Pick it up and peel the brim",
        explanation:
          "Once cool, gently lift the object with your fingers — it should pop free with light pressure. Peel away the thin brim around the base and snap off any supports by hand.",
        tip: "If it is still stuck after cooling, check the bed is cool again and gently flex/twist the object rather than hitting it with a sharp tool.",
        diagram: "lift-print",
        source: "Polaroid PlaySmart User Guide, p. 25 & official Polaroid 3D removal video",
        videoId: "playsmart-remove-model",
      },
      {
        id: "l11-s1-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Lift out the glass bed first",
        explanation:
          "Once printing is complete and the nozzle has moved away, open the door and lift the removable glass bed off its front magnets and out from under the rear ridge.",
        safety: "The nozzle may still be hot — keep fingers clear of the print head.",
        diagram: "glass-bed-insert",
        source: "Polaroid ModelSmart 250S User Guide, pp. 7, 13",
      },
      {
        id: "l11-s2-250s",
        appliesTo: ["modelsmart-250s"],
        title: "Peel the Z-Axis sheet off the glass",
        explanation:
          "Peel the clear Z-Axis sheet off the glass with the object still stuck to it. Then gently peel your object away from the flexible sheet.",
        why: "Peeling the sheet off first means you never have to pry hard against the glass.",
        tip: "With care, an undamaged sheet can sometimes be reused on an unprinted area, or wash and dry the glass and fit a fresh sheet next time.",
        diagram: "peel-sheet",
        source: "Polaroid ModelSmart 250S User Guide, pp. 13, 28",
      },
      {
        id: "l11-s3",
        appliesTo: "all",
        title: "Tidy away supports and trim strings",
        explanation:
          "Snap support scaffolding off with your fingers or pliers. Rub rough brim edges with fine sandpaper or a nail file, and pull off any thin hairs of plastic.",
        safety:
          "If you use a craft knife, always cut AWAY from your hands and body, with the object resting on a table.",
        diagram: "trouble-support",
        source: "General FDM post-processing safety",
      },
      {
        id: "l11-s4",
        appliesTo: "all",
        title: "Check the nozzle area before the next print",
        explanation:
          "Switch off and let the nozzle cool fully. Look underneath the print head for any dangling blob of plastic and remove it with tweezers only when safe.",
        why: "Leftover plastic on the nozzle can get knocked into your next first layer or block the opening.",
        diagram: "nozzle-care",
        source: "Polaroid PlaySmart User Guide p. 21; ModelSmart 250S User Guide p. 28",
      },
      {
        id: "l11-s5",
        appliesTo: "all",
        title: "Wipe the outside and log your result",
        explanation:
          "With the printer switched off, wipe dust off the outside with a slightly damp cloth — gently around the touchscreen, and never near electrical parts. Then record your success (or failure) in My Projects with a photo.",
        why: "Writing down what settings worked means your second print is even easier than your first.",
        diagram: "wipe-exterior",
        source: "Polaroid User Guides — Cleaning & Maintenance",
        externalLink: { label: "Log this print in My Projects", href: "/projects" },
      },
    ],
  },
  {
    id: 12,
    slug: "troubleshooting",
    title: "Troubleshooting",
    shortGoal: "Fix blocked nozzles, feeding problems, poor first layers and loose prints.",
    minutes: 10,
    requiresVerifiedPrinter: true,
    accent: "rose",
    steps: [
      {
        id: "l12-s1",
        appliesTo: "all",
        title: "Stop first if the print has broken loose",
        explanation:
          "Loose strands everywhere ('spaghetti') or a blob growing on the nozzle means the object lost its grip. Tap Cancel on the LCD and let everything cool before cleaning up.",
        why: "Letting it keep printing wastes filament and can bake a hard lump of plastic around the hot print head.",
        diagram: "trouble-spaghetti",
        source: "Polaroid User Guides — LCD Pause / Cancel & Safety",
      },
      {
        id: "l12-s2-play",
        appliesTo: ["playsmart"],
        title: "No plastic coming out? Free the feed path",
        explanation:
          "Run Filament > Load on the LCD. If still nothing comes out, push the small ring (push-fitting) on top of the print head DOWN while gently pulling the clear tube UP. Run Load again while gently pushing the filament down into the top of the print head by hand.",
        why: "Sometimes the filament catches before entering the hot end. Gentle hand pressure helps it pass into the melt zone.",
        safety: "Keep fingers away from the hot nozzle underneath. Push the tube firmly back in before your next print.",
        diagram: "trouble-extrude",
        source: "Polaroid PlaySmart User Guide, p. 24 & official Polaroid 3D unblock-nozzle video",
        videoId: "playsmart-nozzle-unblock",
      },
      {
        id: "l12-s3-play",
        appliesTo: ["playsmart"],
        title: "Filament stuck when unloading?",
        explanation:
          "Try Filament > Unload. If stuck, remove the top tube as before and try Unload while gently pulling the filament upward — at most twice. If still stuck, run Load twice to push a little through and loosen it, then Unload once more.",
        why: "A swollen tip inside the cold section can jam. Melting and pushing a few millimetres often frees it.",
        tip: "Still stuck after that? Stop rather than forcing it. Replace the nozzle via Settings > Replace Nozzle (below 50°C, Allen key supplied) if the nozzle itself is blocked.",
        diagram: "trouble-unload",
        source: "Polaroid PlaySmart User Guide, pp. 13, 24",
      },
      {
        id: "l12-s3b-play",
        appliesTo: ["playsmart"],
        title: "Replace the nozzle only when cool (below 50°C)",
        explanation:
          "If gentle Load/Unload cycles do not clear the blockage, wait until the screen shows under 50°C. Go to Settings > Replace Nozzle and use the supplied Allen key as Polaroid shows in its official video.",
        why: "A worn or baked-blocked nozzle cannot push plastic cleanly. A fresh genuine-size 0.4 mm nozzle restores flow.",
        safety: "Never loosen a nozzle above 50°C. After fitting a nozzle, always re-run Bed Levelling and Print Bed Calibration before printing.",
        diagram: "nozzle-care",
        source: "Polaroid PlaySmart User Guide, p. 13 & official Polaroid 3D replace-nozzle video",
        videoId: "playsmart-nozzle-replace",
      },
      {
        id: "l12-s2-250s",
        appliesTo: ["modelsmart-250s"],
        title: "No plastic coming out on the 250S?",
        explanation:
          "Tap Main Menu > Preheat and wait until Current and Optimum extruder temperatures match. Then run Change Filament again, keeping gentle forward pressure on the filament tube, and tap Repeat Process.",
        why: "The filament must reach all the way to the heated nozzle before the motor can grip and melt it.",
        tip: "If the 250S seems unresponsive, switch off at the back, wait 30 seconds, switch on, and wait 10 seconds after the Main Menu appears before tapping Change Filament (Polaroid support FAQ).",
        diagram: "trouble-extrude",
        source: "Polaroid ModelSmart 250S User Guide pp. 12, 26 & Polaroid 250S support FAQ",
      },
      {
        id: "l12-s4",
        appliesTo: "all",
        title: "First layer squashed on one side",
        explanation:
          "If one side of your bottom layer is thin and scraped while the other side barely sticks, your bed is tilted or the nozzle gap is uneven.",
        why: "On the PlaySmart, re-run Settings > Bed Levelling and Print Bed Calibration with 80 gsm paper. On the 250S, check the glass bed is clipped fully under the rear ridge and sitting flat on clean magnets, then let auto-calibration run again.",
        diagram: "trouble-first-layer",
        source: "Polaroid PlaySmart User Guide p. 27; ModelSmart 250S User Guide p. 7",
      },
      {
        id: "l12-s5",
        appliesTo: "all",
        title: "Corners lifting or base warped",
        explanation:
          "Make sure you selected PLA (matching your loaded spool) and keep Brim turned on. Move the printer away from open windows or fans, and clean the glass again.",
        why: "Plastic shrinks as it cools. A brim holds the edges down, and clean grease-free glass or a fresh Z-Axis sheet gives maximum grip.",
        tip: "PlaySmart: remember a brim needs 5 mm per side, so shrink a full-width model to at most 110 mm wide.",
        diagram: "trouble-warp",
        source: "Polaroid PlaySmart User Guide p. 25; ModelSmart 250S User Guide p. 13",
      },
      {
        id: "l12-s6-play",
        appliesTo: ["playsmart"],
        title: "Knocking or clicking from the feeder",
        explanation:
          "A brief knock during loading is normal. If knocking continues WHILE printing, unload and reload the filament, snipping the tip at a fresh angle and checking the spool spins freely without tangles.",
        why: "Clicking means the feeder gear is slipping because plastic cannot move forward easily — often a tangle, a too-close nozzle scraping the bed, or a partial blockage.",
        diagram: "trouble-knock",
        source: "Polaroid PlaySmart User Guide, p. 26",
      },
      {
        id: "l12-s7-play",
        appliesTo: ["playsmart"],
        title: "Heated bed is not warming up",
        explanation:
          "Switch the printer OFF at the back. Unplug the heated bed's connecting cable, wait at least 30 seconds, plug it firmly back in, and switch on again.",
        safety: "Always switch off before touching cables. If it still stays cold, stop and seek support.",
        diagram: "trouble-bed-heat",
        source: "Polaroid PlaySmart User Guide, p. 27",
      },
      {
        id: "l12-s8",
        appliesTo: "all",
        title: "V-shaped prints failing near the top",
        explanation:
          "Tall V-shapes can bend slightly inward as the plastic cools, making the tips taller than expected so the nozzle bumps them. Try a slightly larger layer height (for example 0.25 mm instead of 0.10 mm) when slicing.",
        why: "A thicker layer leaves a little more clearance above each pass and shortens print time so less heat builds up in thin tips.",
        diagram: "layer-height",
        source: "Polaroid PlaySmart User Guide, p. 28",
      },
      {
        id: "l12-s9",
        appliesTo: "all",
        title: "When to ask a human for help",
        explanation:
          "Stop if you smell burning electronics, see damaged cables, hear grinding from the frame, or a blockage survives two careful unload/load cycles. Never open electrical covers.",
        tip: "Polaroid's 3D support team closed in 2024. Denner UK now owns the EBP brands — contact them via the Download Centre, or ask an experienced local makerspace/library 3D printing technician.",
        diagram: "nozzle-care",
        source: "Polaroid User Guides p. 4 (approved servicing only); Denner UK closure notice",
        externalLink: { label: "Official support & software status", href: "/downloads" },
      },
    ],
  },
];

export function getLessonBySlug(slug: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.slug === slug);
}

export function getLessonById(id: number): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}

/**
 * Returns ONLY the steps appropriate for the identified machine.
 * Never falls back to another printer's instructions.
 */
export function getLessonSteps(
  lesson: Lesson,
  printerId: PrinterId | null,
): LessonStep[] {
  const verified = isVerifiedPrinter(printerId);
  if (lesson.requiresVerifiedPrinter && !verified) return [];
  return lesson.steps.filter((step) => {
    if (step.appliesTo === "all") {
      if (verified) {
        // When a printer-specific anatomy step exists, hide the generic fallback.
        if (step.id === "l1-s2-general") return false;
        return true;
      }
      return true;
    }
    if (!verified) return false;
    return step.appliesTo.includes(printerId);
  });
}

export interface TroubleshootingTopic {
  id: string;
  symptom: string;
  stepIds: string[];
}

export const TROUBLESHOOTING_TOPICS: TroubleshootingTopic[] = [
  { id: "spaghetti", symptom: "Print broke loose / plastic spaghetti", stepIds: ["l12-s1", "l12-s5"] },
  { id: "no-extrude", symptom: "No plastic coming out / blocked nozzle", stepIds: ["l12-s2-play", "l12-s2-250s", "l12-s6-play"] },
  { id: "unload-stuck", symptom: "Filament stuck when unloading", stepIds: ["l12-s3-play", "l12-s2-250s"] },
  { id: "first-layer", symptom: "First layer not sticking or squashed", stepIds: ["l12-s4", "l12-s5"] },
  { id: "warping", symptom: "Corners lifting / warped base", stepIds: ["l12-s5"] },
  { id: "bed-heat", symptom: "Bed not heating (PlaySmart)", stepIds: ["l12-s7-play"] },
  { id: "v-shape", symptom: "Tall thin or V-shaped print failing", stepIds: ["l12-s8"] },
  { id: "escalate", symptom: "Burning smell, damaged cable or grinding", stepIds: ["l12-s9"] },
];
