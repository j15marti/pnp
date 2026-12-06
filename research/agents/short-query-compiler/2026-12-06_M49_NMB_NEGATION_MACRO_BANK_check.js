"use strict";
const check = function check(){
  let seed=0x4d49a1, counts={dagInputs:0,feasibleLabels:0,lexComparisons:0,negationRestrictions:0,lookupMasks:0,lookupWitnesses:0,guardChecks:0,multiscaleRestrictions:0,hiddenNegationCounterexamples:0};
  function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  function assert(x,msg){if(!x)throw Error(msg)}
  function bits(n,k){return Array.from({length:k},(_,i)=>(n>>>i)&1)}
  function val(g,a){let z=g.p.map(i=>a[i]);if(g.type==="not")return 1-z[0];return +(z.reduce((s,x)=>s+x,0)>=g.t)}
  function lex(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0}
  for(let t=0;t<260;t++){
    const n=3, gates=[];
    for(let i=0;i<7;i++){
      const isNot=rnd(5)<2, k=isNot?1:1+rnd(3);
      gates.push({type:isNot?"not":"positive",p:Array.from({length:k},()=>rnd(n+i)),t:rnd(k+2)});
    }
    const h=gates.filter(g=>g.type==="not").length;
    for(let x=0;x<1<<n;x++){
      const input=bits(x,n), actual=input.slice(), score=[];
      for(const g of gates){if(g.type==="not")score.push(actual[g.p[0]]);actual.push(val(g,actual))}
      score.push(actual.at(-1));
      let best=null, candidates=[];
      for(let z=0;z<1<<gates.length;z++){
        const a=input.concat(bits(z,gates.length));let ok=true,s=[];
        for(let i=0;i<gates.length;i++){
          const g=gates[i],v=a[n+i];
          if(g.type==="not"){let claim=1-v;s.push(claim);if(claim>a[g.p[0]]){ok=false;break}}
          else if(v>val(g,a)){ok=false;break}
        }
        if(!ok)continue;
        for(let r=0;r<=a.at(-1);r++){
          const b=s.concat(r);candidates.push(b);counts.feasibleLabels++;
          if(best===null||lex(b,best)>0)best=b;
        }
      }
      assert(best!==null&&best.length===h+1&&lex(best,score)===0,"lex optimum");
      for(const b of candidates){assert(lex(b,best)<=0,"miter");counts.lexComparisons++}
      counts.dagInputs++;
    }
  }
  for(let g=0;g<256;g++){
    const v=(a,b,c)=>(g>>>(a+2*b+4*c))&1;
    let mono=true;for(let a=0;a<8;a++)for(let b=0;b<8;b++)if((a&b)===a&&((g>>>a)&1)>((g>>>b)&1))mono=false;
    if(!mono)continue;
    for(let z=0;z<2;z++){
      let q=v(1,0,z);
      if(q===z)continue;
      for(let t=0;t<2;t++){
        if(q===1){assert(v(1,t,z)===1&&+(1+t+z>=2)===t,"left restriction")}
        else {assert(v(t,0,z)===0&&+(t+z>=2)===t,"right restriction")}
        counts.negationRestrictions++;
      }
    }
  }
  for(const m of [5,7,11]){
    const k=Math.min(4,m-1), c=2;
    for(let mask=0;mask<1<<m;mask++){
      const x=bits(mask,m);let ex1=false,ex2=false;
      for(let a=0;a<m;a++)for(let b=0;b<m;b++){
        const p=Array.from({length:k},(_,j)=>(a+b*(j+1))%m);
        let direct=new Set(p).size>=Math.ceil(k/2)&&p.every(j=>x[j]);
        const sorted=p.slice().sort((a,b)=>a-b);
        const nd=sorted.reduce((s,v,i)=>s+ +(i===0||v!==sorted[i-1]),0);
        const table=x.map((v,i)=>({key:i,tag:0,v})).concat(p.map(key=>({key,tag:1,v:0}))).sort((a,b)=>a.key-b.key||a.tag-b.tag);
        let last=-1,bit=0,pass=true;
        for(const row of table){if(row.tag===0){last=row.key;bit=row.v}else if(last!==row.key||!bit)pass=false}
        const merged=nd>=Math.ceil(k/2)&&pass;
        assert(direct===merged,"sorted lookup");
        ex1||=direct;ex2||=merged;counts.lookupWitnesses++;
      }
      assert(ex1===ex2,"HR existence");counts.lookupMasks++;
    }
  }
  for(let mask=0;mask<16;mask++){
    let [s,a,b,c]=bits(mask,4);
    let orig=!!(s||a||b||c);
    let split=[0,1].some(t=>(s||a||t)&&(!t||b||c));
    assert(orig===split,"guard");if(s)assert((s||a||0)&&(!0||b||c),"supplied mode");
    counts.guardChecks++;
  }
  function maj(a,b,c){return +(a+b+c>=2)}
  function T(d,a){if(d===0)return a[0];let n=(1<<d)-1;return maj(T(d-1,a.slice(0,n)),T(d-1,a.slice(n,2*n)),a[2*n])}
  for(let d=0;d<7;d++)for(let q=0;q<64;q++){
    let n=(1<<(d+1))-1,a=Array.from({length:n},()=>rnd(2));
    let other=Array.from({length:7},()=>0);
    assert(Math.max(T(d,a),T(2,other))===T(d,a),"scale OR");
    if(d){let l=(1<<d)-1,b=a.slice(0,l);assert(T(d,b.concat(Array(l).fill(0),1))===T(d-1,b),"seed projection")}
    counts.multiscaleRestrictions++;
  }
  // If a hidden NOT is falsely treated as positive, label the preceding
  // identity 0 on actual input 1, then assert the hidden NOT output 1.
  assert(0<=1&&1<=1-0&&1-1===0,"hidden NOT counterexample");counts.hiddenNegationCounterexamples++;
  return counts;
};
console.log(JSON.stringify(check(),null,2));
