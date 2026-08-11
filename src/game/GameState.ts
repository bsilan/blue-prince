import { DIRS, type Cell, type PlacedRoom, type RoomDef } from './types';
import { drawDraftOptions, getRoomDef } from './rooms';
import { EventEmitter } from './EventEmitter';
import type { MapDef } from './maps';
import { recordAttempt, getMapProgress } from './progress';

export const WIN_ROW = 0;

export type GameStatus = 'playing' | 'won' | 'lost';

export class GameState extends EventEmitter {
  map: MapDef;
  rows: number;
  cols: number;
  entranceRow: number;
  entranceCol: number;

  cells: (PlacedRoom | null)[][] = [];
  steps = 0;
  keys = 0;
  gems = 0;
  roomsExplored = 0;
  attempt = 1;
  status: GameStatus = 'playing';
  draftCell: Cell | null = null;
  draftOptions: RoomDef[] | null = null;
  lastPlacedCell: Cell | null = null;
  bestRooms = 0;

  constructor(map: MapDef) {
    super();
    this.map = map;
    this.rows = map.rows;
    this.cols = map.cols;
    this.entranceRow = map.rows - 1;
    this.entranceCol = Math.floor(map.cols / 2);
    this.bestRooms = getMapProgress(map.id).bestRooms;
    this.steps = map.startSteps;
    this.setupGrid();
  }

  private setupGrid() {
    this.cells = Array.from({ length: this.rows }, () => Array<PlacedRoom | null>(this.cols).fill(null));
    this.cells[this.entranceRow][this.entranceCol] = {
      defId: 'entrance',
      row: this.entranceRow,
      col: this.entranceCol,
    };
    this.lastPlacedCell = { row: this.entranceRow, col: this.entranceCol };
  }

  retry() {
    this.attempt += 1;
    this.steps = this.map.startSteps;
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
    return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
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
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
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
    this.lastPlacedCell = { row, col };
    this.draftCell = null;
    this.draftOptions = null;

    if (def.isGoal) {
      this.status = 'won';
      this.finishAttempt();
    } else if (this.steps <= 0 || this.getExpandableCells().length === 0) {
      this.status = 'lost';
      this.finishAttempt();
    }

    this.emit('changed');
  }

  private finishAttempt() {
    recordAttempt(this.map.id, this.roomsExplored, this.status === 'won');
    this.bestRooms = Math.max(this.bestRooms, this.roomsExplored);
  }
}
