import '@fontsource-variable/lexend';
import './style.css';
import './gallery.js';
import { reveal } from './motion.js';
reveal();
const rice = document.getElementById('rice');
if (rice) {
  const rows = [['Mistake-matched films', 45, 2, .6, 6], ['Spanish narration and captions', 20, 2, .8, 4], ['Teacher summary of mistakes', 60, 1, .7, 6], ['3D scale, table and graph', 100, 1, .5, 8], ['Paper version of the help', 25, 1, .6, 3], ['AI-drafted scripts, expert approved', 45, 1, .4, 8]].map(r => [...r, r[1] * r[2] * r[3] / r[4]]).sort((a, b) => b[5] - a[5]);
  rice.innerHTML = rows.map(r => `<div class="bar"><div><b>${r[0]}</b><small>${r[1]} × ${r[2]} × ${Math.round(r[3] * 100)}% ÷ ${r[4]}</small></div><i style="--w:${r[5] / rows[0][5] * 100}%"></i><b>${r[5].toFixed(1)}</b></div>`).join('');
}

if (document.getElementById('screening')) import('./lab.js');
