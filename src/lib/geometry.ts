import * as THREE from "three";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { ThreeMFLoader } from "three/examples/jsm/loaders/3MFLoader.js";
import { STLExporter } from "three/examples/jsm/exporters/STLExporter.js";
import { getExtension } from "./db";
import { formatMinutes } from "./format";

export interface ParsedModel {
  object: THREE.Group;
  sizeMm: { x: number; y: number; z: number };
  triangles: number;
  vertices: number;
  meshCount: number;
}

/**
 * Parses an STL, OBJ or 3MF ArrayBuffer into a centred Three.js Group.
 * The model is rotated Z-up -> Y-up for viewing (STL/OBJ/3MF print coordinates are Z-up),
 * then centred on X/Z with its base resting on Y = 0.
 * Reported sizeMm is always in print axes: X = width, Y = depth, Z = height.
 */
export async function parseModelBuffer(
  buffer: ArrayBuffer,
  filename: string,
): Promise<ParsedModel> {
  const ext = getExtension(filename);
  const wrapper = new THREE.Group();
  let raw: THREE.Object3D;

  try {
    if (ext === "stl") {
      const geometry = new STLLoader().parse(buffer);
      const pos = geometry.getAttribute("position");
      if (!pos || pos.count < 3) {
        throw new Error("This STL file contains no triangles.");
      }
      geometry.computeVertexNormals();
      raw = new THREE.Mesh(geometry);
    } else if (ext === "obj") {
      const text = new TextDecoder().decode(buffer);
      raw = new OBJLoader().parse(text);
    } else if (ext === "3mf") {
      raw = new ThreeMFLoader().parse(buffer);
    } else {
      throw new Error("Unsupported file type. Please choose an .stl, .3mf or .obj file.");
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown file error";
    throw new Error(
      `We could not read "${filename}" as a .${ext} model (${message}). Try exporting it again as a standard binary STL.`,
    );
  }

  // Print coordinates are Z-up; viewer coordinates are Y-up.
  raw.rotation.x = -Math.PI / 2;
  wrapper.add(raw);
  wrapper.updateMatrixWorld(true);

  const printBox = new THREE.Box3().setFromObject(raw);
  // Because raw is rotated -90° about X, world Y = print Z, and world Z = -print Y.
  if (printBox.isEmpty()) {
    throw new Error("This file contains no visible 3D surfaces. Check that it is not empty.");
  }
  const worldSize = new THREE.Vector3();
  printBox.getSize(worldSize);

  if (
    !Number.isFinite(worldSize.x) ||
    !Number.isFinite(worldSize.y) ||
    !Number.isFinite(worldSize.z) ||
    (worldSize.x === 0 && worldSize.y === 0 && worldSize.z === 0)
  ) {
    throw new Error("The model's measurements could not be read. The file may be damaged.");
  }

  // 3MF units are millimetres by spec (default "millimeter"); STL/OBJ are unitless, treated as mm.
  const centre = new THREE.Vector3();
  printBox.getCenter(centre);
  raw.position.sub(new THREE.Vector3(centre.x, printBox.min.y, centre.z));
  wrapper.updateMatrixWorld(true);

  let triangles = 0;
  let vertices = 0;
  let meshCount = 0;
  wrapper.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      const geom = mesh.geometry as THREE.BufferGeometry;
      if (!geom.getAttribute("normal")) geom.computeVertexNormals();
      const pos = geom.getAttribute("position");
      if (pos) {
        vertices += pos.count;
        const index = geom.getIndex();
        const tri = (index ? index.count : pos.count) / 3;
        triangles += Math.floor(tri);
      }
      meshCount += 1;
    }
  });

  if (meshCount === 0 || triangles === 0) {
    throw new Error("No 3D mesh surfaces were found inside this file.");
  }

  return {
    object: wrapper,
    sizeMm: {
      x: round1(worldSize.x),
      y: round1(worldSize.z),
      z: round1(worldSize.y),
    },
    triangles,
    vertices,
    meshCount,
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export interface GrinderDimensions {
  outerDiameterMm: number;
  cupHeightMm: number;
  wallMm: number;
  clearancePerSideMm: number;
}

export const DEFAULT_GRINDER_DIMENSIONS: GrinderDimensions = {
  outerDiameterMm: 56,
  cupHeightMm: 18,
  wallMm: 4,
  clearancePerSideMm: 0.5,
};

/** Watertight revolved cup: solid floor of wallMm thickness, smooth inside, NO teeth. */
export function buildDecorativeCupGeometry(dims: GrinderDimensions = DEFAULT_GRINDER_DIMENSIONS): THREE.BufferGeometry {
  const rOuter = dims.outerDiameterMm / 2;
  const rInner = Math.max(2, rOuter - dims.wallMm);
  const h = Math.max(dims.wallMm * 2, dims.cupHeightMm);
  const floor = dims.wallMm;

  const points = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(rOuter, 0),
    new THREE.Vector2(rOuter, h),
    new THREE.Vector2(rInner, h),
    new THREE.Vector2(rInner, floor),
    new THREE.Vector2(0, floor),
    new THREE.Vector2(0, 0),
  ];
  const geometry = new THREE.LatheGeometry(points, 96);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Watertight revolved decorative lid with a locating ring that slips inside the cup.
 * Returned lying flat-face-down on Y=0, ring pointing UP, ready for support-free printing.
 */
export function buildDecorativeLidGeometry(dims: GrinderDimensions = DEFAULT_GRINDER_DIMENSIONS): THREE.BufferGeometry {
  const rOuter = dims.outerDiameterMm / 2;
  const rCupInner = Math.max(2, rOuter - dims.wallMm);
  const rLipOuter = Math.max(1.5, rCupInner - dims.clearancePerSideMm);
  const rLipInner = Math.max(1, rLipOuter - Math.max(1.5, dims.wallMm * 0.75));
  const lipH = 4;
  const discT = 4;
  const totalH = lipH + discT;

  // Built upright first (lip pointing down from Y=4 to Y=0, disc from Y=4 to Y=8),
  // then flipped so the flat disc top rests on the print bed (Y=0) and lip points up.
  const points = [
    new THREE.Vector2(0, totalH),
    new THREE.Vector2(rOuter, totalH),
    new THREE.Vector2(rOuter, lipH),
    new THREE.Vector2(rLipOuter, lipH),
    new THREE.Vector2(rLipOuter, 0),
    new THREE.Vector2(rLipInner, 0),
    new THREE.Vector2(rLipInner, lipH),
    new THREE.Vector2(0, lipH),
    new THREE.Vector2(0, totalH),
  ];
  const geometry = new THREE.LatheGeometry(points, 96);
  geometry.rotateX(Math.PI);
  geometry.translate(0, totalH, 0);
  geometry.computeVertexNormals();
  return geometry;
}

function makeWedgeGeometry(width: number, height: number, depth: number): THREE.BufferGeometry {
  // Triangular prism: rises from front (z=+depth/2, y=0) to back (z=-depth/2, y=height).
  const shape = new THREE.Shape();
  shape.moveTo(-depth / 2, 0);
  shape.lineTo(depth / 2, 0);
  shape.lineTo(depth / 2, height);
  shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
  // ExtrudeGeometry extrudes along +Z; rotateY(+90°) maps (x, y, z) -> (z, y, -x),
  // so extrude width lands on X in [0, width] (shift by -width/2 to centre) and
  // the tall shape vertex at +depth/2 lands at the back (-Z).
  geom.rotateY(Math.PI / 2);
  geom.translate(-width / 2, 0, 0);
  geom.computeVertexNormals();
  return geom;
}

/** Phone stand 70 mm wide × 80 mm deep × 65 mm tall, with 20 mm central charging gap. */
export function buildPhoneStandGroup(): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: "#38bdf8", roughness: 0.55, metalness: 0.05 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(70, 12, 80), mat);
  base.position.set(0, 6, 0);

  const backrest = new THREE.Mesh(makeWedgeGeometry(70, 53, 40), mat);
  backrest.position.set(0, 12, -20);

  // Front lip split around a 20 mm charging channel (70 - 20 = 50 -> 25 mm each side).
  const leftLip = new THREE.Mesh(new THREE.BoxGeometry(25, 15, 10), mat);
  leftLip.position.set(-22.5, 7.5, 35);
  const rightLip = new THREE.Mesh(new THREE.BoxGeometry(25, 15, 10), mat);
  rightLip.position.set(22.5, 7.5, 35);

  group.add(base, backrest, leftLip, rightLip);
  return group;
}

