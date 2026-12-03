// SCA-HSC-1 finite exhaustive controls. Run: node file.js
function check(){
let models=0, subsets=0, closedAvoid=0, supportGoal=0, exactChecks=0, noRankFalse=0;
for(let d=1;d<=2;d++){
 const L=1<<d, goal=3*L+(L-1)-1,bad=goal+1,n=bad+1;
 for(let table=0;table<(1<<L);table++){
  let rules=[];
  for(let i=0;i<L;i++){
   let bit=(table>>i)&1;
   rules.push([[],2*i+bit],[[2*i],2*L+i],[[2*i+1],2*L+i],[[2*i,2*i+1],bad]);
  }
  // full binary tree: leaves are seen_i, last internal node goal
  let level=Array.from({length:L},(_,i)=>2*L+i),next=3*L;
  while(level.length>1){let q=[];for(let i=0;i<level.length;i+=2){rules.push([[level[i],level[i+1]],next]);q.push(next++);}level=q;}
  if(level[0]!==goal)throw Error('goal');
  let least=0,change=true;
  const has=(mask,i)=>(mask>>i)&1;
  while(change){change=false;for(let [body,h] of rules){if(body.every(i=>has(least,i))&&!has(least,h)){least|=1<<h;change=true;}}}
  if(!has(least,goal)||has(least,bad))throw Error('least');models++;
  for(let s=0;s<(1<<n);s++){
   subsets++;
   let closed=rules.every(([body,h])=>!body.every(i=>has(s,i))||has(s,h));
   // All rules are acyclic. The bad atom is last in topological order.
   let supported=true;
   for(let i=0;i<n;i++)if(has(s,i)&&!rules.some(([body,h])=>h===i&&body.every(j=>has(s,j)&&j<i))){supported=false;break;}
   const negative=closed&&!has(s,bad),positive=supported&&has(s,goal);
   if(negative)closedAvoid++;
   if(positive)supportGoal++;
   if(negative||positive){for(let i=0;i<L;i++){exactChecks++;let bit=(table>>i)&1;if(!has(s,2*i+bit)||has(s,2*i+1-bit))throw Error('rail mismatch');}}
  }
 }
}
// cyclic self-justification is invalid without decreasing ranks
const cyclic=[[ [0],0 ]];
if(cyclic.some(([body,h])=>h===0&&body.every(x=>x===0)) && !cyclic.some(([body,h])=>h===0&&body.every(x=>x<0)))noRankFalse++;
return {models,subsets,closedAvoid,supportGoal,exactChecks,noRankFalse};
}
const result=check();
if(typeof console!=='undefined')console.log(JSON.stringify(result));
