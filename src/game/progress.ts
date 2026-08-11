import { MAPS } from './maps';

interface MapProgress {
  completed: boolean;
  bestRooms: number;
}

type ProgressStore = Record<string, MapProgress>;

const KEY = 'bp_progress_v1';

function load(): ProgressStore {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as ProgressStore;
  } catch {
    // ignore corrupt storage
  }
  return {};
}

function save(store: ProgressStore) {
  localStorage.setItem(KEY, JSON.stringify(store));
}

export function getMapProgress(mapId: string): MapProgress {
  const store = load();
  return store[mapId] ?? { completed: false, bestRooms: 0 };
}

export function isMapUnlocked(mapId: string): boolean {
  const index = MAPS.findIndex((m) => m.id === mapId);
  if (index <= 0) return true;
  const previous = MAPS[index - 1];
  return getMapProgress(previous.id).completed;
}

export function recordAttempt(mapId: string, roomsExplored: number, won: boolean) {
  const store = load();
  const current = store[mapId] ?? { completed: false, bestRooms: 0 };
  store[mapId] = {
    completed: current.completed || won,
    bestRooms: Math.max(current.bestRooms, roomsExplored),
  };
  save(store);
}