/** Cable organiser 80 mm wide × 24 mm deep × 14 mm tall with 5 × 6 mm slots. Non-overlapping clean solids. */
export function buildCableOrganiserGroup(): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: "#2dd4bf", roughness: 0.55, metalness: 0.05 });
  const totalW = 80;
  const slotW = 6;
  const slots = 5;
  const pillarCount = slots + 1;
  const pillarW = (totalW - slotW * slots) / pillarCount; // 8.333 mm
  const floorH = 6;
  const topH = 8;

  const floor = new THREE.Mesh(new THREE.BoxGeometry(totalW, floorH, 24), mat);
  floor.position.set(0, floorH / 2, 0);
  group.add(floor);

  let cursor = -totalW / 2;
  for (let i = 0; i < pillarCount; i++) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(pillarW, topH, 24), mat);
    pillar.position.set(cursor + pillarW / 2, floorH + topH / 2, 0);
    group.add(pillar);
    cursor += pillarW + slotW;
  }
  return group;
}

export type PracticeModelId = "decorative-cup" | "decorative-lid" | "phone-stand" | "cable-organiser";

export function buildPracticeObject(
  id: PracticeModelId,
  dims: GrinderDimensions = DEFAULT_GRINDER_DIMENSIONS,
): THREE.Object3D {
  const mat = new THREE.MeshStandardMaterial({ color: "#f59e0b", roughness: 0.5, metalness: 0.05 });
  if (id === "decorative-cup") return new THREE.Mesh(buildDecorativeCupGeometry(dims), mat);
  if (id === "decorative-lid") return new THREE.Mesh(buildDecorativeLidGeometry(dims), mat);
  if (id === "phone-stand") return buildPhoneStandGroup();
  return buildCableOrganiserGroup();
}

