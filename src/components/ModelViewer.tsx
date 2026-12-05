"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  AlertCircle,
  Box,
  Grid3X3,
  Loader2,
  Move3D,
  RotateCw,
  Scan,
} from "lucide-react";
import { parseModelBuffer, type ParsedModel } from "@/lib/geometry";
import { fitsBuildVolume, isVerifiedPrinter, PRINTERS, type PrinterId } from "@/data/printers";

export type ModelSource =
  | { type: "object"; object: THREE.Object3D }
  | { type: "file"; blob: Blob; filename: string };

export interface ModelStats {
  sizeMm: { x: number; y: number; z: number };
  triangles: number;
  meshCount: number;
}

interface ModelViewerProps {
  source: ModelSource;
  printerId?: PrinterId | null;
  showStats?: boolean;
  className?: string;
  onParsed?: (stats: ModelStats) => void;
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.geometry?.dispose();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(material)) material.forEach((m) => m.dispose());
      else material?.dispose();
    }
  });
}

/** Normalises any object into a centred Y-up wrapper resting on Y=0 and returns print-axis size. */
function normaliseObject(input: THREE.Object3D): { object: THREE.Group; stats: ModelStats } {
  const wrapper = new THREE.Group();
  const inner = input.clone(true);
  wrapper.add(inner);
  wrapper.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(wrapper);
  const size = new THREE.Vector3();
  const centre = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(centre);
  inner.position.sub(new THREE.Vector3(centre.x, box.min.y, centre.z));
  wrapper.updateMatrixWorld(true);

  let triangles = 0;
  let meshCount = 0;
  wrapper.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) {
      meshCount += 1;
      const pos = mesh.geometry.getAttribute("position");
      if (pos) {
        const index = mesh.geometry.getIndex();
        triangles += Math.floor((index ? index.count : pos.count) / 3);
      }
    }
  });

  return {
    object: wrapper,
    stats: {
      sizeMm: {
        x: Math.round(size.x * 10) / 10,
        y: Math.round(size.z * 10) / 10,
        z: Math.round(size.y * 10) / 10,
      },
      triangles,
      meshCount,
    },
  };
}

