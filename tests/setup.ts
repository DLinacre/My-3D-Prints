import "@testing-library/jest-dom/vitest";
import "fake-indexeddb/auto";
import { Blob as NodeBlob, File as NodeFile } from "node:buffer";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import { __resetDatabaseForTests } from "@/lib/db";

// jsdom's Blob lacks .arrayBuffer()/.text(); Node 22's native Blob/File support both and structuredClone.
Object.defineProperty(globalThis, "Blob", { value: NodeBlob, writable: true, configurable: true });
Object.defineProperty(globalThis, "File", { value: NodeFile, writable: true, configurable: true });

if (!window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = vi.fn();
}

beforeEach(() => {
  __resetDatabaseForTests();
  Object.defineProperty(globalThis, "indexedDB", {
    value: new IDBFactory(),
    writable: true,
    configurable: true,
  });
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  __resetDatabaseForTests();
});
