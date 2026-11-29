// node free-hub.js quadratic-fiber.js
const fs=require('node:fs'),q=fs.readFileSync(process.argv[2],'utf8');
const extra=function extra(acquire,count){
 const out=[];for(let m of [2,4,8,16,32,64]){
  // Unrestricted hub: m independent bilinear pairs, target odd. Independent combinatorial count (4^m-2^m)/2.
  const terms=[0n,...Array.from({length:m},(_,i)=>3n<<BigInt(2*i))];
  const exact=count(acquire([terms],0,2*m),0n,1),expected=(4n**BigInt(m)-2n**BigInt(m))/2n;
  if(exact!==expected)throw Error("hub count");
  // two inconsistent equations: target odd and even; same observation structure.
  const no=count(acquire([terms,terms.slice(1)],0,2*m),0n,2);
  if(no!==0n)throw Error("inconsistent");
  out.push({m,sharedRank:2*m,edgeRank:1,satCount:exact.toString(),unsatCount:no.toString(),dualTermsSAT:2,dualTermsUNSAT:4});
 }return out;
};
const sub=q.slice(q.indexOf(' let seed='),q.indexOf(' let controls='));
console.log(JSON.stringify(new Function(sub+'\nreturn ('+extra.toString()+')(acquire,count);')(),null,2));