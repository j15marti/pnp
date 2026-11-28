function rowReplay(D,trace,owners,cap=3500000){
 let ops=0;const tick=()=>{if(++ops>cap)throw Error("replay cap")};
 let P=trace.map(({v})=>{let x=BigInt("0x"+v);return [1n<<BigInt(x.toString(2).length-1),x]});
 let t=0n;const red=x=>{for(let [p,v] of P){tick();if(x&p)x^=v}return x};const R=D.map(A=>{t^=A[0];return [...new Set(A.map(x=>red(x^A[0])))]});t=red(t);
 if(R.some(A=>A.length!==3))throw Error("not triangle");
 const cols=R.flatMap(A=>A.slice(1)),n=cols.length,bits=Array.from({length:n},(_,j)=>1n<<BigInt(j));
 const equations=new Map();
 for(let j=0;j<n;j++){let v=cols[j];while(v){let p=v&-v;v^=p;equations.set(p,(equations.get(p)||0n)^bits[j]);tick()}}
 let row=Array.from(equations,([p,x])=>[x,Number(Boolean(t&p))]);if([...equations.keys()].reduce((a,x)=>a|x,0n)&t^t){} // target consistency checked below
 const active=[...equations.keys()].reduce((a,x)=>a|x,0n);if(t&~active)throw Error("target outside active coordinates");
 let k=0,pivot=[];
 for(let j=0;j<n&&k<row.length;j++){let i=k;while(i<row.length&&!(row[i][0]&bits[j])){i++;tick()}if(i===row.length)continue;[row[k],row[i]]=[row[i],row[k]];for(let h=0;h<row.length;h++){tick();if(h!==k&&(row[h][0]&bits[j])){row[h][0]^=row[k][0];row[h][1]^=row[k][1]}}pivot.push(j);k++}
 if(row.some(([a,b])=>!a&&b))throw Error("inconsistent envelope");
 const free=bits.map((_,j)=>j).filter(j=>!pivot.includes(j));let part=0n;for(let i=0;i<k;i++)if(row[i][1])part|=bits[pivot[i]];
 const nulls=free.map(j=>{let w=bits[j];for(let i=0;i<k;i++){tick();if(row[i][0]&bits[j])w|=bits[pivot[i]]}return w});
 function signature(w,ids){let y=0;for(let i=0;i<ids.length;i++){let j=ids[i];if(w&bits[2*j])y|=1<<(2*i);if(w&bits[2*j+1])y|=1<<(2*i+1)}return y}
 function projWord(w,ids){let y=0n;ids.forEach((i,j)=>{if(w&(1<<(2*j)))y^=R[i][1];if(w&(2<<(2*j)))y^=R[i][2]});return y}
 let idx=new Map();R.forEach((A,i)=>[A[1],A[2],A[1]^A[2]].forEach(v=>{if(!idx.has(v))idx.set(v,[]);idx.get(v).push(i)}));let pairs=new Set();for(let a of idx.values())for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)pairs.add(a[i]+":"+a[j]);
 let good=[],hist={};for(let s of pairs){let ids=s.split(":").map(Number),p=signature(part,ids),L=new Set([p]);for(let w of nulls){tick();let v=signature(w,ids);if(!L.has(p^v))for(let u of [...L])L.add(u^v)}
 // Enumerate exactly allowed joint original choices, not just relaxed syndromes.
 const map=new Map();for(let a=0;a<3;a++)for(let b=0;b<3;b++){let w=a+(b<<2);if(!L.has(w))continue;let y=projWord(w,ids);if(!map.has(y))map.set(y,[a,b])}
 // Important: the nonlinear local assignments must be in global linear fiber, stronger than merely syndrome in fiber; equivalence follows since same group syndrome allows replacement of local coordinates.
 let key=map.size;hist[key]=(hist[key]||0)+1;if(map.size<7)good.push({ids,owners:ids.map(i=>owners[i]),allowed:[...map].map(([v,w])=>[v.toString(16),w]),coordinateFiber:[...L].sort((a,b)=>a-b)});
 }
 let used=new Set(),selected=[];for(let a of good){if(a.ids.some(i=>used.has(i)))continue;for(let i of a.ids)used.add(i);selected.push(a)}
 let newD=R.filter((_,i)=>!used.has(i));for(let a of selected)newD.push(a.allowed.map(([v])=>BigInt("0x"+v)));
 let shift=0n;newD=newD.map(A=>{if(!A.length)throw Error("empty pair");shift^=A[0];return A.map(x=>x^A[0])});t^=shift;
 const bb=new Map();function add(v){for(let [p,x] of bb){tick();if(v&p)v^=x}if(v)bb.set(1n<<BigInt(v.toString(2).length-1),v)}for(let A of newD)for(let v of A)add(v);let left=t;for(let [p,v] of bb){tick();if(left&p)left^=v}
 return {rowRank:k,free:free.length,hist,productive:good.length,selectedCount:selected.length,selected,newOwners:newD.length,newRank:bb.size,targetOutside:Boolean(left),newWordCount:newD.reduce((a,x)=>a+x.length,0),ops,claim:"Exact disjoint group support restriction and fusion in already verified period quotient; original owner ids and local reverse option choices retained; no native reconstruction implementation"};
}
module.exports={rowReplay};
