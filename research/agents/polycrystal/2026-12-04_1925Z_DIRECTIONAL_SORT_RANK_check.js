// DNP-4 small sorting controls: build bitonic circuits, dual-rail ascending compiler.
let stats={arrays:0,output_bits:0,rank_nodes:0,failures:0};
function trial(a,w){
 let gates=[],depth=[];function add(op,...args){let k=gates.length;gates.push([op,...args]);depth.push(args.length&&op!=='in'?1+Math.max(...args.map(i=>depth[i])):0);return k}
 const AND=(a,b)=>add('and',a,b),OR=(a,b)=>add('or',a,b),NOT=a=>add('not',a);
 const mux=(s,a,b)=>OR(AND(s,a),AND(NOT(s),b));
 let wires=a.map(v=>Array.from({length:w},(_,j)=>add('in',(v>>(w-1-j))&1)));
 function compare(a,b){let lt=add('in',0);for(let j=w-1;j>=0;j--){let neq=OR(AND(a[j],NOT(b[j])),AND(NOT(a[j]),b[j]));lt=OR(AND(NOT(a[j]),b[j]),AND(NOT(neq),lt))}
 return [a.map((z,j)=>mux(lt,z,b[j])),a.map((z,j)=>mux(lt,b[j],z))]}
 let n=a.length;for(let k=2;k<=n;k*=2)for(let j=k/2;j>=1;j/=2)for(let i=0;i<n;i++){let l=i^j;if(l>i){let [p,q]=compare(wires[i],wires[l]);if(i&k)[p,q]=[q,p];wires[i]=p;wires[l]=q}}
 let D=2*Math.max(...depth)+5,cs=[],V=0,newv=()=>V++,cl=(a,b,c)=>{if(new Set([a,b,c]).size!==3)throw Error('proper');cs.push([a,b,c])};
 let a0=newv(),b0=newv(),s0=a0,s1=b0;for(let k=0;k<D;k++){let t=newv(),u=newv();cl(t,s0,s1);cl(u,s0,s1);s0=t;s1=u}
 let e=s0,f=s1,rails=[];
 const copy=(g,a)=>cl(g,a,e);
 function and(g,a,b){copy(g,a);if(a!==b)copy(g,b)}
 function or(g,a,b){if(a===b){copy(g,a);return}let h=newv();copy(h,b);cl(g,a,h)}
 for(let [op,a,b] of gates){let p=newv(),q=newv();if(op==='in'){cl(p,...(a?[a0,b0]:[e,f]));cl(q,...(a?[e,f]:[a0,b0]))}else if(op==='not'){copy(p,rails[a][1]);copy(q,rails[a][0])}else if(op==='and'){and(p,rails[a][0],rails[b][0]);or(q,rails[a][1],rails[b][1])}else{or(p,rails[a][0],rails[b][0]);and(q,rails[a][1],rails[b][1])}rails.push([p,q])}
 let r=Array(V).fill(1),out=Array.from({length:V},()=>[]);for(let [a,b,c] of cs)out[a].push([b,c]);
 // all gate dependencies are acyclic, though OR private h has a higher numeric ID.
 for(let k=0;k<V;k++){let u=r.map((z,a)=>out[a].reduce((m,[b,c])=>Math.max(m,1+Math.min(r[b],r[c])),1));if(u.every((z,i)=>z===r[i]))break;r=u}
 if(r[e]!==D+1)throw Error('delay');let got=wires.map(row=>row.reduce((v,g)=>2*v+(r[rails[g][0]]<r[e]?1:0),0));
 if(got.join()!=a.slice().sort((a,b)=>a-b).join())throw Error('sort');
 let val=[];for(let [op,a,b] of gates){val.push(op==='in'?a:op==='not'?1-val[a]:op==='and'?val[a]&val[b]:val[a]|val[b])}
 for(let i=0;i<gates.length;i++){let [p,q]=rails[i];if((r[p]<r[e])!==!!val[i]||(r[q]<r[e])===!!val[i])throw Error('rail')}
 stats.arrays++;stats.output_bits+=n*w;stats.rank_nodes+=V;
}
for(let i=0;i<256;i++)trial(Array.from({length:4},(_,j)=>(i>>(2*j))&3),2);
let seed=123;for(let i=0;i<50;i++){let a=Array.from({length:8},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%16});trial(a,4)}
console.log(JSON.stringify(stats));
