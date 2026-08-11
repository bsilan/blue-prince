import Phaser from 'phaser';
import { GameState, WIN_ROW } from '../GameState';
import { getRoomDef } from '../rooms';

const CELL = 64;
const GAP = 6;
const PAD_TOP = 20;
const MAX_ROWS = 6;
const MAX_COLS = 5;
export const GAME_W = MAX_COLS * CELL + (MAX_COLS - 1) * GAP;
export const GAME_H = MAX_ROWS * CELL + (MAX_ROWS - 1) * GAP + PAD_TOP + 20;

// deterministic tiny PRNG so decorative motifs don't reshuffle on every redraw
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class GameScene extends Phaser.Scene {
  private state!: GameState;
  private backdropLayer!: Phaser.GameObjects.Container;
  private gridLayer!: Phaser.GameObjects.Container;
  private hero!: Phaser.GameObjects.Container;
  private heroBobber!: Phaser.GameObjects.Container;
  private gridOriginX = 0;
  private gridOriginY = 0;

  constructor() {
    super('GameScene');
  }

  init(data: { state: GameState }) {
    this.state = data.state;
  }

  create() {
    const width = this.state.cols * CELL + (this.state.cols - 1) * GAP;
    const height = this.state.rows * CELL + (this.state.rows - 1) * GAP;
    this.gridOriginX = (GAME_W - width) / 2;
    this.gridOriginY = PAD_TOP + (MAX_ROWS * CELL + (MAX_ROWS - 1) * GAP - height) / 2;

    this.backdropLayer = this.add.container(0, 0);
    this.gridLayer = this.add.container(this.gridOriginX, this.gridOriginY);

    this.drawBackdrop();
    this.drawGrid();

    this.hero = this.add.container(0, 0);
    this.drawHero();
    this.positionHero(true);

    this.state.on('changed', () => {
      this.drawGrid();
      this.positionHero(false);
    });

    this.tweens.add({
      targets: this.heroBobber,
      y: -3,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private cellPos(row: number, col: number) {
    return {
      x: col * (CELL + GAP) + CELL / 2,
      y: row * (CELL + GAP) + CELL / 2,
    };
  }

  private drawBackdrop() {
    const theme = this.state.map.theme;
    const g = this.add.graphics();
    g.fillGradientStyle(theme.bgTop, theme.bgTop, theme.bgBottom, theme.bgBottom, 1);
    g.fillRect(0, 0, GAME_W, GAME_H);
    this.backdropLayer.add(g);

    const rng = mulberry32(this.hashSeed(this.state.map.id));
    const deco = this.add.graphics();
    deco.fillStyle(theme.accent, 0.12);
    for (let i = 0; i < 26; i++) {
      const x = rng() * GAME_W;
      const y = rng() * GAME_H;
      const s = 3 + rng() * 5;
      if (theme.motif === 'leaf') {
        deco.fillEllipse(x, y, s * 1.8, s);
      } else if (theme.motif === 'snow') {
        deco.fillCircle(x, y, s * 0.6);
      } else {
        deco.lineStyle(2, theme.accent, 0.12);
        deco.beginPath();
        deco.moveTo(x, y);
        deco.lineTo(x + s, y + s * 1.4);
        deco.strokePath();
      }
    }
    this.backdropLayer.add(deco);
  }

  private hashSeed(str: string) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (Math.imul(h, 31) + str.charCodeAt(i)) | 0;
    return h;
  }

  private drawHero() {
    const shadow = this.add.ellipse(0, 20, 26, 8, 0x000000, 0.25);
    this.hero.add(shadow);

    this.heroBobber = this.add.container(0, 0);
    const body = this.add.circle(0, 0, 15, 0xffe0b2);
    body.setStrokeStyle(2.5, 0x6d4c41);
    const eyeL = this.add.circle(-5, -2, 2.2, 0x3e2723);
    const eyeR = this.add.circle(5, -2, 2.2, 0x3e2723);
    const cheekL = this.add.circle(-8, 4, 2.5, 0xffab91, 0.6);
    const cheekR = this.add.circle(8, 4, 2.5, 0xffab91, 0.6);
    this.heroBobber.add([body, cheekL, cheekR, eyeL, eyeR]);

    this.hero.add(this.heroBobber);
    this.hero.setDepth(50);
  }

  private positionHero(instant: boolean) {
    const cell = this.state.lastPlacedCell ?? { row: this.state.entranceRow, col: this.state.entranceCol };
    const pos = this.cellPos(cell.row, cell.col);
    const x = this.gridOriginX + pos.x;
    const y = this.gridOriginY + pos.y + 6;
    if (instant) {
      this.hero.setPosition(x, y);
    } else {
      this.tweens.add({ targets: this.hero, x, y, duration: 260, ease: 'Quad.easeOut' });
    }
  }

  private drawGrid() {
    this.gridLayer.removeAll(true);
    const theme = this.state.map.theme;
    const expandable = new Set(this.state.getExpandableCells().map((c) => `${c.row},${c.col}`));

    // win-row highlight backdrop
    for (let c = 0; c < this.state.cols; c++) {
      const pos = this.cellPos(WIN_ROW, c);
      const glow = this.add.rectangle(pos.x, pos.y, CELL + 10, CELL + 10, 0xd4af37, 0.1);
      this.gridLayer.add(glow);
    }

    for (let r = 0; r < this.state.rows; r++) {
      for (let c = 0; c < this.state.cols; c++) {
        const pos = this.cellPos(r, c);
        const floorColor = (r + c) % 2 === 0 ? theme.floorA : theme.floorB;
        const floor = this.add.rectangle(pos.x, pos.y, CELL, CELL, floorColor, 1);
        this.gridLayer.add(floor);

        const placed = this.state.cells[r][c];
        const isExpandable = expandable.has(`${r},${c}`) && this.state.status === 'playing';

        if (placed) {
          this.drawRoomTile(pos.x, pos.y, placed.defId, r === this.state.entranceRow && c === this.state.entranceCol);
        } else if (isExpandable) {
          this.drawExpandableTile(pos.x, pos.y, theme.accent, r, c);
        } else {
          const dim = this.add.rectangle(pos.x, pos.y, CELL, CELL, 0x000000, 0.28);
          this.gridLayer.add(dim);
        }
      }
    }
  }

  private drawRoomTile(x: number, y: number, defId: string, isEntrance: boolean) {
    const def = getRoomDef(defId);
    const g = this.add.graphics();
    const w = CELL - 6;
    const h = CELL - 6;
    const r = 12;

    g.fillStyle(0x000000, 0.25);
    g.fillRoundedRect(x - w / 2 + 2, y - h / 2 + 4, w, h, r);

    g.fillStyle(def.color, 1);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, r);

    g.fillStyle(0xffffff, 0.14);
    g.fillRoundedRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h * 0.4, r * 0.6);

    g.lineStyle(2.5, 0xffffff, 0.5);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, r);
    this.gridLayer.add(g);

    const badge = this.add.circle(x, y - 2, 16, 0xffffff, 0.18);
    this.gridLayer.add(badge);
    const label = this.add.text(x, y - 2, def.emoji, { fontSize: '24px' }).setOrigin(0.5);
    this.gridLayer.add(label);

    if (isEntrance) {
      const tag = this.add
        .text(x, y + h / 2 - 8, 'BAŞLANGIÇ', { fontSize: '7px', color: '#ffffff', fontStyle: 'bold' })
        .setOrigin(0.5);
      this.gridLayer.add(tag);
    }
  }

  private drawExpandableTile(x: number, y: number, accent: number, row: number, col: number) {
    const g = this.add.graphics();
    const w = CELL - 8;
    const h = CELL - 8;
    g.lineStyle(2.5, accent, 0.9);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 12);
    g.fillStyle(accent, 0.12);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 12);
    this.gridLayer.add(g);

    const plus = this.add.text(x, y, '+', { fontSize: '26px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
    this.gridLayer.add(plus);

    this.tweens.add({
      targets: [g, plus],
      scale: { from: 1, to: 1.08 },
      duration: 620,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const hit = this.add.rectangle(x, y, CELL, CELL, 0x000000, 0).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => this.state.startDraft(row, col));
    this.gridLayer.add(hit);
  }
}
