import { W, H, COLORS } from './config.js';
import { endFrame, hit } from './input.js';
import { updateGame, startRun, game } from './game.js';
import { draw, saveTicket } from './render.js';
import { loadArt } from './assets.js';
import { menu, updateMenu, drawMenu } from './menu.js';
import { updateAudio, sfx } from './audio.js';

const ctx = document.getElementById('game').getContext('2d');
ctx.imageSmoothingEnabled = false;

await loadArt();

let paused = false;
// switching tabs cuz somepeople do that
addEventListener('blur', () => {
  if (menu.scene === 'play' && game.state === 'play') paused = true;
});

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(13,17,23,0.75)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.line;
  ctx.font = 'bold 20px monospace';
  ctx.fillText('PAUSED', W / 2, 120);
  ctx.font = '8px monospace';
  ctx.fillStyle = COLORS.player;
  ctx.fillText('P or ESC to resume', W / 2, 144);
  ctx.fillStyle = COLORS.line;
  ctx.fillText('R restart   M mute', W / 2, 158);
  ctx.textAlign = 'left';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;

  try {
    if (menu.scene === 'play') {
      if (game.state === 'won' && hit('save')) { saveTicket(); sfx.blip(); }
      if (game.state === 'play' && hit('pause')) paused = !paused;
      if (paused && hit('restart')) { paused = false; startRun(); }

      if (paused) {
        draw(ctx, 0); // dt 0 freezes the speed lines toooo
        drawPause(ctx);
        updateAudio(false); // music drops to its quiet menu level
      } else {
        updateGame(dt);
        draw(ctx, dt);
        updateAudio(true);
      }
    } else {
      updateMenu(dt);
      drawMenu(ctx);
      updateAudio(false);
    }
  } catch (err) {
    console.error('frame error:', err); // catching errors
  }
  endFrame();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);