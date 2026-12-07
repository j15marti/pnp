// M49-DVA finite controls. Run: node this_file.js
"use strict";
const assert=(x,msg)=>{if(!x)throw new Error(msg)};
const pop=x=>{let p=0;while(x){p^=1;x&=x-1;}return p};
const bank=(z,l,r)=>Array.from({length:l},(_,i)=>(z>>>(i*r))&((1<<r)-1));
const mul=(H,u)=>H.reduce((v,h,i)=>v^(((u>>>i)&1)?h:0),0);
const pref=H=>H.map((_,i)=>mul(H,(1<<(i+1))-1));
let maps=0, scalar=0, identity=0, decode=0, injection=0, rejected=0, fingerprints=0;
for(let q=0;q<=2;q++)for(let l=1;l<=2;l++)for(let r=1;r<=2;r++){
 const X=1<<q,U=1<<l,V=1<<r,N=X*U*V*2;
 const pack=(x,u,v,t)=>(((x*U+u)*V+v)*2+t);
 for(let mask=0;mask<(1<<X);mask++)for(let b=0;b<(1<<(l*r));b++){
  const H=bank(b,l,r), counts=Array(N).fill(0), fixed=Array(N);
  let sat=0;for(let x=0;x<X;x++)sat+=(mask>>>x)&1;
  for(let x=0;x<X;x++)for(let u=0;u<U;u++)for(let v=0;v<V;v++)for(let t=0;t<2;t++){
   const a=pack(x,u,v,t), f=pack(x,u,v,t^((t&&((mask>>>x)&1)&&v===mul(H,u))?1:0));
   counts[f]++;fixed[a]=f===a;
  }
  assert(counts.filter(z=>z===0).length===sat*U,"defect count");
  assert(counts.every(z=>z<=2),"multiplicity");maps++;
  for(let i=1;i<=l;i++)for(let z=0;z<V;z++){
   const u=(1<<i)-1;let yes=false,idValid=true;
   for(let x=0;x<X;x++){let a=pack(x,u,z,1);yes||=counts[a]===0;idValid&&=fixed[a];}
   assert(yes===(sat>0&&mul(H,u)===z),"root");
   assert(idValid===!yes,"identity counterstrategy");scalar++;identity++;
  }
 }
}
const cp=s=>({...s});
const ABORT=Symbol("missing raw cell");
function verify(st,i,z,raw){
 function read(a){if(st.idx===a)return st.val;const v=raw(a);st.idx=a;st.val=v;return v;}
 // candidate-dependent extra read and order; all are charged, even if not necessary.
 read((z+i)%st.l);
 let y=0;
 for(let j=0;j<=i;j++)y^=read((z&1)?i-j:j);
 if(i===0)st.cat^=y; // restores catalyst on the first query, even on false claims
 return y===z;
}
for(let l=1;l<=3;l++)for(let r=1;r<=2;r++){
 const V=1<<r, seen=Array.from({length:l},()=>new Map());
 for(let b=0;b<(1<<(l*r));b++)for(let c=0;c<V;c++){
  const H=bank(b,l,r),Y=pref(H);
  let st={l,idx:-1,val:0,cat:c^Y[0]};
  for(let i=0;i<l;i++){
   const cut=cp(st), actual=cp(st),dict=new Map();
   for(let j=i;j<l;j++)assert(verify(actual,j,Y[j],a=>{dict.set(a,H[a]);return H[a]})===true,"true suffix");
   assert(actual.cat===c,"restore actual");
   let replay=cp(cut),recovered=[];
   for(let j=i;j<l;j++){
    let winners=[];
    for(let z=0;z<V;z++){
     const candidate=cp(replay);
     try {if(verify(candidate,j,z,a=>{if(!dict.has(a))throw ABORT;return dict.get(a)}))winners.push([z,candidate]);}
     catch(e){if(e!==ABORT)throw e;rejected++;}
    }
    assert(winners.length===1&&winners[0][0]===Y[j],"unique replay acceptance");
    recovered.push(winners[0][0]);replay=winners[0][1];decode++;
   }
   assert(replay.cat===c,"restore replay");
   const key=JSON.stringify([Y.slice(0,i),cut,[...dict].sort((a,b)=>a[0]-b[0])]);
   const target=JSON.stringify([recovered,c]);
   assert(!seen[i].has(key)||seen[i].get(key)===target,"injectivity");
   seen[i].set(key,target);injection++;
   // correctness for every possible claim, including false claims
   for(let z=0;z<V;z++)assert(verify(cp(st),i,z,a=>H[a])===(Y[i]===z),"scalar correctness");
   assert(verify(st,i,Y[i],a=>H[a]),"advance true history");
  }
 }
}
for(let r=1;r<=4;r++)for(let h=1;h<=2;h++)for(let d=1;d<(1<<r);d++){
 let hit=0,total=1<<(r*h);
 for(let b=0;b<total;b++)if(bank(b,h,r).every(row=>pop(row&d)===0))hit++;
 assert(hit*(1<<h)===total,"fingerprint collision");fingerprints++;
}
console.log(JSON.stringify({maps,scalar,identity,decode,injection,aborted_candidate_paths:rejected,fingerprints,failures:0}));