export function ModelViewer({
  source,
  printerId = null,
  showStats = true,
  className = "",
  onParsed,
}: ModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sourceIdentity = source.type === "file" ? source.blob : source.object;
  const [sceneState, setSceneState] = useState<{
    key: Blob | THREE.Object3D | null;
    loading: boolean;
    error: string | null;
    stats: ModelStats | null;
  }>({ key: null, loading: true, error: null, stats: null });
  const isCurrentScene = sceneState.key === sourceIdentity;
  const loading = isCurrentScene ? sceneState.loading : true;
  const error = isCurrentScene ? sceneState.error : null;
  const stats = isCurrentScene ? sceneState.stats : null;
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showBedBounds, setShowBedBounds] = useState(false);

  const controlsRef = useRef<{
    controls: OrbitControls;
    camera: THREE.PerspectiveCamera;
    targetObject: THREE.Object3D | null;
    materials: THREE.Material[];
    grid: THREE.GridHelper | null;
    bedHelper: THREE.LineSegments | null;
  } | null>(null);

  const onParsedRef = useRef(onParsed);
  const sourceRef = useRef(source);
  useEffect(() => {
    onParsedRef.current = onParsed;
    sourceRef.current = source;
  }, [onParsed, source]);

  const resetCamera = useCallback(() => {
    const ctx = controlsRef.current;
    if (!ctx || !ctx.targetObject) return;
    const box = new THREE.Box3().setFromObject(ctx.targetObject);
    const size = new THREE.Vector3();
    const centre = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(centre);
    const maxDim = Math.max(size.x, size.y, size.z, 10);
    const distance = maxDim * 1.85;
    ctx.camera.position.set(centre.x + distance * 0.75, centre.y + distance * 0.6, centre.z + distance * 0.85);
    ctx.camera.near = Math.max(0.05, maxDim / 1000);
    ctx.camera.far = Math.max(2000, maxDim * 30);
    ctx.camera.updateProjectionMatrix();
    ctx.controls.target.copy(centre);
    ctx.controls.update();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;
    let resizeObserver: ResizeObserver | null = null;
    let sceneTarget: THREE.Object3D | null = null;
    const createdMaterials: THREE.Material[] = [];

    const init = async () => {
      // Yield a microtask so state updates happen asynchronously, outside the effect body.
      await Promise.resolve();
      if (cancelled) return;
      const currentSource = sourceRef.current;
      let normalised: { object: THREE.Group; stats: ModelStats };
      try {
        if (currentSource.type === "file") {
          const buffer = await currentSource.blob.arrayBuffer();
          if (cancelled) return;
          const parsed: ParsedModel = await parseModelBuffer(buffer, currentSource.filename);
          normalised = {
            object: parsed.object,
            stats: { sizeMm: parsed.sizeMm, triangles: parsed.triangles, meshCount: parsed.meshCount },
          };
        } else {
          normalised = normaliseObject(currentSource.object);
        }
      } catch (err) {
        if (!cancelled) {
          setSceneState({
            key: sourceIdentity,
            loading: false,
            error: err instanceof Error ? err.message : "We could not read this 3D model.",
            stats: null,
          });
        }
        return;
      }

      if (cancelled || !containerRef.current) return;

      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        setSceneState({
          key: sourceIdentity,
          loading: false,
          error:
            "3D preview needs WebGL graphics, which is turned off or unavailable in this browser. You can still save the file and read its details.",
          stats: null,
        });
        return;
      }

      const width = container.clientWidth || 600;
      const height = container.clientHeight || 380;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute("aria-label", "Interactive 3D model preview. Use the buttons below to reset view, rotate or toggle wireframe.");
      renderer.domElement.setAttribute("role", "img");
      renderer.domElement.dataset.testid = "three-canvas";
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const isLight = document.documentElement.getAttribute("data-theme") === "light";

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 5000);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.autoRotateSpeed = 1.6;
      controls.autoRotate = autoRotate;

      const hemi = new THREE.HemisphereLight(0xffffff, isLight ? 0x9aa8b8 : 0x334155, 2.1);
      const key = new THREE.DirectionalLight(0xffffff, 2.4);
      key.position.set(120, 200, 140);
      const fill = new THREE.DirectionalLight(0x7dd3fc, 0.9);
      fill.position.set(-140, 80, -100);
      scene.add(hemi, key, fill);

      // Apply consistent printable material to file-loaded meshes; keep vivid practice colours for generated groups.
      sceneTarget = normalised.object;
      normalised.object.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mat = new THREE.MeshStandardMaterial({
          color: currentSource.type === "file" ? (isLight ? 0x0d9488 : 0x2dd4bf) : (mesh.material as THREE.MeshStandardMaterial)?.color ?? new THREE.Color(0x2dd4bf),
          roughness: 0.48,
          metalness: 0.08,
          side: THREE.DoubleSide,
          wireframe,
        });
        mesh.material = mat;
        createdMaterials.push(mat);
      });
      scene.add(normalised.object);

      const maxDim = Math.max(normalised.stats.sizeMm.x, normalised.stats.sizeMm.y, normalised.stats.sizeMm.z, 20);
      const gridSize = Math.ceil((maxDim * 2.2) / 10) * 10;
      const grid = new THREE.GridHelper(gridSize, Math.min(40, Math.max(10, Math.round(gridSize / 10))), isLight ? 0x94a3b8 : 0x475569, isLight ? 0xd6dee7 : 0x26313d);
      grid.visible = showGrid;
      scene.add(grid);

      let bedHelper: THREE.LineSegments | null = null;
      if (isVerifiedPrinter(printerId)) {
        const bed = PRINTERS[printerId].specs.buildVolumeMm!;
        const boxGeom = new THREE.BoxGeometry(bed.x, bed.z, bed.y);
        const edges = new THREE.EdgesGeometry(boxGeom);
        boxGeom.dispose();
        const lineMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 });
        createdMaterials.push(lineMat);
        bedHelper = new THREE.LineSegments(edges, lineMat);
        bedHelper.position.set(0, bed.z / 2, 0);
        bedHelper.visible = showBedBounds;
        scene.add(bedHelper);
      }

      controlsRef.current = {
        controls,
        camera,
        targetObject: normalised.object,
        materials: createdMaterials,
        grid,
        bedHelper,
      };

      resetCamera();
      setSceneState({ key: sourceIdentity, loading: false, error: null, stats: normalised.stats });
      onParsedRef.current?.(normalised.stats);

      const renderLoop = () => {
        if (cancelled || !renderer) return;
        controls.update();
        renderer.render(scene, camera);
        frameId = window.requestAnimationFrame(renderLoop);
      };
      renderLoop();

      resizeObserver = new ResizeObserver(() => {
        if (!renderer || !containerRef.current) return;
        const w = containerRef.current.clientWidth;
        const h = containerRef.current.clientHeight;
        if (w === 0 || h === 0) return;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      });
      resizeObserver.observe(container);
    };

    void init();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      controlsRef.current?.controls.dispose();
      controlsRef.current = null;
      if (sceneTarget) disposeObject(sceneTarget);
      createdMaterials.forEach((m) => m.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
    // Rebuild scene only when source or printer changes; visual toggles use separate effects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceIdentity, printerId, resetCamera]);

  useEffect(() => {
    controlsRef.current?.materials.forEach((m) => {
      if (m instanceof THREE.MeshStandardMaterial) m.wireframe = wireframe;
    });
  }, [wireframe]);

  useEffect(() => {
    if (controlsRef.current) controlsRef.current.controls.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    if (controlsRef.current?.grid) controlsRef.current.grid.visible = showGrid;
  }, [showGrid]);

  useEffect(() => {
    if (controlsRef.current?.bedHelper) controlsRef.current.bedHelper.visible = showBedBounds;
  }, [showBedBounds]);

  const fit = stats ? fitsBuildVolume(printerId, stats.sizeMm) : null;

  return (
    <div className={`card overflow-hidden ${className}`} data-testid="model-viewer">
      <div className="relative h-[19rem] sm:h-[24rem] bg-bg">
        <div ref={containerRef} className="absolute inset-0 touch-none" />

        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-muted bg-bg/80" role="status">
            <Loader2 className="h-8 w-8 animate-spin text-accent" aria-hidden="true" />
            <p className="font-semibold">Reading 3D model…</p>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-6 bg-bg/95" role="alert">
            <div className="max-w-md text-center">
              <AlertCircle className="h-10 w-10 text-amber mx-auto mb-3" aria-hidden="true" />
              <p className="font-bold text-lg text-text">3D preview unavailable</p>
              <p className="mt-2 text-muted">{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && (
          <p className="absolute bottom-2.5 left-3 right-3 text-xs font-semibold text-muted pointer-events-none bg-bg/75 rounded-lg px-2.5 py-1.5 w-fit max-w-full">
            Drag to turn · Scroll / pinch to zoom · Right-drag to move
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 p-3 border-t border-border bg-surface">
        <button
          type="button"
          onClick={resetCamera}
          disabled={loading || Boolean(error)}
          className="btn btn-secondary !min-h-10 !py-1.5 !px-3 !text-sm"
        >
          <Scan className="h-4 w-4" aria-hidden="true" />
          Reset view
        </button>
        <button
          type="button"
          onClick={() => setWireframe((v) => !v)}
          disabled={loading || Boolean(error)}
          aria-pressed={wireframe}
          className={`btn !min-h-10 !py-1.5 !px-3 !text-sm ${wireframe ? "btn-primary" : "btn-secondary"}`}
        >
          <Box className="h-4 w-4" aria-hidden="true" />
          Wireframe {wireframe ? "on" : "off"}
        </button>
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          disabled={loading || Boolean(error)}
          aria-pressed={autoRotate}
          className={`btn !min-h-10 !py-1.5 !px-3 !text-sm ${autoRotate ? "btn-primary" : "btn-secondary"}`}
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          Spin {autoRotate ? "on" : "off"}
        </button>
        <button
          type="button"
          onClick={() => setShowGrid((v) => !v)}
          disabled={loading || Boolean(error)}
          aria-pressed={showGrid}
          className={`btn !min-h-10 !py-1.5 !px-3 !text-sm ${showGrid ? "btn-secondary !border-accent/50" : "btn-ghost"}`}
        >
          <Grid3X3 className="h-4 w-4" aria-hidden="true" />
          Grid
        </button>
        {isVerifiedPrinter(printerId) && (
          <button
            type="button"
            onClick={() => setShowBedBounds((v) => !v)}
            disabled={loading || Boolean(error)}
            aria-pressed={showBedBounds}
            className={`btn !min-h-10 !py-1.5 !px-3 !text-sm ${showBedBounds ? "btn-primary" : "btn-secondary"}`}
          >
            <Move3D className="h-4 w-4" aria-hidden="true" />
            Bed size box
          </button>
        )}
      </div>

      {showStats && (
        <div className="p-4 border-t border-border space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-elevated p-2.5">
              <span className="block text-xs font-bold uppercase tracking-wide text-muted">Width (X)</span>
              <span className="block text-lg font-extrabold text-text" data-testid="model-width">
                {stats ? `${stats.sizeMm.x} mm` : "—"}
              </span>
            </div>
            <div className="rounded-xl bg-elevated p-2.5">
              <span className="block text-xs font-bold uppercase tracking-wide text-muted">Depth (Y)</span>
              <span className="block text-lg font-extrabold text-text" data-testid="model-depth">
                {stats ? `${stats.sizeMm.y} mm` : "—"}
              </span>
            </div>
            <div className="rounded-xl bg-elevated p-2.5">
              <span className="block text-xs font-bold uppercase tracking-wide text-muted">Height (Z)</span>
              <span className="block text-lg font-extrabold text-text" data-testid="model-height">
                {stats ? `${stats.sizeMm.z} mm` : "—"}
              </span>
            </div>
          </div>
          {stats && (
            <p className="text-xs text-muted font-semibold">
              {stats.triangles.toLocaleString("en-GB")} triangles · {stats.meshCount} mesh{stats.meshCount === 1 ? "" : "es"} · Treated as millimetres (standard for STL/3MF)
            </p>
          )}
          {fit && (
            <div
              className={`rounded-xl border p-3 text-sm font-semibold ${
                fit.fits
                  ? fit.withBrimFits === false
                    ? "border-amber/50 bg-amber-soft text-amber"
                    : "border-success/40 bg-success-soft text-success"
                  : "border-rose/50 bg-rose-soft text-rose"
              }`}
              data-testid="bed-fit-result"
            >
              {fit.reason}
            </div>
          )}
          {!printerId && stats && (
            <p className="text-xs text-muted">
              Identify your printer on the My Printer page to check whether this model fits its bed.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
