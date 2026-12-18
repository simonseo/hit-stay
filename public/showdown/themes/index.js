import chicken from './chicken.js';
import sled from './sled.js';
import rocket from './rocket.js';
import subway from './subway.js';
import archery from './archery.js';
import pitchingPennies from './pitching-pennies.js';
import curling from './curling.js';
import shuffleboard from './shuffleboard.js';
import gameOfChicken from './game-of-chicken.js';
import harbor from './harbor.js';
import sushi from './sushi.js';
import dinerMug from './diner-mug.js';
import golfPutt from './golf-putt.js';
import pizzaOven from './pizza-oven.js';
import laserVault from './laser-vault.js';
import balloon from './balloon.js';
import catTable from './cat-table.js';
import paperPlane from './paper-plane.js';

export const SHOWDOWN_THEMES = [
  chicken,
  sled,
  rocket,
  subway,
  archery,
  pitchingPennies,
  curling,
  shuffleboard,
  gameOfChicken,
  harbor,
  sushi,
  dinerMug,
  golfPutt,
  pizzaOven,
  laserVault,
  balloon,
  catTable,
  paperPlane,
];

export function pickTheme(theme) {
  if (!theme || theme === 'random') {
    return SHOWDOWN_THEMES[Math.floor(Math.random() * SHOWDOWN_THEMES.length)];
  }
  return SHOWDOWN_THEMES.find((t) => t.id === theme) || SHOWDOWN_THEMES[0];
}
