import { DIRS, type Cell, type PlacedRoom, type RoomDef } from './types';
import { drawDraftOptions, getRoomDef } from './rooms';
import { EventEmitter } from './EventEmitter';

export const COLS = 5;
export const ROWS = 6;
export const WIN_ROW = 0;
export const ENTRANCE_ROW = ROWS - 1;
export const ENTRANCE_COL = Math.floor(COLS / 2);
export const START_STEPS = 10;

const BEST_KEY = 'bp_best_rooms';

export type GameStatus = 'playing' | 'won' | 'lost';

export class GameState extends EventEmitter {
  cells: (PlacedRoom | null)[][] = [];
  steps = START_STEPS;
  keys = 0;
  gems = 0;
  roomsExplored = 0;
  day = 1;
  status: GameStatus = 'playing';
  draftCell: Cell | null = null;
  draftOptions: RoomDef[] | null = null;
  bestRooms = Number(localStorage.getItem(BEST_KEY) ?? 0);

  constructor() {
    super();
    this.setupGrid();
  }

  private setupGrid() {
    this.cells = Array.from({ length: ROWS }, () => Array<PlacedRoom | null>(COLS).fill(null));
    this.cells[ENTRANCE_ROW][ENTRANCE_COL] = { defId: 'entrance', row: ENTRANCE_ROW, col: ENTRANCE_COL };
  }

  startNewDay() {
    this.day += 1;
    this.steps = START_STEPS;
    this.keys = 0;
    this.gems = 0;
    this.roomsExplored = 0;
    this.status = 'playing';
    this.draftCell = null;
    this.draftOptions = null;
    this.setupGrid();
    this.emit('changed');
  }

  inBounds(row: number, col: number) {
    return row >= 0 && row < ROWS && col >= 0 && col < COLS;
  }

  isExpandable(row: number, col: number): boolean {
    if (this.cells[row][col] !== null) return false;
    for (const dir of Object.values(DIRS)) {
      const nr = row + dir.dy;
      const nc = col + dir.dx;
      if (!this.inBounds(nr, nc)) continue;
      const neighbor = this.cells[nr][nc];
      if (!neighbor) continue;
      if (neighbor.defId === 'entrance') return true;
      const def = getRoomDef(neighbor.defId);
      if (!def.isDeadEnd) return true;
    }
    return false;
  }

  getExpandableCells(): Cell[] {
    const out: Cell[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (this.isExpandable(r, c)) out.push({ row: r, col: c });
      }
    }
    return out;
  }

  startDraft(row: number, col: number) {
    if (this.status !== 'playing') return;
    if (this.steps <= 0) return;
    if (!this.isExpandable(row, col)) return;
    this.draftCell = { row, col };
    this.draftOptions = drawDraftOptions(row === WIN_ROW);
    this.emit('changed');
  }

  cancelDraft() {
    this.draftCell = null;
    this.draftOptions = null;
    this.emit('changed');
  }

  rerollDraft() {
    if (!this.draftCell || this.gems < 1) return;
    this.gems -= 1;
    this.draftOptions = drawDraftOptions(this.draftCell.row === WIN_ROW);
    this.emit('changed');
  }

  canAfford(def: RoomDef): boolean {
    if (def.requiresKey && this.keys < (def.cost.keys ?? 1)) return false;
    if ((def.cost.gems ?? 0) > this.gems) return false;
    return true;
  }

  pickRoom(defId: string) {
    if (!this.draftCell || !this.draftOptions) return;
    const def = this.draftOptions.find((r) => r.id === defId);
    if (!def) return;
    if (!this.canAfford(def)) return;

    const { row, col } = this.draftCell;
    this.steps -= def.cost.steps ?? 0;
    this.keys -= def.cost.keys ?? 0;
    this.gems -= def.cost.gems ?? 0;
    this.steps += def.reward.steps ?? 0;
    this.keys += def.reward.keys ?? 0;
    this.gems += def.reward.gems ?? 0;
    if (this.steps < 0) this.steps = 0;

    this.cells[row][col] = { defId: def.id, row, col };
    this.roomsExplored += 1;
    this.draftCell = null;
    this.draftOptions = null;

    if (def.isGoal) {
      this.status = 'won';
      this.updateBest();
    } else if (this.steps <= 0 || this.getExpandableCells().length === 0) {
      this.status = 'lost';
      this.updateBest();
    }

    this.emit('changed');
  }

  private updateBest() {
    if (this.roomsExplored > this.bestRooms) {
      this.bestRooms = this.roomsExplored;
      localStorage.setItem(BEST_KEY, String(this.bestRooms));
    }
  }
}
