import Phaser from 'phaser';
import './style.css';
import { GameState } from './game/GameState';
import { GameScene, GAME_W, GAME_H } from './game/scenes/GameScene';
import { MAPS, type MapDef } from './game/maps';
import { isMapUnlocked, getMapProgress } from './game/progress';

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <div id="screen-select" class="screen">
    <header id="select-header">
      <h1>Malikane</h1>
      <p>Bir harita seç ve odaları keşfetmeye başla.</p>
    </header>
    <div id="map-list"></div>
  </div>

  <div id="screen-game" class="screen hidden">
    <div id="hud">
      <button id="back-to-maps" class="hud-back">←</button>
      <div class="hud-item"><span class="hud-icon">🔁</span><span id="hud-attempt">1</span></div>
      <div class="hud-item"><span class="hud-icon">👣</span><span id="hud-steps">0</span></div>
      <div class="hud-item"><span class="hud-icon">🔑</span><span id="hud-keys">0</span></div>
      <div class="hud-item"><span class="hud-icon">💎</span><span id="hud-gems">0</span></div>
    </div>
    <div id="game-container"></div>
    <p id="hint"></p>
  </div>

  <div id="draft-overlay" class="hidden">
    <div id="draft-panel">
      <h2>Bir oda seç</h2>
      <div id="draft-cards"></div>
      <div id="draft-actions">
        <button id="draft-reroll">💎 1 mücevher ile yeniden çek</button>
        <button id="draft-cancel">Vazgeç</button>
      </div>
    </div>
  </div>

  <div id="end-overlay" class="hidden">
    <div id="end-panel">
      <h2 id="end-title"></h2>
      <p id="end-stats"></p>
      <div id="end-actions">
        <button id="end-retry">Tekrar Dene</button>
        <button id="end-next" class="hidden">Sonraki Harita</button>
        <button id="end-maps">Haritalar</button>
      </div>
    </div>
  </div>
