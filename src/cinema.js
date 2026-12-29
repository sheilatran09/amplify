// The 24-second film on the case study, with an optional pause before the reveal.
const $ = id => document.getElementById(id);
const shortFilm=$('membership'), pauseChoice=$('predictPause'), cueText=$('pausePrompt');
const scenes=[...document.querySelectorAll('#cinema [data-scene]')];
let waiting=false, pausedOnce=false;
function chapter(){
  const t=shortFilm.currentTime;
  scenes.forEach((b,i)=>b.setAttribute('aria-current',String(t>=i*4 && (i===scenes.length-1||t<(i+1)*4))));
  if(t<20){$('overtime').hidden=true;$('extraFeedback').textContent=''}
  if(t<12){pausedOnce=false;cueText.textContent=''}
  if(pauseChoice.checked && !pausedOnce && t>=14.4 && t<16 && !shortFilm.paused && !shortFilm.seeking){
    pausedOnce=true;shortFilm.pause();
    cueText.textContent='What would you still owe with zero visits? Press play to check.';
  }
}
shortFilm.addEventListener('timeupdate',chapter);
shortFilm.addEventListener('ended',()=>{
  $('overtime').hidden=false;
  cueText.textContent='';
});
for(const button of document.querySelectorAll('[data-extra]')){
  button.onclick=()=>{
    $('extraFeedback').textContent={
      15:'Yes. One more visit adds $15. Your total goes from $80 to $95.',
      35:'The $20 joining fee is already on your receipt. Which charge repeats?',
      95:'That’s the five-visit total. How much of that is new since Friday four?'
    }[button.dataset.extra];
  };
}
shortFilm.addEventListener('play',()=>{cueText.textContent=''});
shortFilm.addEventListener('loadedmetadata',()=>{
  if(waiting!==false){shortFilm.currentTime=waiting;waiting=false}
});
for(const b of scenes)b.addEventListener('click',()=>{
  const t=Number(b.dataset.scene);pausedOnce=t>=16;
  if(shortFilm.readyState)shortFilm.currentTime=t;
  else waiting=t;
  shortFilm.play().catch(()=>{cueText.textContent='Use the video controls or open the MP4 below.'});
});
document.addEventListener('play',e=>{
  if(e.target instanceof HTMLVideoElement){
    for(const video of document.querySelectorAll('video'))if(video!==e.target)video.pause();
  }
},true);
chapter();
