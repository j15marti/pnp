function run(){
let seed=20261202; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
let cases=0, rows=0, states=0, transitions=0, maxW=0;
function check(nodes,U,A){
 const B=nodes.length, Z=B, O=B+1, total=B+2;
 const P=Array(total).fill(0), F=Array(total).fill(0), reach=Array(total).fill(false);reach[0]=true;
 const bit=v=>v>=U?1<<(v-U):0;
 for(let v=0;v<B;v++)if(reach[v]){const [l,...ch]=nodes[v];for(const t of ch){reach[t]=true;P[t]|=P[v]|bit(l)}}
 for(let v=B-1;v>=0;v--){const [l,z,o]=nodes[v];F[v]=bit(l)|F[z]|F[o]}
 const L=P.map((p,v)=>p&F[v]);maxW=Math.max(maxW,...L.map(x=>x.toString(2).replace(/0/g,"").length));
 const subs=m=>{let s=m,r=[];for(;;){r.push(s);if(!s)return r;s=(s-1)&m}};
 const domains=L.map(subs);
 function evalAt(v,u,a){while(v<B){const [l,z,o]=nodes[v];let b=l<U?(u>>l)&1:(a>>(l-U))&1;v=b?o:z}return v===O}
 for(let u=0;u<(1<<U);u++){
  const D=Array.from({length:total},()=>new Map());D[Z].set(0,false);D[O].set(0,true);
  const choices=Array.from({length:B},()=>new Map());
  for(let v=B-1;v>=0;v--)if(reach[v]){
   const [l,z,o]=nodes[v], m=bit(l);
   const groups=[new Map(),new Map()];
   for(let b=0;b<2;b++){
    const t=b?o:z,K=(L[v]&L[t])|(m&L[t]);
    for(const s of domains[t])if(D[t].get(s)){const k=s&K;if(!groups[b].has(k))groups[b].set(k,s)}
   }
   for(const s of domains[v]){
    let selected=null;
    for(let b=0;b<2;b++){
     if(l<U && b!==((u>>l)&1))continue;
     if((m&L[v]) && b!==Number(Boolean(s&m)))continue;
     const t=b?o:z,K=(L[v]&L[t])|(m&L[t]);
     const key=(s&(L[v]&L[t])&~m)|(b?(m&L[t]):0);
     if(groups[b].has(key)){selected=[b,t,groups[b].get(key)];break}
    }
    const actual=selected!==null;D[v].set(s,actual);choices[v].set(s,selected);
    let expected=false;for(let a=0;a<(1<<A);a++)if((a&L[v])===s&&evalAt(v,u,a)){expected=true;break}
    if(actual!==expected)throw Error("suffix mismatch");states++;
   }
  }
  let expected=false;for(let a=0;a<(1<<A);a++)if(evalAt(0,u,a)){expected=true;break}
  if(D[0].get(0)!==expected)throw Error("projection mismatch");
  if(expected){let v=0,s=0,a=0,seen=0;while(v<B){const [b,t,ns]=choices[v].get(s);const m=bit(nodes[v][0]);if(m){if((seen&m)&&Number(Boolean(a&m))!==b)throw Error("inconsistent witness");seen|=m;if(b)a|=m}v=t;s=ns;transitions++}if(v!==O||!evalAt(0,u,a))throw Error("decoder mismatch")}
  rows++;
 }
 cases++;
}
for(let l0=0;l0<2;l0++)for(let l1=0;l1<2;l1++)for(let z0=1;z0<=3;z0++)for(let o0=1;o0<=3;o0++)for(let z1=2;z1<=3;z1++)for(let o1=2;o1<=3;o1++)check([[l0,z0,o0],[l1,z1,o1]],1,1);
for(let t=0;t<4000;t++){const U=1+rnd(3),A=1+rnd(5),B=1+rnd(12);const nodes=Array.from({length:B},(_,v)=>[rnd(U+A),v+1+rnd(B+1-v),v+1+rnd(B+1-v)]);check(nodes,U,A)}
return {cases,rows,states,transitions,maxW,discrepancies:0};
}
console.log(JSON.stringify(run()));
