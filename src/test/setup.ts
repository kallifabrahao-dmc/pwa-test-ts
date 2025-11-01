import { vi } from "vitest";

// Mock do Service Worker
const mockShowNotification = vi.fn();
const mockPostMessage = vi.fn();

Object.defineProperty(navigator, "serviceWorker", {
  value: {
    ready: Promise.resolve({
      showNotification: mockShowNotification,
      active: {
        postMessage: mockPostMessage,
      },
    }),
  },
  writable: true,
  configurable: true,
});

// Mock do Notification
if (typeof globalThis.Notification === "undefined") {
  (globalThis as any).Notification = class Notification {
    static permission = "granted";
    static requestPermission = vi.fn(() => Promise.resolve("granted"));
    constructor() {}
  };
} else {
  (globalThis.Notification as any).permission = "granted";
  (globalThis.Notification as any).requestPermission = vi.fn(() =>
    Promise.resolve("granted")
  );
}

// Mock do localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value.toString();
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(globalThis, "localStorage", {
  value: localStorageMock,
  writable: true,
  configurable: true,
});

// Mock do window.addEventListener
if (typeof globalThis.addEventListener === "undefined") {
  (globalThis as any).addEventListener = vi.fn();
}
if (typeof window !== "undefined" && typeof window.addEventListener === "undefined") {
  (window as any).addEventListener = vi.fn();
}

// Mock do fetch
globalThis.fetch = vi.fn() as any;

// Mock do navigator.onLine
Object.defineProperty(navigator, "onLine", {
  writable: true,
  configurable: true,
  value: true,
});

// Mock do alert
globalThis.alert = vi.fn();

// Mock do FileReader
(globalThis as any).FileReader = class FileReader {
  onload: ((event: ProgressEvent<EventTarget>) => void) | null = null;
  readAsDataURL(_file: Blob | File) {
    if (this.onload) {
      const event = {
        target: {
          result: "data:image/png;base64,mock-image-data",
        },
      } as unknown as ProgressEvent<EventTarget>;
      this.onload(event);
    }
  }
};

// Mock do MediaStream e getUserMedia
const mockTrack = {
  stop: vi.fn(),
};
const mockStream = {
  getTracks: () => [mockTrack],
};
Object.defineProperty(navigator, "mediaDevices", {
  value: {
    getUserMedia: vi.fn(() => Promise.resolve(mockStream)),
  },
  writable: true,
  configurable: true,
});

