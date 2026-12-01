const test = function test(){
 let checks=0;const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 // team penalties in units of 2: A 2*x, B 2*y, C 2*[x=y].
 for(let m=1;m<=8;m++){let min=[Infinity,Infinity,Infinity,Infinity,Infinity,Infinity,Infinity,Infinity];for(let x=0;x<1<<m;x++)for(let y=0;y<1<<m;y++){let e=[0,0,0];for(let j=0;j<m;j++){let a=x>>j&1,b=y>>j&1;e[0]+=2*a;e[1]+=2*b;e[2]+=2*(a===b)}for(let mask=0;mask<8;mask++){let s=0;for(let i=0;i<3;i++)if(mask>>i&1)s+=e[i];min[mask]=Math.min(min[mask],s)}checks++}if(min.slice(0,7).some(x=>x!==0)||min[7]!==2*m)throw Error("coalition")}
 // Exact public syndrome evaluation: arbitrary Boolean table on c bits, prefix of d choices.
 let seed=198312;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};let qchecks=0,removed=0;
 for(let rep=0;rep<2000;rep++){let c=1+rnd(5),d=1+rnd(9),cols=Array.from({length:d},()=>rnd(1<<c)),Q=Array.from({length:d},()=>rnd(2)),f=Array.from({length:1<<c},()=>rnd(2)),s=rnd(1<<c);
 function ev(i,s){if(i===d)return f[s];let a=ev(i+1,s),b=ev(i+1,s^cols[i]);return Q[i]?a|b:a&b}
 let t=f.slice();for(let i=d-1;i>=0;i--)t=t.map((a,s)=>Q[i]?a|t[s^cols[i]]:a&t[s^cols[i]]);
 let rc=[],rq=[];for(let i=0;i<d;){let j=i;let basis=new Map;while(j<d&&Q[j]===Q[i]){let a=cols[j];while(a){let b=31-Math.clz32(a);if(!basis.has(b)){basis.set(b,a);rc.push(cols[j]);rq.push(Q[j]);break}a^=basis.get(b)}j++}i=j}removed+=d-rc.length;
 let tt=f.slice();for(let i=rc.length-1;i>=0;i--)tt=tt.map((a,s)=>rq[i]?a|tt[s^rc[i]]:a&tt[s^rc[i]]);
 for(let v=0;v<1<<c;v++){if(t[v]!==ev(0,v)||tt[v]!==t[v])throw Error("QBF");qchecks++}}
 return {coalitionDeals:checks,qbfStateComparisons:qchecks,removed,instances:2000}};
console.log(JSON.stringify(test(),null,2));
