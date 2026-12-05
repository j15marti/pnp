"use strict";
function checker(){
  let count={families:0,targets:0,certificates:0,prefix_cases:0,decoder_roundtrips:0,root_decisions:0,coset_projection_checks:0}, seed=12052026;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const check=(x,msg)=>{if(!x)throw Error(msg)};
  const family=(H,M)=>{
    count.families++;
    for(let y=0;y<1<<M;y++){
      let exact=!H.includes(y), min=M+1;
      for(let S=0;S<1<<M;S++){
        const cert=H.every(h=>((h^y)&S)!==0);
        if(cert)min=Math.min(min,pop(S));
        check(cert===!H.some(h=>(h&S)===(y&S)),"certificate equivalence");count.certificates++;
      }
      check((min<=M)===exact,"existence of certificate");count.targets++;
    }
    for(let k=1;k<=M;k++){
      const mask=(1<<k)-1;
      const prefix= new Set(H.map(h=>h&mask));
      let bad=0;
      for(let y=0;y<1<<M;y++){
        const reject=!prefix.has(y&mask);
        const root=reject||!H.includes(y);
        check(root===!H.includes(y),"root exact");count.root_decisions++;
        if(!reject)bad++;
        if(reject)for(const h of H)check(((h^y)&mask)!==0,"strategy response");
      }
      check(bad===prefix.size*(1<<(M-k)),"prefix count");
      for(let r=0;r<=Math.floor(k/2);r++){
        let ball=0, seen=new Set();
        for(let e=0;e<=mask;e++)if(pop(e)<=r){
          ball++;
          for(let h of H)for(let suffix=0;suffix<1<<(M-k);suffix++){
            let y=((h&mask)^e)|(suffix<<k);
            check(pop((y^h)&mask)<=r,"decoder");seen.add(y);count.decoder_roundtrips++;
          }
        }
        check(seen.size<=H.length*ball*(1<<(M-k)),"ball count");
        for(let y=0;y<1<<M;y++)check(seen.has(y)===H.some(h=>pop((h^y)&mask)<=r),"exact range");
        count.prefix_cases++;
      }
    }
  };
  for(let f=1;f<256;f++)family(Array.from({length:8},(_,i)=>i).filter(i=>f>>i&1),3);
  for(let i=0;i<64;i++){let M=4+(rand()%4), h=1+(rand()%8), H=[];for(let j=0;j<h;j++)H.push(rand()&((1<<M)-1));family([...new Set(H)],M)}
  for(let M=2;M<=7;M++)for(let z=0;z<64;z++){
    let C=new Set([0]);for(let j=0;j<M-1;j++){let v=rand()&((1<<M)-1);for(let c of [...C])C.add(c^v)}
    let out=Array.from({length:1<<M},(_,i)=>i).find(v=>!C.has(v));if(out===undefined)continue;
    let d=M+1;for(let v=1;v<1<<M;v++)if([...C].every(c=>pop(c&v)%2===0))d=Math.min(d,pop(v));
    for(let S=0;S<1<<M;S++)if(pop(S)<d){
      let A=new Map(), B=new Map();for(let c of C){let a=c&S,b=(c^out)&S;A.set(a,(A.get(a)||0)+1);B.set(b,(B.get(b)||0)+1)}
      check(A.size===1<<pop(S),"full projection");check([...A].every(([x,n])=>B.get(x)===n),"coset uniformity");count.coset_projection_checks++;
    }
  }
  return count;
}
console.log(JSON.stringify(checker(),null,2));
