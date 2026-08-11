import type { RoomDef } from './types';

export const ROOM_DEFS: RoomDef[] = [
  {
    id: 'hallway',
    name: 'Koridor',
    emoji: '🚪',
    description: 'Sıradan bir geçiş odası.',
    weight: 5,
    cost: { steps: 1 },
    reward: {},
    color: 0x8d99ae,
  },
  {
    id: 'bedroom',
    name: 'Yatak Odası',
    emoji: '🛏️',
    description: 'Dinlendirici. Girişi hemen hemen bedavaya getirir.',
    weight: 4,
    cost: { steps: 1 },
    reward: { steps: 1 },
    color: 0x9d8189,
  },
  {
    id: 'kitchen',
    name: 'Mutfak',
    emoji: '🍳',
    description: 'Raflarda birkaç mücevher parlıyor.',
    weight: 3,
    cost: { steps: 1 },
    reward: { gems: 2 },
    color: 0xf4a261,
  },
  {
    id: 'library',
    name: 'Kütüphane',
    emoji: '📚',
    description: 'Tozlu kitapların arasında bir anahtar buldun.',
    weight: 3,
    cost: { steps: 1 },
    reward: { keys: 1 },
    color: 0x6d597a,
  },
  {
    id: 'vault',
    name: 'Kasa Odası',
    emoji: '💎',
    description: 'Kilitli. Açmak için 1 anahtar gerekir, karşılığında bol mücevher verir.',
    weight: 2,
    cost: { steps: 1, keys: 1 },
    reward: { gems: 5 },
    requiresKey: true,
    color: 0xe9c46a,
  },
  {
    id: 'deadend',
    name: 'Çıkmaz Sokak',
    emoji: '🧱',
    description: 'Buradan öteye yol yok, ama biraz dinlenip adım kazanabilirsin.',
    weight: 3,
    cost: { steps: 1 },
    reward: { steps: 3 },
    isDeadEnd: true,
    color: 0x6b705c,
  },
  {
    id: 'secret',
    name: 'Gizli Geçit',
    emoji: '🕳️',
    description: 'Adım harcamadan geçebileceğin gizli bir koridor.',
    weight: 2,
    cost: { steps: 0 },
    reward: {},
    color: 0x264653,
  },
  {
    id: 'storage',
    name: 'Erzak Odası',
    emoji: '📦',
    description: 'Yol için erzak topladın.',
    weight: 4,
    cost: { steps: 1 },
    reward: { steps: 2 },
    color: 0xa68a64,
  },
  {
    id: 'garden',
    name: 'Bahçe',
    emoji: '🌿',
    description: 'Ferahlatıcı bir mola, adımların tazelendi.',
    weight: 3,
    cost: { steps: 1 },
    reward: { steps: 2 },
    color: 0x588157,
  },
  {
    id: 'antechamber',
    name: 'Kemer Odası',
    emoji: '👑',
    description: 'Malikanenin sırrı burada gizli. Buraya ulaşırsan günü kazanırsın!',
    weight: 0,
    cost: { steps: 1 },
    reward: {},
    isGoal: true,
    color: 0xd4af37,
  },
];

export const ENTRANCE_DEF: RoomDef = {
  id: 'entrance',
  name: 'Giriş Salonu',
  emoji: '🏛️',
  description: 'Her günün başladığı yer.',
  weight: 0,
  cost: {},
  reward: {},
  color: 0x457b9d,
};

export function getRoomDef(id: string): RoomDef {
  const def = id === 'entrance' ? ENTRANCE_DEF : ROOM_DEFS.find((r) => r.id === id);
  if (!def) throw new Error(`Bilinmeyen oda: ${id}`);
  return def;
}

function weightedPick(pool: RoomDef[], exclude: Set<string>): RoomDef {
  const candidates = pool.filter((r) => !exclude.has(r.id) && r.weight > 0);
  const total = candidates.reduce((sum, r) => sum + r.weight, 0);
  let roll = Math.random() * total;
  for (const r of candidates) {
    roll -= r.weight;
    if (roll <= 0) return r;
  }
  return candidates[candidates.length - 1];
}

export function drawDraftOptions(isWinRow: boolean): RoomDef[] {
  const pool = ROOM_DEFS.filter((r) => !r.isGoal);
  const chosen: RoomDef[] = [];
  const used = new Set<string>();
  while (chosen.length < 3) {
    const pick = weightedPick(pool, used);
    used.add(pick.id);
    chosen.push(pick);
  }
  if (isWinRow) {
    const antechamber = ROOM_DEFS.find((r) => r.isGoal)!;
    chosen[chosen.length - 1] = antechamber;
  }
  return chosen;
}
