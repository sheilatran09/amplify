import { classify, examples, corpusSize } from './reasoning.js';
export function coach(topic){
 const host=document.getElementById('reasoning');
 host.innerHTML=`<h2>What was the student thinking?</h2><p>Pick or type an explanation and get a question to ask. Use made-up examples only. Nothing is saved or sent.</p>
 <div class="two"><div><label>Example <select id="sample"></select></label>
 <label for="thought">What the student said</label>
 <textarea id="thought" maxlength="500" rows="3" spellcheck="false" autocomplete="off"></textarea>
 <button class="btn" id="match">Suggest a question</button></div>
 <div aria-live="polite"><h3 id="label"></h3><p id="evidence" class="small"></p><p id="promptCoach"></p>
 <button class="btn alt" id="decline">Use an open question instead</button></div></div>
 <details><summary>How the model works</summary><p>It compares words (TF-IDF) with ${corpusSize} sample phrases across the three lessons. It can miss other wordings, so it asks for more detail when the match is weak. It never grades work or changes what a student sees.</p></details>`;
 const $=id=>host.querySelector('#'+id);
 const samples=examples[topic];
 samples.forEach((v,i)=>$('sample').add(new Option(i===3?'Unclear answer':'Example '+(i+1),String(i))));
 function render(){
  const r=classify(topic,$('thought').value);
  $('label').textContent=r.matched?'Possible reason: '+r.label.charAt(0).toLowerCase()+r.label.slice(1):r.label;
  $('promptCoach').textContent=r.prompt;
  $('evidence').textContent=r.evidence;$('decline').hidden=!r.matched;
 }
 $('decline').onclick=()=>{$('label').textContent='Teacher choice';$('promptCoach').textContent='Show me your first step. What does each number mean?';$('evidence').textContent='Suggestion set aside.';$('decline').hidden=true};
 $('sample').onchange=()=>{$('thought').value=samples[+$('sample').value];render()};
 $('thought').oninput=()=>{$('label').textContent='Ready for another explanation';$('promptCoach').textContent=$('evidence').textContent='';$('decline').hidden=true};
 $('match').onclick=render;$('sample').onchange();
}