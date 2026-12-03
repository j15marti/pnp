"use strict";
function run(){
 const lines=[1,2,3]; const check=(x,m)=>{if(!x)throw Error(m)};
 let counts={games:0,trueGames:0,falseGames:0,pointwise:0,localIdentities:0,rankOne:0,axisTwo:0};
 function orig(q,F,i=0,h=0){if(i===q.length)return !!F[h];let a=orig(q,F,i+1,2*h),b=orig(q,F,i+1,2*h+1);return q[i]==="E"?a||b:a&&b}
 function make(q,F){
  q="E"+q; let stages=[]; let u=0;
  const line=(h,len)=>{let l=1; for(let i=0;i<len;i++)if(q[i]==="E"){let bit=(h>>(len-i-1))&1;l=lines.filter(x=>x!==l)[bit]}return l};
  for(let i=0;i<q.length;i++){if(q[i]==="E"){let len=u;stages.push({type:"E",a:h=>line(h,len)});}stages.push({type:"A"});u++}
  stages.push({type:"E",a:h=>line(h,u)});
  stages.push({type:"E",a:h=>F[h%(F.length)]?lines.find(x=>x!==line(h,u)):0});
  return {stages,u,b:()=>2};
 }
 function game(stages,b,i=0,h=0,s=0){if(i===stages.length)return s===b(h);let v=stages[i];if(v.type==="A")return game(stages,b,i+1,2*h,s)&&game(stages,b,i+1,2*h+1,s);return game(stages,b,i+1,h,s)||game(stages,b,i+1,h,s^v.a(h))}
 function spanAt(stages,U,k){let h=0,i=0,S=new Set([0]);for(let v of stages){if(v.type==="A"){h=2*h+((U>>(k-1-i++))&1)}else{let a=v.a(h);for(let s of [...S])S.add(s^a)}}return S}
 function runOriginal(q,F){let o=orig(q,F),c=make(q,F);check(o===game(c.stages,c.b),"root mismatch");counts.games++;counts[o?"trueGames":"falseGames"]++;for(let h=0;h<2**c.u;h++){check(spanAt(c.stages,h,c.u).size===4,"fiber not surjective");counts.pointwise++}}
 for(let n=0;n<=3;n++)for(let p=0;p<2**n;p++){let q=Array.from({length:n},(_,i)=>(p>>i)&1?"E":"A").join("");for(let mask=0;mask<2**(2**n);mask++){let F=Array.from({length:2**n},(_,i)=>(mask>>i)&1);runOriginal(q,F)}}
 let seed=20261203;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 for(let i=0;i<200;i++){let n=4+rnd(3),q=Array.from({length:n},()=>rnd(2)?"E":"A").join(""),F=Array.from({length:2**n},()=>rnd(2));runOriginal(q,F)}
 for(let l of lines)for(let x=0;x<2;x++)for(let y=0;y<2;y++){let [a,b]=lines.filter(j=>j!==l),S=x?[0,1,2,3]:[0,a],T=y?[0,1,2,3]:[0,b],J=S.filter(t=>T.includes(t)),R=new Set(J.flatMap(t=>[t,t^l]));check(R.size===(x||y?4:2)&&R.has(l),"lattice identity");counts.localIdentities++}
 function classify(stages,b,k,r){let map=new Map();for(let U=0;U<2**k;U++){let h=0,len=0,last=Array(r).fill("none");for(let [i,v] of stages.entries()){if(v.type==="A"){h=2*h+((U>>(k-1-len))&1);len++}else {let a=v.a(h);if(a)last[Math.log2(a)]=i+":"+h}}
  for(let j=0;j<r;j++){let bit=(b(U)>>j)&1,key=j+"/"+last[j];if(last[j]==="none"&&bit)return false;if(map.has(key)&&map.get(key)!==bit)return false;map.set(key,bit)}}return true}
 for(let r of [1,2])for(let t=0;t<2500;t++){let n=1+rnd(9),u=0,st=[];for(let i=0;i<n;i++){if(rnd(2)){st.push({type:"A"});u++}else{let tab=Array.from({length:2**u},()=>{let v=rnd(r+1);return v?1<<(v-1):0});st.push({type:"E",a:h=>tab[h]})}}let table=Array.from({length:2**u},()=>rnd(2**r)),b=h=>table[h];check(game(st,b)===classify(st,b,u,r),"last-active mismatch");counts[r===1?"rankOne":"axisTwo"]++}
 return counts;
}
console.log(JSON.stringify(run(),null,2));
