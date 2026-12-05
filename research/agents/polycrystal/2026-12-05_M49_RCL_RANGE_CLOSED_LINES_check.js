function check(){
const assert=(v,m)=>{if(!v)throw Error(m)};
let orbit=0,front=0,lines=0,traceCases=0;
function* tuples(n,max){if(!n){yield [];return}for(let i=1;i<=max;i++)for(const t of tuples(n-1,max))yield [i,...t]}
function* comps(d,b){if(b===1){yield [d];return}for(let i=0;i<=d;i++)for(const c of comps(d-i,b-1))yield [i,...c]}
const rot=(e,Q,q)=>e===0?0:1+((e*Q-1)%(q-1));
for(const [Q,b] of [[2,1],[2,2],[2,3],[2,4],[4,1],[4,2],[8,1]]){
 const q=Q**b;
 for(let d=1;d<=Math.min(4,q+1);d++){
 let a=Infinity,c=Infinity;
 for(const t of tuples(d,q-1)){
 let u=t.slice(),v=0;
 for(let j=0;j<b;j++){v=Math.max(v,u.reduce((x,y)=>x+y,0));u=u.map(e=>rot(e,Q,q))}
 a=Math.min(a,v);orbit++;
 }
 for(const t of comps(d,b)){let v=0;for(let j=0;j<b;j++)v=Math.max(v,t.reduce((s,x,i)=>s+x*Q**((i+j)%b),0));c=Math.min(c,v)}
 assert(a===c,"orbit minimax");assert((c<=q-2)===(d<b*(Q-1)),"frontier");front++;
 }
}
for(let d=1;d<=8;d++){let best=Infinity;for(let b=1;b<=d+2;b++){if(b<=d)continue;for(const t of comps(d,b)){let v=0;for(let j=0;j<b;j++)v=Math.max(v,t.reduce((s,x,i)=>s+x*2**((i+j)%b),0));if(v<=2**b-2)best=Math.min(best,v)}}assert(best===2**(d+1)-2,"global minimum");front++}
for(const [q,mod] of [[2,3],[4,7],[8,11],[16,19]]){
function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&q)a^=mod}return c}
function pow(a,e){let v=1;while(e--){v=mul(v,a)}return v}
function tr(a){let x=0;for(let b=1;b<q;b*=2){x^=a;a=mul(a,a)}return x}
let lambda=0;for(let i=1;i<q;i++)if(tr(i)===1){lambda=i;break}assert(lambda!==0,"trace-one");
for(let d=1;d<=Math.min(q-2,3);d++)for(let seed=0;seed<100;seed++){
let a=Array.from({length:d},(_,j)=>(seed*7+j*3)%q),x=Array.from({length:d},(_,j)=>(seed*11+j*5+1)%q);
let evalAt=t=>tr(mul(lambda,a.reduce((p,v,j)=>mul(p,v^mul(t,x[j])),1)));
let sum=0;for(let t=0;t<q;t++){const v=evalAt(t);assert(v===0||v===1,"range");sum^=v;traceCases++}
assert(sum===0,"all-line sum");lines++;
}
}
// Check zero-sum support obstruction exhaustively for q=4 and q=8, small exponent vectors.
let shadows=0;
for(let q of [4,8])for(let d=1;d<=Math.min(q-1,4);d++)for(const t of tuples(d,q-1)){
 let possible=new Set([0]),nonempty=false;
 for(const e of t){let next=new Set(possible);for(let j=e;j>0;j=(j-1)&e)for(const s of possible){let v=(s+j)%(q-1);if(v===0)nonempty=true;next.add(v)}possible=next}
 if(d>=q-1)assert(nonempty,"zero-sum support");shadows++;
}
return {orbit,front,lines,traceCases,shadows}
}
console.log(JSON.stringify(check()));