`;

const screenSelect = document.querySelector<HTMLDivElement>('#screen-select')!;
const screenGame = document.querySelector<HTMLDivElement>('#screen-game')!;
const mapList = document.querySelector<HTMLDivElement>('#map-list')!;
const backToMaps = document.querySelector<HTMLButtonElement>('#back-to-maps')!;

const hudAttempt = document.querySelector<HTMLSpanElement>('#hud-attempt')!;
const hudSteps = document.querySelector<HTMLSpanElement>('#hud-steps')!;
const hudKeys = document.querySelector<HTMLSpanElement>('#hud-keys')!;
const hudGems = document.querySelector<HTMLSpanElement>('#hud-gems')!;
const hint = document.querySelector<HTMLParagraphElement>('#hint')!;

const draftOverlay = document.querySelector<HTMLDivElement>('#draft-overlay')!;
const draftCards = document.querySelector<HTMLDivElement>('#draft-cards')!;
const draftReroll = document.querySelector<HTMLButtonElement>('#draft-reroll')!;
const draftCancel = document.querySelector<HTMLButtonElement>('#draft-cancel')!;

const endOverlay = document.querySelector<HTMLDivElement>('#end-overlay')!;
const endTitle = document.querySelector<HTMLHeadingElement>('#end-title')!;
const endStats = document.querySelector<HTMLParagraphElement>('#end-stats')!;
const endRetry = document.querySelector<HTMLButtonElement>('#end-retry')!;
const endNext = document.querySelector<HTMLButtonElement>('#end-next')!;
const endMaps = document.querySelector<HTMLButtonElement>('#end-maps')!;

let game: Phaser.Game | null = null;
let state: GameState | null = null;

function renderMapList() {
  mapList.innerHTML = '';
  MAPS.forEach((map) => {
    const unlocked = isMapUnlocked(map.id);
    const progress = getMapProgress(map.id);
    const card = document.createElement('button');
    card.className = 'map-card' + (unlocked ? '' : ' locked');
    card.disabled = !unlocked;
    card.style.setProperty('--map-accent', map.theme.accentCss);
    card.innerHTML = `
      <div class="map-icon">${unlocked ? map.icon : '🔒'}</div>
      <div class="map-info">
        <div class="map-name">${map.name}</div>
        <div class="map-subtitle">${unlocked ? map.subtitle : 'Önceki haritayı tamamla'}</div>
        ${progress.bestRooms > 0 ? `<div class="map-best">En iyi: ${progress.bestRooms} oda${progress.completed ? ' · Tamamlandı ✓' : ''}</div>` : ''}
      </div>
    `;
    if (unlocked) card.addEventListener('click', () => startMap(map));
    mapList.appendChild(card);
  });
}

function showSelectScreen() {
  screenGame.classList.add('hidden');
  screenSelect.classList.remove('hidden');
  document.documentElement.style.setProperty('--accent', '#f4a261');
  renderMapList();
}

function startMap(map: MapDef) {
  state = new GameState(map);
  document.documentElement.style.setProperty('--accent', map.theme.accentCss);

  screenSelect.classList.add('hidden');
  screenGame.classList.remove('hidden');

  if (game) {
    if (game.scene.getScene('GameScene')) game.scene.remove('GameScene');
    game.scale.refresh();
  } else {
    game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: GAME_W,
      height: GAME_H,
      backgroundColor: '#14141f',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    });
  }
  game.scene.add('GameScene', GameScene, true, { state });

  state.on('changed', render);
  render();
}

backToMaps.addEventListener('click', showSelectScreen);
draftReroll.addEventListener('click', () => state?.rerollDraft());
draftCancel.addEventListener('click', () => state?.cancelDraft());
endRetry.addEventListener('click', () => state?.retry());
endMaps.addEventListener('click', showSelectScreen);
endNext.addEventListener('click', () => {
  if (!state) return;
  const idx = MAPS.findIndex((m) => m.id === state!.map.id);
  const next = MAPS[idx + 1];
  if (next) startMap(next);
});

function costRewardText(costOrReward: { steps?: number; keys?: number; gems?: number }, sign: '' | '-'): string {
  const parts: string[] = [];
  if (costOrReward.steps) parts.push(`${sign}${costOrReward.steps}👣`);
  if (costOrReward.keys) parts.push(`${sign}${costOrReward.keys}🔑`);
  if (costOrReward.gems) parts.push(`${sign}${costOrReward.gems}💎`);
  return parts.join(' ');
}

function render() {
  if (!state) return;
  hudAttempt.textContent = `Deneme ${state.attempt}`;
  hudSteps.textContent = String(state.steps);
  hudKeys.textContent = String(state.keys);
  hudGems.textContent = String(state.gems);

  const expandable = state.status === 'playing' ? state.getExpandableCells().length : 0;
  hint.textContent =
    state.status === 'playing'
      ? expandable > 0
        ? 'Genişleyebileceğin bir hücreye dokun ve bir oda seç.'
        : 'Daha fazla genişleyecek yer kalmadı.'
      : '';

  if (state.draftCell && state.draftOptions) {
    draftOverlay.classList.remove('hidden');
    draftCards.innerHTML = '';
    for (const def of state.draftOptions) {
      const affordable = state.canAfford(def);
      const card = document.createElement('button');
      card.className = 'draft-card' + (affordable ? '' : ' disabled');
      card.disabled = !affordable;
      const costStr = costRewardText(def.cost, '-');
      const rewardStr = costRewardText(def.reward, '');
      card.innerHTML = `
        <div class="card-emoji">${def.emoji}</div>
        <div class="card-name">${def.name}</div>
        <div class="card-desc">${def.description}</div>
        <div class="card-numbers">
          ${costStr ? `<span class="cost">${costStr}</span>` : ''}
          ${rewardStr ? `<span class="reward">+${rewardStr.replace(/^\+/, '')}</span>` : ''}
        </div>
        ${def.requiresKey && state.keys < 1 ? '<div class="locked">🔒 Anahtar gerekli</div>' : ''}
      `;
      card.addEventListener('click', () => state?.pickRoom(def.id));
      draftCards.appendChild(card);
    }
    draftReroll.disabled = state.gems < 1;
  } else {
    draftOverlay.classList.add('hidden');
  }

  if (state.status !== 'playing') {
    endOverlay.classList.remove('hidden');
    endTitle.textContent = state.status === 'won' ? `🎉 ${state.map.name} tamamlandı!` : '⌛ Adımların bitti';
    endStats.textContent = `${state.roomsExplored} oda keşfettin · ${state.gems} mücevher topladın · En iyi: ${state.bestRooms} oda`;

    const idx = MAPS.findIndex((m) => m.id === state!.map.id);
    const hasNext = state.status === 'won' && idx >= 0 && idx < MAPS.length - 1;
    endNext.classList.toggle('hidden', !hasNext);
  } else {
    endOverlay.classList.add('hidden');
  }
}

showSelectScreen();
