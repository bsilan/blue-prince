import Phaser from 'phaser';
import './style.css';
import { GameState, START_STEPS } from './game/GameState';
import { GameScene } from './game/scenes/GameScene';

const state = new GameState();

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <div id="hud">
    <div class="hud-item"><span class="hud-icon">🗓️</span><span id="hud-day">Gün 1</span></div>
    <div class="hud-item"><span class="hud-icon">👣</span><span id="hud-steps">${START_STEPS}</span></div>
    <div class="hud-item"><span class="hud-icon">🔑</span><span id="hud-keys">0</span></div>
    <div class="hud-item"><span class="hud-icon">💎</span><span id="hud-gems">0</span></div>
    <div class="hud-item hud-best"><span class="hud-icon">🏆</span><span id="hud-best">0</span></div>
  </div>
  <div id="game-container"></div>
  <p id="hint">Genişleyebileceğin bir hücreye dokun ve bir oda seç.</p>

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
      <button id="end-restart">Yeni Gün Başlat</button>
    </div>
  </div>
`;

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 5 * 64 + 4 * 6,
  height: 6 * 64 + 5 * 6 + 40,
  backgroundColor: '#14141f',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
});
game.scene.add('GameScene', GameScene, true, { state });

const hudDay = document.querySelector<HTMLSpanElement>('#hud-day')!;
const hudSteps = document.querySelector<HTMLSpanElement>('#hud-steps')!;
const hudKeys = document.querySelector<HTMLSpanElement>('#hud-keys')!;
const hudGems = document.querySelector<HTMLSpanElement>('#hud-gems')!;
const hudBest = document.querySelector<HTMLSpanElement>('#hud-best')!;
const hint = document.querySelector<HTMLParagraphElement>('#hint')!;

const draftOverlay = document.querySelector<HTMLDivElement>('#draft-overlay')!;
const draftCards = document.querySelector<HTMLDivElement>('#draft-cards')!;
const draftReroll = document.querySelector<HTMLButtonElement>('#draft-reroll')!;
const draftCancel = document.querySelector<HTMLButtonElement>('#draft-cancel')!;

const endOverlay = document.querySelector<HTMLDivElement>('#end-overlay')!;
const endTitle = document.querySelector<HTMLHeadingElement>('#end-title')!;
const endStats = document.querySelector<HTMLParagraphElement>('#end-stats')!;
const endRestart = document.querySelector<HTMLButtonElement>('#end-restart')!;

draftReroll.addEventListener('click', () => state.rerollDraft());
draftCancel.addEventListener('click', () => state.cancelDraft());
endRestart.addEventListener('click', () => state.startNewDay());

function costRewardText(costOrReward: { steps?: number; keys?: number; gems?: number }, sign: '' | '-'): string {
  const parts: string[] = [];
  if (costOrReward.steps) parts.push(`${sign}${costOrReward.steps}👣`);
  if (costOrReward.keys) parts.push(`${sign}${costOrReward.keys}🔑`);
  if (costOrReward.gems) parts.push(`${sign}${costOrReward.gems}💎`);
  return parts.join(' ');
}

function render() {
  hudDay.textContent = `Gün ${state.day}`;
  hudSteps.textContent = String(state.steps);
  hudKeys.textContent = String(state.keys);
  hudGems.textContent = String(state.gems);
  hudBest.textContent = String(state.bestRooms);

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
      card.addEventListener('click', () => state.pickRoom(def.id));
      draftCards.appendChild(card);
    }
    draftReroll.disabled = state.gems < 1;
  } else {
    draftOverlay.classList.add('hidden');
  }

  if (state.status !== 'playing') {
    endOverlay.classList.remove('hidden');
    endTitle.textContent = state.status === 'won' ? '🎉 Kemer Odası\'na ulaştın!' : '⌛ Adımların bitti';
    endStats.textContent = `${state.roomsExplored} oda keşfettin · ${state.gems} mücevher topladın · En iyi: ${state.bestRooms} oda`;
  } else {
    endOverlay.classList.add('hidden');
  }
}

state.on('changed', render);
render();
