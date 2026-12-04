// Node.js standalone, exact arithmetic.
console.log(JSON.stringify((function main(){
 const assert=(b,m)=>{if(!b)throw Error(m)},bit=i=>1n<<BigInt(i);
 const parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};
 function rank(a,d){let p=Array(d).fill(0n),r=0;for(let v of a){for(let j=d-1;j>=0&&v;j--)if(v&bit(j)){if(p[j])v^=p[j];else{p[j]=v;r++;break}}}return r}
 function solve(a,d){let p=Array(d).fill(null);for(let [v,b] of a){for(let j=d-1;j>=0&&v;j--)if(v&bit(j)){if(p[j]){v^=p[j][0];b^=p[j][1]}else{p[j]=[v,b];v=0n;b=0;break}}if(b)return null}let x=0n;for(let j=0;j<d;j++)if(p[j]&&parity(p[j][0]&x)!==p[j][1])x|=bit(j);return x}
 function reps(E,ids,d,base){const g=ids.flatMap(i=>E[i].map(([a,b])=>({i,a,b}))),I=new Set(),r0=rank(base,d),lin=S=>rank([...base,...S.map(j=>g[j].a)],d)===r0+S.length,part=S=>new Set(S.map(j=>g[j].i)).size===S.length;while(true){let A=[...I],B=g.map((_,i)=>i).filter(i=>!I.has(i)),Q=[],P=new Map();for(let j of B)if(part([...A,j])){Q.push(j);P.set(j,-1)}let end=-1;for(let h=0;h<Q.length;h++){let v=Q[h];if(!I.has(v)&&lin([...A,v])){end=v;break}for(let w of I.has(v)?B.filter(w=>part([...A.filter(i=>i!==v),w])):A.filter(w=>lin([...A.filter(i=>i!==w),v])))if(!P.has(w)){Q.push(w);P.set(w,v)}}if(end<0)return [...I].map(j=>g[j]);for(let j=end;j!==-1;j=P.get(j))if(I.has(j))I.delete(j);else I.add(j);assert(lin([...I])&&part([...I]),"augment")}}
 const rows=(E,J)=>J.flatMap(i=>E[i].map(e=>e[0])),valid=(E,x)=>E.every(e=>e.some(([a,b])=>parity(a&x)!==b));
 let seed=12576;const rng=n=>{seed=(Math.imul(seed,1103515245)+12345)>>>0;return (seed>>>8)%n};let contexts=0,lifts=0,subsets=0,tests=0;
 for(let it=0;it<150;it++){let d=2+rng(5),s=1+rng(7),P=Array.from({length:rng(3)},()=>BigInt(1+rng(2**d-1))),E=Array.from({length:s},()=>{let w=BigInt(rng(2**d));return Array.from({length:1+rng(3)},()=>{let a=BigInt(1+rng(2**d-1));return [a,parity(a&w)]})}),all=E.map((_,i)=>i),def=J=>J.length-reps(E,J,d,P).length,delta=def(all),J=all;
 for(let i of all){let K=J.filter(j=>j!==i);if(def(K)===delta)J=K}
 let mx=0,inter=(1<<s)-1;for(let b=0;b<1<<s;b++){let K=all.filter(i=>b&(1<<i)),v=K.length-rank([...P,...rows(E,K)],d)+rank(P,d);subsets++;if(v>mx){mx=v;inter=b}else if(v===mx)inter&=b}
 assert(mx===delta&&J.reduce((m,i)=>m|(1<<i),0)===inter,"protected canonical kernel");
 let base=[...P,...rows(E,J)],R=reps(E,all.filter(i=>!J.includes(i)),d,base);assert(R.length===s-J.length,"quotient rank");
 const signature=x=>P.map(a=>parity(a&x)).join("");let a=new Set(),b=new Set();for(let x=0n;x<bit(d);x++){if(valid(E,x))a.add(signature(x));if(valid(J.map(i=>E[i]),x)){b.add(signature(x));let y=solve([...base.map(v=>[v,parity(v&x)]),...R.map(({a,b})=>[a,b^1])],d);assert(y!==null&&valid(E,y)&&base.every(v=>parity(v&x)===parity(v&y)),"protected lift");lifts++}}
 assert(a.size===b.size&&[...a].every(v=>b.has(v)),"projection equality");contexts+=new Set(Array.from({length:2**d},(_,i)=>signature(BigInt(i)))).size;tests++;
 }
 // Independent replay of NRH-LB-1 private-rail identities.
 const R=(a,b,c,up)=>up?(a>b||a>c):(a<b||a<c);
 function rail(a,p,b,lp,lm,hp,hm){return [R(p,a,b,1),R(p,a,b,0),R(b,p,a,1),R(lp,b,a,0),R(lm,b,a,0),R(hp,a,b,1),R(hm,a,b,1),R(p,lp,lm,1),R(a,lp,lm,0),R(b,hp,hm,1),R(p,hp,hm,0),R(lp,hp,a,0),R(lm,hm,a,0)].every(Boolean)}
 let rails=0,valid3=[];for(let i=0;i<3**7;i++){let k=i,t=[];for(let j=0;j<7;j++){t.push(k%3+1);k=Math.floor(k/3)}rails++;if(rail(...t))valid3.push(t.join(","))}
 assert(valid3.length===2&&valid3.includes("1,2,3,1,2,2,3")&&valid3.includes("1,2,3,2,1,3,2"),"peer rails");
 let data=0;for(let a=0;a<8;a++)for(let sign=0;sign<8;sign++){let t=[0,1,2].map(j=>((a>>j)^(sign>>j))&1),truth=t.some(Boolean);assert(R(2-t[0],2+t[1],2+t[2],0)===truth,"peer data3");assert(R(2-t[0],3+t[1],3+t[2],0),"peer data4");data+=2}
 for(let t=0;t<2;t++)assert(rail(1,2,4,1+t,2-t,3+t,4-t),"peer rail4");
 return {tests,subsets,lifts,contexts,peerRailConfigurations:rails,peerDataEvaluations:data};
})(),null,2));
