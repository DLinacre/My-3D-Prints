import type { LessonStep } from "./lessons";

export interface GuidedExercise {
  id: "decorative-grinder" | "phone-stand" | "cable-organiser";
  title: string;
  subtitle: string;
  difficulty: "Guided first design" | "Practical beginner" | "Practical beginner";
  whySafeAndUseful: string;
  printOrientation: string;
  supportsNeeded: boolean;
  steps: LessonStep[];
}

export const GRINDER_SAFETY_REASONS = [
  {
    title: "Tiny layer lines trap residue and germs",
    body: "FDM printers stack thin ridges of plastic. Microscopic gaps between those lines trap plant or food particles and moisture, and cannot be reliably scrubbed or sterilised at home.",
  },
  {
    title: "Rubbing plastic sheds microplastics",
    body: "Grinding rubs two printed surfaces together under pressure. That abrasion wears off tiny plastic fragments (and pigment particles) straight into whatever is inside.",
  },
  {
    title: "Nozzles can leave metal traces",
    body: "Most nozzles are brass or hardened steel. Filament passing through can pick up trace metals, and ordinary PLA or PETG filament is not manufactured or certified for food or inhalation contact.",
  },
  {
    title: "Heat warps PLA",
    body: "PLA softens in hot water (around 55–60°C), so you cannot safely sanitise a printed grinder in boiling water or a dishwasher without deforming it.",
  },
];

