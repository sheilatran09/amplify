// Small author-written training set. No student histories, remote models or storage.
// A nearest-neighbor match suggests a question for a teacher, never a diagnosis.
const corpus = {
  primary: [
    ['Counting the starting number', 'Ask the child to point to eight, then say the number for the first new star.', [
      'I counted eight as my first step', 'I started counting the new stars at eight', 'I said eight nine ten eleven twelve', 'Eight was the first number I counted'
    ]],
    ['Losing track of the group', 'Ask the child to touch each green star once. Which ones have moved?', [
      'I only counted four green stars', 'I lost track of a star', 'I missed one of the green stars', 'I counted four more stars'
    ]],
    ['Regrouping at ten', 'Ask which stars filled the box and which were still outside it.', [
      'I filled the box and had two left', 'I made ten and saw two left', 'I split five to fill the ten frame', 'Two green stars were left outside the box'
    ]]
  ],
  algebra: [
    ['Recurring charges only', 'Ask what the student would pay to join before the first visit.', [
      'I multiplied fifteen by four', 'I added fifteen four times for the visits', 'I used the cost per visit only', 'I forgot the joining fee', 'I left out the membership fee', 'I did 15 times 4 for four visits'
    ]],
    ['Fee charged repeatedly', 'Ask the student to mark which payments happen once and which repeat.', [
      'I added the joining fee every visit', 'I paid the membership fee each time', 'I multiplied both prices by four', 'I charged twenty on every visit'
    ]],
    ['Interchanging rate and fee', 'Ask which dollar amount belongs at zero visits and which changes with each visit.', [
      'I used twenty per visit and fifteen to join', 'The rate is twenty and the starting fee is fifteen', 'I swapped the rate and the fee', 'I reversed the two prices'
    ]]
  ],
  calculus: [
    ['Interval average', 'Ask which two times the slope uses and what changes as those times get closer.', [
      'I divided total distance by total time', 'I used average velocity from zero to three', 'I calculated the average velocity for the interval', 'I took the secant slope from the origin', 'Nine divided by three', 'I divided the position by time'
    ]],
    ['Position and velocity', 'Ask the student to label the graph’s height and slope with their separate units.', [
      'I read the height of the graph', 'I used the position at three seconds', 'I plugged three into the position function', 'I squared the time to get velocity'
    ]],
    ['Power rule step', 'Ask the student to explain what happens to the original exponent when differentiating.', [
      'I dropped the exponent', 'I subtracted one from the power', 'I forgot the coefficient in the derivative', 'I differentiated t squared as t', 'I reduced the exponent by one'
    ]]
  ]
};

// Demonstration inputs are separate from the training phrases.
export const examples = {
  primary: ['I counted eight as my first number.', 'I lost track of one green star.', 'I made ten. There were two left.', 'I guessed.'],
  algebra: ['I multiplied $15 by 4 visits.', 'I paid the joining fee every time.', 'I swapped the fee and the rate.', 'I am not sure.'],
  calculus: ['I used the average velocity over the interval.', 'I read the graph height.', 'I subtracted one from the exponent.', 'I got 3.']
};

const numbers = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
const aliases = { fifteen:'15', twenty:'20', counting:'count', counted:'count', stars:'star', visits:'visit', membership:'join', joining:'join', charged:'pay', paid:'pay', initial:'start', started:'start', starting:'start', divided:'divide', dividing:'divide', multiplied:'multiply', times:'multiply', each:'every', repeated:'every', adding:'add', added:'add', moved:'move', filled:'fill', power:'exponent', subtracted:'subtract', seconds:'second', speed:'velocity', fees:'fee', prices:'price' };
const omit = new Set('i me my mine we our it is a the this that these in at as to for and by from on of was were be so got then did there had used use took get saw have has an with just'.split(' '));
function tokens(text) {
  return [...new Set((text.replace(/(\d)\s*[x*×]\s*(?=\d)/g,'$1 multiply ').replace(/[÷/]/g,' divide ').match(/[a-z]+|\d+/g)||[])
    .filter(w=>!omit.has(w)).map(w=>numbers.includes(w)?String(numbers.indexOf(w)):aliases[w]||w))];
}
const models = new Map();
function train(groups) {
  const documents = groups.flatMap(([label,prompt,lines])=>lines.map(line=>({label,prompt,words:tokens(line.toLowerCase())})));
  const df = new Map();
  for (const d of documents) for (const w of d.words) df.set(w,(df.get(w)||0)+1);
  // Binary term frequency prevents repeated words from dominating. Unknown words
  // contribute only to query length so irrelevant text lowers similarity.
  const weight = w => (1+Math.log((documents.length+1)/(1+(df.get(w)||0))))**2;
  const norm = words => Math.sqrt(words.reduce((sum,w)=>sum+weight(w),0));
  for (const d of documents) d.norm=norm(d.words);
  return {documents,weight,norm};
}
for (const [topic,groups] of Object.entries(corpus)) models.set(topic,train(groups));
function ask(evidence) {
  return {label:'Ask for more detail',prompt:'Ask the learner to show one step and explain what each quantity means.',matched:false,evidence};
}
export function classify(topic,text) {
  const model=models.get(topic);
  if (!model || typeof text!=='string' || text.length>500) return ask('Use a short explanation from one lesson.');
  const normalized=text.toLowerCase().replace(/’/g,"'");
  if (/\b(no|not|never|neither|nor|without|cannot|instead|unsure|guess\w*|maybe|or|but|rather|except|wrong|actually|dont|didnt|isnt|wasnt|cant|wont|wouldnt|couldnt|shouldnt|doesnt|arent|werent|havent|hasnt|hadnt)\b|n't\b/.test(normalized)) return ask('The wording may express uncertainty, a correction or a contrast.');
  if(topic==='algebra' && /multipl|times|\d\s*[×*x]/.test(normalized) && /add|plus|\+|includ|also paid/.test(normalized))
    return ask('The explanation combines operations. Check the full expression before interpreting one step.');
  const words=tokens(normalized);
  if (words.length<2 || !words.some(w=>/[a-z]/.test(w))) return ask('A number alone does not explain a strategy.');
  const {documents,weight,norm}=model;
  const queryNorm=norm(words);
  const scores = documents.map(d=>{
    const hits=d.words.filter(w=>words.includes(w));
    const similarity=hits.reduce((sum,w)=>sum+weight(w),0)/(queryNorm*d.norm);
    return {...d,hits,similarity};
  }).sort((a,b)=>b.similarity-a.similarity);
  const best=scores[0],next=scores.find(d=>d.label!==best.label);
  if (best.hits.length<2 || !best.hits.some(w=>/[a-z]/.test(w)) || best.similarity<.54) return ask('Too little overlap with the example explanations.');
  if (best.similarity-next.similarity<.14 || next.similarity>.55) return ask('Several strategies could fit this explanation.');
  return {label:best.label,prompt:best.prompt,matched:true,evidence:'Shared terms with an authored example: '+best.hits.join(', ')+'.'};
}

export const corpusSize=[...models.values()].reduce((n,model)=>n+model.documents.length,0);
