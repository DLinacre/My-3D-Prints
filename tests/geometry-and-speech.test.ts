import { describe, expect, it } from "vitest";
import {
  DEFAULT_GRINDER_DIMENSIONS,
  buildPracticeObject,
  exportObjectToBinaryStl,
  parseModelBuffer,
  summariseGcodeText,
  type PracticeModelId,
} from "@/lib/geometry";
import { splitIntoSpeechChunks } from "@/lib/speech";

const ASCII_CUBE_STL = `solid cube
  facet normal 0 0 -1
    outer loop
      vertex 0 0 0
      vertex 20 10 0
      vertex 20 0 0
    endloop
  endfacet
  facet normal 0 0 -1
    outer loop
      vertex 0 0 0
      vertex 0 10 0
      vertex 20 10 0
    endloop
  endfacet
  facet normal 0 0 1
    outer loop
      vertex 0 0 30
      vertex 20 0 30
      vertex 20 10 30
    endloop
  endfacet
  facet normal 0 0 1
    outer loop
      vertex 0 0 30
      vertex 20 10 30
      vertex 0 10 30
    endloop
  endfacet
endsolid cube
`;

const SIMPLE_OBJ = `v 0 0 0
v 12 0 0
v 0 8 0
v 0 0 5
f 1 3 2
f 1 2 4
f 2 3 4
f 1 4 3
`;

describe("3D model parsing & normalisation", () => {
  it("parses ASCII STL and converts Z-up height into print-axis height Z", async () => {
    const buf = new TextEncoder().encode(ASCII_CUBE_STL).buffer as ArrayBuffer;
    const parsed = await parseModelBuffer(buf, "cube.stl");
    expect(parsed.triangles).toBe(4);
    expect(parsed.sizeMm.x).toBeCloseTo(20);
    expect(parsed.sizeMm.y).toBeCloseTo(10);
    expect(parsed.sizeMm.z).toBeCloseTo(30);
  });

  it("parses OBJ files", async () => {
    const buf = new TextEncoder().encode(SIMPLE_OBJ).buffer as ArrayBuffer;
    const parsed = await parseModelBuffer(buf, "tetra.obj");
    expect(parsed.triangles).toBe(4);
    expect(parsed.sizeMm.x).toBeCloseTo(12);
    expect(parsed.sizeMm.y).toBeCloseTo(8);
    expect(parsed.sizeMm.z).toBeCloseTo(5);
  });

  it("rejects unsupported or corrupted files with a plain-English error", async () => {
    const buf = new TextEncoder().encode("not a 3d model").buffer as ArrayBuffer;
    await expect(parseModelBuffer(buf, "notes.txt")).rejects.toThrow(/\.stl, \.3mf or \.obj/i);
    await expect(parseModelBuffer(new ArrayBuffer(0), "empty.stl")).rejects.toThrow(/empty/i);
    await expect(parseModelBuffer(buf, "broken.obj")).rejects.toThrow();
  });
});

describe("practice STL builders & binary STL round-trip", () => {
  const models: PracticeModelId[] = ["decorative-cup", "decorative-lid", "phone-stand", "cable-organiser"];

  it.each(models)("builds %s, exports binary STL and re-parses with identical dimensions", async (id) => {
    const object = buildPracticeObject(id, DEFAULT_GRINDER_DIMENSIONS);
    const stlBlob = exportObjectToBinaryStl(object);
    // Binary STL is 84-byte header + 50 bytes per triangle.
    expect((stlBlob.size - 84) % 50).toBe(0);
    expect(stlBlob.size).toBeGreaterThan(84 + 50 * 10);

    const reparsed = await parseModelBuffer(await stlBlob.arrayBuffer(), `${id}.stl`);
    expect(reparsed.triangles).toBeGreaterThan(10);
    expect(reparsed.sizeMm.z).toBeGreaterThan(0);

    if (id === "decorative-cup") {
      expect(reparsed.sizeMm.x).toBeCloseTo(56, 0);
      expect(reparsed.sizeMm.y).toBeCloseTo(56, 0);
      expect(reparsed.sizeMm.z).toBeCloseTo(18, 0);
    }
    if (id === "decorative-lid") {
      expect(reparsed.sizeMm.x).toBeCloseTo(56, 0);
      expect(reparsed.sizeMm.z).toBeCloseTo(8, 0);
    }
    if (id === "phone-stand") {
      expect(reparsed.sizeMm.x).toBeCloseTo(70, 0);
      expect(reparsed.sizeMm.z).toBeCloseTo(65, 0);
    }
    if (id === "cable-organiser") {
      expect(reparsed.sizeMm.x).toBeCloseTo(80, 0);
      expect(reparsed.sizeMm.z).toBeCloseTo(14, 0);
    }
  });

  it("keeps custom decorative pot dimensions within wall-thickness constraints", async () => {
    const cup = buildPracticeObject("decorative-cup", {
      outerDiameterMm: 64,
      cupHeightMm: 22,
      wallMm: 3,
      clearancePerSideMm: 0.4,
    });
    const reparsed = await parseModelBuffer(
      await exportObjectToBinaryStl(cup).arrayBuffer(),
      "custom-cup.stl",
    );
    expect(reparsed.sizeMm.x).toBeCloseTo(64, 0);
    expect(reparsed.sizeMm.z).toBeCloseTo(22, 0);
  });
});

describe("G-code header summary", () => {
  it("extracts slicer, time, filament and temperatures without executing anything", () => {
    const gcode = [
      ";FLAVOR:Marlin",
      ";TIME:5400",
      ";Filament used: 2.35m",
      ";Generated with Cura_SteamEngine 5.14.0",
      "M104 S205",
      "M140 S60",
      "G28",
      "G1 X10 Y10 E1.5",
    ].join("\n");
    const summary = summariseGcodeText(gcode);
    expect(summary.lines).toBe(8);
    expect(summary.estimatedTime).toContain("1 hr 30");
    expect(summary.filamentUsed).toContain("2.35");
    expect(summary.slicer).toContain("Cura");
    expect(summary.temperaturesFound.length).toBeGreaterThanOrEqual(2);
  });
});

describe("speech chunking", () => {
  it("returns empty array for blank input", () => {
    expect(splitIntoSpeechChunks("   \n  ")).toEqual([]);
  });

  it("splits long text into chunks at or under maxLength while preserving words", () => {
    const text =
      "First, switch off the printer and unplug the power cable. " +
      "Next, check that the glass bed is completely cool before you touch it. " +
      "supercalifragilisticexpialidocious ".repeat(12);
    const chunks = splitIntoSpeechChunks(text, 120);
    expect(chunks.length).toBeGreaterThan(2);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(120);
    }
    const rejoined = chunks.join(" ");
    expect(rejoined).toContain("unplug the power cable.");
    expect(rejoined).toContain("glass bed is completely cool");
  });
});
