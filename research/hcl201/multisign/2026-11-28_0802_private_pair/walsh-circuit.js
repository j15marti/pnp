function walsh(rows){
 const vars=[...new Set(rows.flatMap(r=>r.v))].sort((a,b)=>a-b),ix=new Map(vars.map((v,i)=>[v,i])),w=Math.max(...rows.map(r=>r.v.length)),D=2**w,C=new Map();let events=0;
 const parity=x=>{let b=0;while(x){b^=1;x&=x-1}return b};
 for(const r of rows){const ok=new Set(r.ok),n=r.v.length;for(let s=0;s<2**n;s++){let c=0;for(let x=0;x<2**n;x++){events++;if(!ok.has(x))c+=parity(s&x)?-1:1}if(!c)continue;let mask=0n;for(let j=0;j<n;j++)if((s>>j)&1)mask|=1n<<BigInt(ix.get(r.v[j]));C.set(mask,(C.get(mask)||0)+c*D/2**n)}}
 const constant=C.get(0n)||0,terms=[...C].filter(([a,c])=>a&&c).map(([a,c],i)=>({id:i,a,c,b:Number(c>0),weight:Math.abs(c)}));const base=constant-terms.reduce((s,t)=>s+t.weight,0);
 function pack(order){const t=terms.map(r=>({...r})),cert=[];let gain=0,ops=0;for(;;){const piv=new Map();let conflict=null;const sorted=t.filter(r=>r.weight).sort((a,b)=>order==="desc"?b.weight-a.weight||a.id-b.id:order==="asc"?a.weight-b.weight||a.id-b.id:a.id-b.id);for(const r of sorted){let m=r.a,b=r.b,parents=new Set([r.id]);while(m){ops++;let k=m.toString(2).length-1;if(!piv.has(k)){piv.set(k,{m,b,parents});break}const p=piv.get(k);m^=p.m;b^=p.b;for(const i of p.parents){if(parents.has(i))parents.delete(i);else parents.add(i)}}if(!m&&b){conflict=[...parents].sort((a,b)=>a-b);break}}
 if(!conflict)break;let d=Math.min(...conflict.map(i=>t[i].weight));if(d<=0)throw Error("weight");let xor=0n,b=0;for(const i of conflict){xor^=t[i].a;b^=t[i].b;t[i].weight-=d}if(xor||!b)throw Error("bad circuit");gain+=2*d;cert.push({terms:conflict,weight:d})}
 // independent validation of all weight budgets and odd circuits
 const used=terms.map(()=>0);for(const p of cert){let x=0n,b=0;for(const i of p.terms){x^=terms[i].a;b^=terms[i].b;used[i]+=p.weight;ops++}if(x||b!==1)throw Error("circuit replay")}if(used.some((v,i)=>v>terms[i].weight))throw Error("credit");
 return {order,circuits:cert.length,gain,bound:base+gain,ops,cert}}
 const packs=["source","desc","asc"].map(pack);
 return {variables:vars,scale:D,constant,terms:terms.map(({a,...r})=>({...r,mask:a.toString(16)})),rawBound:base,packs,events}
}
module.exports={walsh};