/** Exports binary STL in Z-up millimetre print coordinates (rotating Y-up -> Z-up). */
export function exportObjectToBinaryStl(object: THREE.Object3D): Blob {
  const clone = object.clone(true);
  clone.rotation.x += Math.PI / 2; // viewer Y-up -> print Z-up
  clone.position.set(0, 0, 0);
  clone.updateMatrixWorld(true);
  const exporter = new STLExporter();
  const data = exporter.parse(clone, { binary: true }) as DataView;
  return new Blob([data.buffer as ArrayBuffer], { type: "model/stl" });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** Extracts a plain-text header preview from G-code for display (never executed). */
export function summariseGcodeText(text: string): {
  lines: number;
  estimatedTime: string | null;
  filamentUsed: string | null;
  slicer: string | null;
  temperaturesFound: string[];
} {
  const lines = text.split(/\r?\n/);
  const head = lines.slice(0, 400).join("\n");
  const timeMatch =
    head.match(/;\s*TIME:\s*(\d+)/i) || head.match(/;\s*estimated printing time.*?(\d+h\s*\d+m|\d+m)/i);
  const filamentMatch = head.match(/;\s*Filament used:\s*([0-9.]+m(?:\s*,\s*[0-9.]+g)?)/i);
  const slicerMatch = head.match(/;\s*Generated with\s+(.+)/i) || head.match(/;\s*(?:Sliced at|slicer)\s*[:=]\s*(.+)/i);
  const temps = new Set<string>();
  const tempRegex = /\bM(?:104|109|140|190)\s+S(\d{2,3})\b/gi;
  let m: RegExpExecArray | null;
  let count = 0;
  while ((m = tempRegex.exec(head)) && count < 8) {
    temps.add(`M${m[0].slice(1, 4).trim()} ${m[1]}°C`);
    count += 1;
  }
  return {
    lines: lines.length,
    estimatedTime: timeMatch
      ? /^\d+$/.test(timeMatch[1])
        ? formatMinutes(Math.round(Number(timeMatch[1]) / 60))
        : timeMatch[1]
      : null,
    filamentUsed: filamentMatch ? filamentMatch[1] : null,
    slicer: slicerMatch ? slicerMatch[1].trim().slice(0, 60) : null,
    temperaturesFound: Array.from(temps),
  };
}
