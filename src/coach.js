import { classify, examples, corpusSize } from './reasoning.js';
export function coach(topic){
 const host=document.getElementById('reasoning');
 host.innerHTML=`<p class="kicker">Teacher lab · Local model</p>
 <h2>What was the learner thinking?</h2><p>Compare several possible explanations for the same answer. Use fictional examples only. Nothing entered here is saved or sent to a server.</p>
 <div class="two"><div><label>Sample strategy <select id="sample"></select></label>
 <label for="thought">Learner’s explanation</label>
 <textarea id="thought" maxlength="500" rows="3" spellcheck="false" autocomplete="off"></textarea>
 <button class="btn" id="match">Suggest a question</button></div>
 <div aria-live="polite"><h3 id="label"></h3><p id="evidence" class="small"></p><p id="promptCoach"></p>
 <button class="btn alt" id="decline">Use an open question instead</button></div></div>
 <details><summary>How the model works</summary><p>In this prototype, a TF-IDF nearest-neighbor classifier compares words with ${corpusSize} authored examples across the three lessons. It can miss paraphrases and misread context. It asks for clarification on weak or conflicting matches. Teachers decide what to ask. The model cannot grade work or change a learner’s path.</p></details>`;
 if(topic==='algebra')host.insertAdjacentHTML('beforeend','<p><a class="btn" href="./classroom">Compare two $60 answers →</a></p>');
 const panel=document.createElement('details');
 panel.id='cohort';
 panel.innerHTML='<summary>Plan a small group · simulated class</summary><p>Eight fictional learners. These are sample decisions, independent of the live attempt log.</p><div class="row"></div><p role="status" style="margin-top:16px"></p>';
 const groups=[
 ['Check in',['Eli','Ana'], 'Ask each learner to explain their first step before offering another example.'],
 ['Retry tomorrow',['Maya','Jin','Leo'], 'These learners solved a fresh item after help. Check again without the model tomorrow.'],
 ['Extend',['Nia','Sam','Ari'], 'Invite learners to invent a related problem and explain which feature stays the same.']
 ];
 const prompts={primary:'Point to the first new star. What number goes with it?',algebra:'Which amount would you still owe with zero visits?',calculus:'Which two times define the interval you used?'};
 for(const [label,names,action] of groups){
  const b=document.createElement('button');b.className='btn alt';b.textContent=label+' · '+names.length;
  b.onclick=()=>{
    for(const option of panel.querySelectorAll('button')) option.setAttribute('aria-pressed',String(option===b));
    panel.querySelector('[role=status]').textContent=names.join(', ')+' — '+action+' '+(label==='Check in'?prompts[topic]:'');
  };
  panel.querySelector('.row').append(b);
 }
 host.prepend(panel);panel.querySelector('button').click();
 const $=id=>host.querySelector('#'+id);
 const samples=examples[topic];
 samples.forEach((v,i)=>$('sample').add(new Option(i===3?'Ambiguous response':'Explanation '+(i+1),String(i))));
 function render(){
  const r=classify(topic,$('thought').value);
  $('label').textContent=r.matched?'Possible strategy · '+r.label:r.label;
  $('promptCoach').textContent=r.prompt;
  $('evidence').textContent=r.evidence;$('decline').hidden=!r.matched;
 }
 $('decline').onclick=()=>{$('label').textContent='Teacher choice';$('promptCoach').textContent='Show me your first step. What does each number mean?';$('evidence').textContent='Suggestion set aside.';$('decline').hidden=true};
 $('sample').onchange=()=>{$('thought').value=samples[+$('sample').value];render()};
 $('thought').oninput=()=>{$('label').textContent='Ready for another explanation';$('promptCoach').textContent=$('evidence').textContent='';$('decline').hidden=true};
 $('match').onclick=render;$('sample').onchange();
}