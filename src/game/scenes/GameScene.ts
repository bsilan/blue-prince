import Phaser from 'phaser';
import { GameState, COLS, ROWS, ENTRANCE_ROW, ENTRANCE_COL, WIN_ROW } from '../GameState';
import { getRoomDef } from '../rooms';

const CELL = 64;
const GAP = 6;
const PADDING_TOP = 20;

export class GameScene extends Phaser.Scene {
  private state!: GameState;
  private gridLayer!: Phaser.GameObjects.Container;

  constructor() {
    super('GameScene');
  }

  init(data: { state: GameState }) {
    this.state = data.state;
  }

  create() {
    const width = COLS * CELL + (COLS - 1) * GAP;
    this.gridLayer = this.add.container(
      (this.scale.width - width) / 2,
      PADDING_TOP,
    );
    this.drawGrid();
    this.state.on('changed', () => this.drawGrid());
  }

  private cellPos(row: number, col: number) {
    return {
      x: col * (CELL + GAP) + CELL / 2,
      y: row * (CELL + GAP) + CELL / 2,
    };
  }

  private drawGrid() {
    this.gridLayer.removeAll(true);

    // Win row highlight backdrop
    for (let c = 0; c < COLS; c++) {
      const pos = this.cellPos(WIN_ROW, c);
      const glow = this.add.rectangle(pos.x, pos.y, CELL + 8, CELL + 8, 0xd4af37, 0.12);
      this.gridLayer.add(glow);
    }

    const expandable = new Set(this.state.getExpandableCells().map((c) => `${c.row},${c.col}`));

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const pos = this.cellPos(r, c);
        const placed = this.state.cells[r][c];
        const isExpandable = expandable.has(`${r},${c}`) && this.state.status === 'playing';

        if (placed) {
          const def = getRoomDef(placed.defId);
          const rect = this.add.rectangle(pos.x, pos.y, CELL, CELL, def.color, 1).setStrokeStyle(2, 0x1d1d2b);
          this.gridLayer.add(rect);
          const label = this.add
            .text(pos.x, pos.y, def.emoji, { fontSize: '26px' })
            .setOrigin(0.5);
          this.gridLayer.add(label);
          if (r === ENTRANCE_ROW && c === ENTRANCE_COL) {
            const tag = this.add
              .text(pos.x, pos.y + CELL / 2 - 10, 'BAŞLANGIÇ', { fontSize: '8px', color: '#ffffff' })
              .setOrigin(0.5);
            this.gridLayer.add(tag);
          }
        } else {
          const fillColor = isExpandable ? 0x3a3a55 : 0x1c1c28;
          const rect = this.add
            .rectangle(pos.x, pos.y, CELL, CELL, fillColor, 1)
            .setStrokeStyle(isExpandable ? 2 : 1, isExpandable ? 0xf4a261 : 0x2c2c3c);
          this.gridLayer.add(rect);

          if (isExpandable) {
            const plus = this.add.text(pos.x, pos.y, '+', { fontSize: '24px', color: '#f4a261' }).setOrigin(0.5);
            this.gridLayer.add(plus);
            rect.setInteractive({ useHandCursor: true });
            rect.on('pointerdown', () => this.state.startDraft(r, c));
          }
        }
      }
    }
  }
}
