const checker = function(){
let affineSets=0,bijSets=0,pairCases=0,parityCases=0,greedyCases=0,gadgetCases=0;
function ok(b,msg){if(!b)throw Error(msg)}
function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
function affine(s){if(!s.length)return true;const set=new Set(s);for(const a of s)for(const b of s)if(!set.has(a^b^s[0]))return false;return true}
function majority(s){const set=new Set(s);for(const a of s)for(const b of s)for(const c of s)if(!set.has((a&b)|(b&c)|(a&c)))return false;return true}
for(let n=1;n<=2;n++){const universe=Array.from({length:1<<(2*n)},(_,i)=>i).filter(x=>Array.from({length:n},(_,j)=>(x>>(2*j)&3)!==3).every(Boolean));let max=0;for(let m=0;m<(1<<universe.length);m++){const s=universe.filter((_,i)=>m>>i&1);pairCases++;if(affine(s)){affineSets++;ok(s.length<=2**n,"affine cap");max=Math.max(max,s.length)}}ok(max===2**n,"affine sharp")}
for(let n=1;n<=5;n++){const u=Array.from({length:1<<n},(_,i)=>i).filter(x=>!parity(x));let max=0;for(let m=0;m<(1<<u.length);m++){const s=u.filter((_,i)=>m>>i&1);parityCases++;if(majority(s)){bijSets++;ok(s.length<=2**Math.floor(n/2),"bij cap");max=Math.max(max,s.length)}}ok(max===2**Math.floor(n/2),"bij sharp")}
for(let n=1;n<=6;n++){let U=Array.from({length:3**n},(_,i)=>i);const cover=U.map(k=>U.filter(x=>{let a=k,b=x;for(let j=0;j<n;j++){if(a%3===b%3)return false;a=Math.floor(a/3);b=Math.floor(b/3)}return true}));let rem=new Set(U);let steps=0;while(rem.size){let best=[],count=-1;for(const c of cover){let k=c.reduce((a,x)=>a+rem.has(x),0);if(k>count){count=k;best=c}}ok(count>0,"cover progress");for(const x of best)rem.delete(x);steps++;}ok(steps<=Math.ceil((3/2)**n*(n*Math.log(3)+1)),"greedy bound");greedyCases++}
for(let a=0;a<8;a++){let found=false;for(let y=0;y<8;y++){let sat=parity(y)===1 && (y===1||y===2||y===4) && (y&a)===y;found||=sat;gadgetCases++}ok(found===(a!==0),"OR gadget")}
return {pairCases,affineSets,parityCases,bijSets,greedyCases,gadgetCases,discrepancies:0}
};
console.log(JSON.stringify(checker(),null,2));
