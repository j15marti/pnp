"use strict";
function run(){
 const eq=(a,b)=>{if(a!==b)throw Error(`assert ${a} != ${b}`)},ok=a=>{if(!a)throw Error("assert false")};
 const bit=i=>1n<<BigInt(i);
 function parity(x){let p=0;while(x){p^=1;x&=x-1n}return p}
 function evaluate(C,x){let v=1n|(BigInt(x)<<1n);for(let j=0;j<C.g.length;j++){const [a,b]=C.g[j];if(parity(a&v)&&parity(b&v))v|=bit(C.n+1+j)}return C.out.map(a=>parity(a&v))}
 function eliminate(C,active){
 C={n:C.n,g:C.g.map(a=>a.slice()),out:C.out.slice()};let killed=0;
 for(let j=0;j<C.g.length;j++){let a=C.g[j].find(s=>s&active);if(a===undefined)continue;let b=a&active,p=b&-b;
 const sub=x=>x&p?x^a:x;for(let k=j;k<C.g.length;k++)C.g[k]=C.g[k].map(sub);C.out=C.out.map(sub);
 const gate=bit(C.n+1+j);for(let k=j+1;k<C.g.length;k++)C.g[k]=C.g[k].map(x=>x&~gate);C.out=C.out.map(x=>x&~gate);C.g[j]=[0n,0n];active&=~p;killed++}
 return {C,active,killed}}
 let seed=19;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>12)%n}
 let counts={valid:0,extracted:0,erasure:0,corner:0,rs_fibers:0};
 for(let trial=0;trial<240;trial++){
 const k=1+rnd(3),w=Array.from({length:k},()=>1+rnd(2)),Y=Array.from({length:k},()=>rnd(2));let n=0;const t=[],z=[];for(let j=0;j<k;j++){t.push(n++);z.push(Array.from({length:w[j]},()=>n++))}
 const ci=[n++,n++,n++], C={n,g:[],out:[]};const x=i=>bit(i+1);const and=(a,b)=>{const o=bit(n+1+C.g.length);C.g.push([a,b]);return o};
 // Some fallback branches depend on another block and corner inputs.
 for(let j=0;j<k;j++){let mode=rnd(3),f=mode===0?0n:mode===1?x(t[j]):and(x(t[j]),x(ci[0])^x(z[(j+1)%k][0]));C.out.push(f,Y[j]?x(t[j])^f:0n);
 for(const v of z[j])C.out.push(f?and(f,x(v)):0n)}
 const [a,b,c]=ci.map(x);C.out.push(1n^c,1n^a^b^and(b,c));
 const E=eliminate(C,ci.reduce((a,i)=>a|x(i),0n));ok(E.killed>=1);counts.corner++;
 const F=eliminate(E.C,z.flat().reduce((a,i)=>a|x(i),0n));let pos=0,erased=0;
 const chosen=t.reduce((a,i)=>a|(1<<i),0), result=evaluate(F.C,chosen);
 for(let j=0;j<k;j++){if(z[j].some(i=>F.active&x(i))){eq(result[pos],0);eq(result[pos+1],Y[j]);counts.extracted++}else erased+=w[j];pos+=2+w[j]}
 ok(erased<=C.g.length-1);counts.erasure++;
 for(let a0=0;a0<(1<<n);a0++){const y=evaluate(C,a0),v=i=>(a0>>i)&1;let p=0;for(let j=0;j<k;j++){const f=y[p],a=y[p+1],h=y.slice(p+2,p+2+w[j]);if(!v(t[j]))ok(!f&&!a&&h.every(b=>!b));else if(!f)ok(a===Y[j]&&h.every(b=>!b));else ok(h.every((b,l)=>b===v(z[j][l])));p+=2+w[j]}const [u,vv]=y.slice(p);eq((u&vv)^v(ci[0])^(v(ci[1])&u)^(v(ci[2])&vv),1);counts.valid++}
 }
 function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&4)a^=7}return r}
 let rows=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++)rows.push(Array.from({length:4},(_,x)=>a^mul(b,x)));
 for(let mask=0;mask<16;mask++){let keys=new Map(),s=0;for(let j=0;j<4;j++)s+=(mask>>j)&1;for(const row of rows){const key=row.filter((_,j)=>mask>>j&1).join(",");keys.set(key,(keys.get(key)||0)+1)}for(const v of keys.values()){eq(v,4**(2-Math.min(s,2)));counts.rs_fibers++}}
 return counts
}
console.log(JSON.stringify(run()));
