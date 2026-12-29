// One dot per student, so a missing result is as visible as a right answer. Adapted from the motion-studio branch.
export function cohort(host, solved, missing) {
  const kinds = [['solved it', solved, 'yes'], ['did not', 100 - solved - missing, 'not'], ['missing', missing, 'gone']];
  const figure = host.querySelector('.cohort') || host.appendChild(Object.assign(document.createElement('div'), { className: 'cohort' }));
  if (!figure.firstChild) figure.innerHTML = `<div class="dotsgrid" aria-hidden="true">${'<i></i>'.repeat(100)}</div><p class="small"></p>`;
  const dots = figure.querySelectorAll('i'); let k = 0;
  for (const [, n, name] of kinds) for (let j = 0; j < n; j++) dots[k++].className = name;
  figure.querySelector('p').innerHTML = kinds.map(([label, n, name]) => `<span><i class="${name}"></i>${n} ${label}</span>`).join('');
}
