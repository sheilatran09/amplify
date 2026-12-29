export const plans=[
 {name:'Leo',fee:0,rate:15,work:'I multiplied $15 by 4.'},
 {name:'Sam',fee:20,rate:10,work:'I started at $20 and added $10 four times.'},
 {name:'Gym A',fee:20,rate:15}
];
export const at=n=>plans.map(p=>p.fee+n*p.rate);
export const tickets=[
 {story:'A climbing tournament costs $18 to enter and $7 per round. You play 5 rounds.',fee:18,rate:7,n:5},
 {story:'A skate rental costs $12 to start and $6 per hour. You skate for 7 hours.',fee:12,rate:6,n:7}
];
export function expressions({fee:f,rate:r,n}){
 return [r+' × '+n, f+' + '+r+' × '+n, '('+f+' + '+r+') × '+n, r+' + '+f+' × '+n];
}
export function record(book,r){
 if(!r||!Number.isInteger(r.seat)||r.seat<0||r.seat>=6||book.has(r.seat)||
    !Number.isInteger(r.total)||r.total<0||r.total>9999||![0,1,2,3].includes(r.model))return false;
 const {fee,rate,n}=tickets[r.seat%2];
 const number=r.total===fee+rate*n,structure=r.model===1;
 const next=number&&structure?'Explain why the fee stays fixed':structure?'Check the arithmetic':number?'Ask how the expression gives that total':['Ask what they pay before the first round or hour','','Ask which price is paid only once','Ask what each price is for'][r.model];
 book.set(r.seat,{total:r.total,model:r.model,number,structure,next});
 return true;
}
export function summary(book,assigned){
 const rows=[...book.values()];
 return {both:rows.filter(r=>r.number&&r.structure).length,total:rows.length,pending:assigned-rows.length};
}
// Both trial arms have 100 eligible learners. Bounds assume every missing
// outcome could be either a success or a failure. No sampling inference.
export function decide({wins,missing,quiz,time}){
 const lower=wins-50,upper=lower+missing;
 const observed=100*wins/(100-missing)-50;
 const action=upper<10?'Stop or change the film':lower<10?'Find the missing results first':quiz<=0?'Rework it before expanding':time>3?'Make the film shorter':'Plan a larger pilot';
 return {lower,upper,observed,action};
}
