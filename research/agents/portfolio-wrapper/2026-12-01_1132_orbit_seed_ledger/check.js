'use strict';
function runChecks(corpus) {
  const check=(v,msg)=>{if(!v)throw Error(msg)};
  let rng=0x783b19a1;
  const rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng};
  const G=(g,x,y,z)=>(g>>>(x*4+y*2+z))&1;
  const good=(g,x,s)=>[0,1].every(y=>[0,1].some(z=>G(g,x^s,y,z)));
  const card=(g,s)=>[0,1,2,3].every(x=>[0,1].some(y=>[0,1].every(z=>!G(g,x^s,y,z))));
  let orbit=0,transcripts=0,wrongRejected=0,critical=0;
  for(let i=0;i<512;i++){
    const gs=[rand()&65535,rand()&65535];
    const cards=[[gs[0],0],[gs[0],3],[gs[1],1],[gs[1],2]];
    for(const [g,s] of cards) {
      check(card(g,s)===card(g,0),"card orbit");
      for(let w=0;w<4;w++){check(good(g,w,0)===good(g,w^s,s),"seed transport");orbit++}
    }
    const truth=cards.map(([g,s])=>Number(card(g,s)));
    for(let claims=0;claims<16;claims++){
      let accepted=false;
      for(let w0=0;w0<4;w0++)for(let w1=0;w1<4;w1++){
        const ok=cards.every(([g,s],j)=>((claims>>j)&1)?card(g,s):good(g,(j<2?w0:w1)^s,s));
        accepted ||= ok;
      }
      const correct=truth.every((v,j)=>v===((claims>>j)&1));
      check(accepted===correct,"false transcript or completeness");
      transcripts++;if(!correct)wrongRejected++;
    }
    critical+=truth.filter(v=>!v).length;
  }
  let windows=0,zeroMiss=0,maxVariantToAnchor=0;
  for(let j=0;j<200;j++){
    const weights=[5,7,11,13,17],K=rand()%35+5,seq=[],snap=[],miss=[];
    let live=[];
    for(let i=0;i<30;i++){
      let core=(rand()>>>16)%5, mask=(rand()>>>16)%16;
      seq.push([core,mask]);snap.push(live.slice());
      if(live.includes(core)){miss.push(0);continue}
      miss.push(weights[core]);
      if(weights[core]<=K){while(live.reduce((s,c)=>s+weights[c],0)+weights[core]>K)live.shift();live.push(core)}
    }
    for(let l=0;l<30;l++)for(let r=l+1;r<=30;r++){
      const keys=new Set(seq.slice(l,r).map(x=>x[0]));
      const H=[...keys].reduce((s,c)=>s+weights[c],0);
      const K0=snap[l].reduce((s,c)=>s+weights[c],0),P=miss.slice(l,r).reduce((a,b)=>a+b,0);
      check(H<=P+K0&&K0<=K,"carry");
      if(!P&&H)zeroMiss++;
      const variants=new Set(seq.slice(l,r).map(x=>x.join(":")));
      const W=[...variants].reduce((s,k)=>s+weights[Number(k.split(":")[0])],0);
      maxVariantToAnchor=Math.max(maxVariantToAnchor,W/H);windows++;
    }
  }
  let graphs=0,coverTests=0;
  for(let n=1;n<=5;n++){
    const edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push([i,j]);
    for(let mask=0;mask<2**edges.length;mask++){
      const es=edges.filter((_,j)=>(mask>>j)&1),col=Array(n).fill(-1);
      function color(v,k){if(v===n)return true;for(let c=0;c<k;c++){if(es.some(([a,b])=>b===v&&col[a]===c))continue;col[v]=c;if(color(v+1,k))return true;col[v]=-1}return false}
      let chi=1;while(!color(0,chi))chi++;
      const covers=new Set();
      for(let x=0;x<2**es.length;x++){
        let covered=(1<<n)-1;
        es.forEach(([a,b],i)=>{covered &= ~(1<<(((x>>i)&1)?a:b))});
        covers.add(covered);coverTests++;
      }
      const dp=Array(1<<n).fill(n+1);dp[0]=0;
      for(let s=0;s<dp.length;s++)for(let c of covers)dp[s|c]=Math.min(dp[s|c],dp[s]+1);
      check(dp[(1<<n)-1]===chi,"color/seed cover");
      graphs++;
    }
  }
  const pcm=[];
  for(let n of [4,6,12]){
    const sat=x=>Array.from({length:n},(_,i)=>((x>>((i+n-1)%n))&1)+((x>>i)&1)+((x>>((i+1)%n))&1)).every(k=>k===1);
    const sols=Array.from({length:1<<n},(_,x)=>x).filter(sat);
    check(sols.length===(n%3===0?3:0),"PCM count");
    let checks=0;
    for(let s=0;s<16;s++){
      let count=0;for(let x=0;x<1<<n;x++){if(sat(x^s))count++;checks++}
      check(count===sols.length,"PCM signed count");
      for(let w of sols)check(sat((w^s)^s),"PCM lift");
    }
    pcm.push({n,solutions:sols.length,masks:16,checks});
  }
  const rec=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");
  check(!!rec,"RANDOM source");
  let fnv=2166136261;for(let ch of rec.dimacs)fnv=Math.imul(fnv^ch.charCodeAt(0),16777619)>>>0;
  const hash=fnv.toString(16).padStart(8,"0");
  check(hash===rec.checksum_fnv1a32&&rec.dimacs.length*8===rec.encoded_bits_ascii,"source checksum/length");
  const clauses=rec.dimacs.trim().split(/\n/).filter(l=>!l.startsWith("p")&&!l.startsWith("c")).map(l=>l.trim().split(/\s+/).map(Number).filter(x=>x!==0));
  function solve(cs){
    let calls=0;
    function go(a){calls++;for(;;){let unit=0,all=true;
      for(let c of cs){let sat=false,free=0,last=0;for(let l of c){let v=a[Math.abs(l)];if(v===0){free++;last=l}else if(v===(l>0?1:-1)){sat=true;break}}
        if(sat)continue;all=false;if(!free)return false;if(free===1){unit=last;break}}
      if(all)return true;if(!unit)break;a[Math.abs(unit)]=unit>0?1:-1}
      let v=1;while(v<a.length&&a[v])v++;if(v===a.length)throw Error("branch");
      for(let sign of [1,-1]){let b=a.slice();b[v]=sign;if(go(b))return true}return false
    }
    return {sat:go(new Int8Array(rec.nvars+1)),calls};
  }
  let random=[];
  for(let s=0;s<8;s++){
    const c=clauses.map(c=>c.map(l=>Math.abs(l)<=3&&((s>>(Math.abs(l)-1))&1)?-l:l));
    const res=solve(c);check(!res.sat,"RANDOM signed UNSAT");random.push(res.calls);
  }
  return {orbit,transcripts,wrongRejected,critical,windows,zeroMiss,maxVariantToAnchor,graphs,coverTests,pcm,random:{bits:rec.encoded_bits_ascii,fnv:hash,variables:rec.nvars,clauses:clauses.length,calls:random}};
}
const fs=require('fs');console.log(JSON.stringify(runChecks(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