export const GUIDED_EXERCISES: GuidedExercise[] = [
  {
    id: "decorative-grinder",
    title: "MY FIRST HERB GRINDER DESIGN",
    subtitle: "A smooth, non-functional decorative two-piece pot — for learning geometry only.",
    difficulty: "Guided first design",
    whySafeAndUseful:
      "This model teaches circular geometry, hollow walls, clearance gaps and a lift-off lid. It deliberately has NO teeth, NO sharp pegs and NO grinding faces. Use it as a desk ornament or dry trinket pot only — never for anything eaten or inhaled.",
    printOrientation: "Print the cup open-side UP and the lid flat face DOWN on the bed.",
    supportsNeeded: false,
    steps: [
      {
        id: "g-s1",
        appliesTo: "all",
        title: "Understand the two circular parts",
        explanation:
          "A decorative grinder shape is simply two shallow round dishes: a bottom cup and a matching lid. Each one starts as a solid cylinder with a smaller 'hole' cylinder scooped out of the middle.",
        why: "Learning to size two circles so one rests neatly on the other teaches the most useful skill in 3D design: leaving a clearance gap.",
        safety:
          "This is a NON-FUNCTIONAL learning ornament. Ordinary FDM plastic is unsafe for grinding anything you eat or inhale.",
        diagram: "grinder-parts",
        source: "My 3D Prints decorative geometry lesson",
      },
      {
        id: "g-s2",
        appliesTo: "all",
        title: "Place a cylinder for the bottom cup",
        explanation:
          "In Tinkercad, drag a red Cylinder onto the workplane. Click a white corner handle and set BOTH width and length (diameter) to 56 mm. Set the height to 18 mm. Set Sides to 64 in the Shape panel so it looks smooth.",
        why: "56 mm is smaller than a teacup — it fits easily on both the 120 mm PlaySmart bed and the 250S bed, and prints quickly.",
        diagram: "tinkercad-workplane",
        source: "Autodesk Tinkercad Cylinder shape properties",
      },
      {
        id: "g-s3",
        appliesTo: "all",
        title: "Scoop out the inside with a Hole",
        explanation:
          "Drag a second Cylinder onto the grid and switch it to Hole. Set its diameter to 48 mm and its height to 16 mm. That leaves a 4 mm wall all the way around.",
        why: "56 mm outside minus 48 mm inside = 8 mm total, which is 4 mm wall on each side. Walls around 2–4 mm print cleanly without supports.",
        diagram: "solid-hole",
        source: "Autodesk Tinkercad Hole shape",
      },
      {
        id: "g-s4",
        appliesTo: "all",
        title: "Lift the hole so the floor stays solid",
        explanation:
          "Select the striped Hole cylinder and set its height above the workplane (the black cone arrow / Z box) to 4 mm. Leave the solid red cylinder at 0 mm.",
        why: "Because the hole starts 4 mm up, it leaves a solid 4 mm floor at the bottom of your cup instead of cutting straight through.",
        diagram: "solid-hole",
        source: "Autodesk Tinkercad Z-position control",
      },
      {
        id: "g-s5",
        appliesTo: "all",
        title: "Centre and Group into one cup",
        explanation:
          "Drag a box around both cylinders (or press Ctrl+A). Press L for Align and click the two middle dots on the bottom row to centre left-to-right and front-to-back. Then press Ctrl+G to Group.",
        tip: "Your solid cylinder should turn one colour with an open hollow top. Drag it to the left side of the grid so you have room for the lid.",
        diagram: "align-group",
        source: "Autodesk Tinkercad Align & Group",
      },
      {
        id: "g-s6",
        appliesTo: "all",
        title: "Build the lid with a clearance lip",
        explanation:
          "To make the lid, copy your cup: click it, press Ctrl+C then Ctrl+V, and move the copy to the right. Or make a fresh 56 mm × 8 mm solid disc, plus a 47 mm diameter × 4 mm high solid ring/lip underneath that slips inside the 48 mm cup opening.",
        why: "47 mm lip inside a 48 mm opening leaves 0.5 mm gap on each side (1 mm total). That tiny 'clearance' stops printed parts jamming together.",
        tip: "Make the lip as a 47 mm outer cylinder minus a 41 mm inner Hole (3 mm thick ring), Group the ring, then place it on top of the flat 56 mm lid disc and Group again.",
        diagram: "grinder-lid",
        source: "Standard FDM clearance practice (0.4–0.5 mm per side for slip fit)",
      },
      {
        id: "g-s7",
        appliesTo: "all",
        title: "Check there are no teeth — keep it decorative",
        explanation:
          "Spin around your model with right-click drag. Both inside faces should be completely smooth, with no pegs, teeth or grinding spikes. Keep it smooth so it can never be mistaken for a working grinder.",
        diagram: "grinder-parts",
        source: "My 3D Prints safety requirement — decorative learning model only",
      },
      {
        id: "g-s8",
        appliesTo: "all",
        title: "Export the cup and lid separately",
        explanation:
          "Click ONLY the bottom cup, choose Export > 'The selected shape' > .STL, and name it decorative-cup.stl. Then click ONLY the lid, Export selected shape as decorative-lid.stl. Import both into a new project here in My 3D Prints.",
        why: "Separate STL files let you place the lid flat on the print bed so neither part needs supports.",
        diagram: "export-stl",
        source: "Autodesk Tinkercad Export — selected shape as .STL",
        externalLink: { label: "Save into My Projects", href: "/projects" },
      },
    ],
  },
  {
    id: "phone-stand",
    title: "Safe practical project: Phone Stand",
    subtitle: "A sturdy desk stand for video calls — no supports needed.",
    difficulty: "Practical beginner",
    whySafeAndUseful:
      "No food contact, genuinely useful on your desk, and teaches sloped angles and slots.",
    printOrientation: "Lie the side profile flat on the bed, or stand the base flat as exported.",
    supportsNeeded: false,
    steps: [
      {
        id: "p-s1",
        appliesTo: "all",
        title: "Start with a solid wedge or two boxes",
        explanation:
          "In Tinkercad, take a Box 70 mm wide, 80 mm deep and 12 mm high for the base. Add a leaning backrest using the red Roof (wedge) shape about 70 mm wide, 30 mm deep and 65 mm tall behind it.",
        why: "A wedge leans your phone back at a comfortable viewing angle while keeping a wide, stable footprint.",
        diagram: "phone-stand-shape",
        source: "My 3D Prints beginner phone stand geometry",
      },
      {
        id: "p-s2",
        appliesTo: "all",
        title: "Add a front lip to stop sliding",
        explanation:
          "Add a small Box 70 mm wide, 10 mm deep and 15 mm high at the front edge of the base, sitting at 0 mm on the workplane.",
        why: "The lip catches the bottom of your phone so gravity cannot slide it off the stand.",
        diagram: "phone-stand-shape",
        source: "My 3D Prints beginner phone stand geometry",
      },
      {
        id: "p-s3",
        appliesTo: "all",
        title: "Cut a charging cable gap (optional)",
        explanation:
          "Place a Box set to Hole (20 mm wide, 30 mm deep, 20 mm high) centred across the front lip and lower base. Select everything, Align the centres left-to-right, and press Ctrl+G.",
        why: "A 20 mm channel leaves room for a charging plug even while your phone sits in its case.",
        diagram: "solid-hole",
        source: "Autodesk Tinkercad Hole + Group",
      },
      {
        id: "p-s4",
        appliesTo: "all",
        title: "Check size and export",
        explanation:
          "Check the whole stand is under 110 mm wide (with a brim) for the PlaySmart — 70 mm wide fits both Polaroid printers easily. Click Export > .STL.",
        diagram: "export-stl",
        source: "Polaroid PlaySmart User Guide p. 25 (5 mm brim clearance)",
      },
    ],
  },
  {
    id: "cable-organiser",
    title: "Safe practical project: Cable Organiser",
    subtitle: "A chunky desktop block that holds charging cables in neat slots.",
    difficulty: "Practical beginner",
    whySafeAndUseful:
      "Stops cables sliding behind your desk. Flat bottom, fast to print, zero supports, and a great first real object.",
    printOrientation: "Flat bottom on the bed, slots facing upwards.",
    supportsNeeded: false,
    steps: [
      {
        id: "c-s1",
        appliesTo: "all",
        title: "Make a solid block",
        explanation:
          "Drag a Box onto the Tinkercad workplane. Set it to 80 mm wide, 24 mm deep and 14 mm high.",
        why: "A 14 mm thick block is heavy enough to stay put on a desk and thick enough to hold cables securely.",
        diagram: "cable-organiser-shape",
        source: "My 3D Prints beginner cable organiser geometry",
      },
      {
        id: "c-s2",
        appliesTo: "all",
        title: "Cut a cable slot with a Hole box",
        explanation:
          "Drag a Box, switch it to Hole, and size it to 6 mm wide, 30 mm deep (so it cuts right through front to back) and 10 mm high. Place its bottom at 6 mm above the workplane so it opens at the top.",
        why: "Most USB cables are 3–4.5 mm thick. A 6 mm slot holds the cable body gently while the thicker plug head cannot slip through.",
        diagram: "cable-organiser-shape",
        source: "My 3D Prints beginner cable organiser geometry",
      },
      {
        id: "c-s3",
        appliesTo: "all",
        title: "Duplicate slots across the block",
        explanation:
          "Click the Hole box and press Ctrl+D four times, moving each copy about 16 mm further along. Select everything and press Ctrl+G to cut all five slots at once.",
        why: "Spacing slots 16 mm apart leaves 10 mm solid plastic pillars between them so they do not snap.",
        diagram: "cable-organiser-shape",
        source: "Autodesk Tinkercad Duplicate (Ctrl+D) & Group",
      },
      {
        id: "c-s4",
        appliesTo: "all",
        title: "Export and print flat",
        explanation:
          "Click Export > .STL. Slice it with PLA at 0.20 mm layer height and NO supports — the slots face straight up.",
        tip: "Stick a small strip of removable double-sided tape or museum putty under it if you want it anchored to your desk.",
        diagram: "export-stl",
        source: "My 3D Prints beginner cable organiser geometry",
      },
    ],
  },
];
