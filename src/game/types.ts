export type Direction = 'N' | 'S' | 'E' | 'W';

export const DIRS: Record<Direction, { dx: number; dy: number }> = {
  N: { dx: 0, dy: -1 },
  S: { dx: 0, dy: 1 },
  E: { dx: 1, dy: 0 },
  W: { dx: -1, dy: 0 },
};

export interface RoomCost {
  steps?: number;
  keys?: number;
  gems?: number;
}

export interface RoomReward {
  steps?: number;
  keys?: number;
  gems?: number;
}

export interface RoomDef {
  id: string;
  name: string;
  emoji: string;
  description: string;
  weight: number;
  cost: RoomCost;
  reward: RoomReward;
  isDeadEnd?: boolean;
  isGoal?: boolean;
  requiresKey?: boolean;
  color: number;
}

export interface PlacedRoom {
  defId: string;
  row: number;
  col: number;
}

export interface Cell {
  row: number;
  col: number;
}
