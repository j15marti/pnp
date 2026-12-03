// ABI-CLB-1 deterministic exact checker. Run with node.
const check = function () {
  let seed=0x5318f3c1;
  const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
  const assert=(a,m)=>{if(!a)throw Error(m);};
  const pop=x=>{let n=0;while(x){x&=x-1n;n++;}return n;};
  const bit=(x,i)=>Number((x>>BigInt(i))&1n);
  function basis(vs){const piv=new Map(),keep=[];for(let j=vs.length-1;j>=0;j--){let x=vs[j];while(x){const p=x.toString(2).length-1;if(piv.has(p))x^=piv.get(p);else{piv.set(p,x);keep.push(j);break;}}}return keep;}
  function sampleBasis(vs,dim){let keep=[],samples=[],tests=0;for(let j=vs.length-1;j>=0;j--){let mask=0;for(let m=0;m<2**keep.length;m++){if(samples.every(i=>keep.reduce((v,k,t)=>v^(((m>>t)&1)?bit(vs[k],i):0),0)===bit(vs[j],i))){mask=m;break;}}
    let x=vs[j];for(let t=0;t<keep.length;t++)if((mask>>t)&1)x^=vs[keep[t]];
    tests++;if(x){let i=0;while(i<dim&&!bit(x,i))i++;assert(i<dim,"bad witness");samples.push(i);keep.push(j);}
  }return {keep,tests};}
  function game(prefix,B,F,H,keep){let s=0,q=0;const idx=prefix.map(t=>t==='Y'?q++:s++);function rec(i,w,y){if(i===prefix.length){if(!H[w])return false;let z=F[w];for(let j=0;j<q;j++)if((y>>j)&1)z^=B[w][j];return z===0;}const t=prefix[i],b=1<<idx[i];if(t==='Y'){if(keep&&!keep.has(idx[i]))return rec(i+1,w,y);return rec(i+1,w,y)||rec(i+1,w,y|b);}const a=rec(i+1,w,y);return t==='U'?a&&rec(i+1,w|b,y):a||rec(i+1,w|b,y);}return rec(0,0,0);}
  function certificate(prefix,B,F,m,keep){let s=0,q=0;const idx=prefix.map(t=>t==='Y'?q++:s++);function rec(i,w){if(i===prefix.length){return Array.from({length:m},(_,a)=>{let v=BigInt((F[w]>>a)&1)<<BigInt(q);for(let j=0;j<q;j++)if(keep.has(j)&&((B[w][j]>>a)&1))v|=1n<<BigInt(j);return [v,1n<<BigInt(w)];});}const j=idx[i];if(prefix[i]==='U')return rec(i+1,w).concat(rec(i+1,w|(1<<j)));const rows=rec(i+1,w);if(!keep.has(j))return rows;const p=rows.findIndex(r=>bit(r[0],j));if(p<0)return rows;const pivot=rows[p];return rows.filter((_,k)=>k!==p).map(r=>bit(r[0],j)?[r[0]^pivot[0],r[1]|pivot[1]]:r);}
  const rows=rec(0,0);const bad=rows.find(r=>r[0]===(1n<<BigInt(q)));return bad?bad[1]:0n;}
  function expanded(prefix,B,F,m,selected){let s=0,q=0;const idx=prefix.map(t=>t==='Y'?q++:s++);const vars=new Map(),rows=[];for(let w=0;w<B.length;w++){if(!bit(selected,w))continue;let hist=0,seen=0;const ids=[];for(let i=0;i<prefix.length;i++){if(prefix[i]==='U'){hist|=((w>>idx[i])&1)<<seen;seen++;}else{const key=idx[i]+":"+hist;if(!vars.has(key))vars.set(key,vars.size);ids[idx[i]]=vars.get(key);}}
    for(let a=0;a<m;a++){let v=0n;for(let j=0;j<q;j++)if((B[w][j]>>a)&1)v^=1n<<BigInt(ids[j]);rows.push([v,(F[w]>>a)&1]);}}
    const piv=new Map();for(let [v,b] of rows){while(v){const p=v.toString(2).length-1;if(!piv.has(p)){piv.set(p,[v,b]);break;}const r=piv.get(p);v^=r[0];b^=r[1];}if(!v&&b)return false;}return true;}
  let roots=0,acq=0,certs=0,certmax=0,drop=0,strict=0;
  for(let trial=0;trial<2400;trial++){
    const q=1+rng(5),s=1+rng(4),m=1+rng(3);let prefix=[...Array(q).fill('Y'),...Array.from({length:s},()=>trial<1200?'U':(rng(2)?'U':'E'))];for(let i=prefix.length-1;i>0;i--){const j=rng(i+1);[prefix[i],prefix[j]]=[prefix[j],prefix[i]];}
    const B=Array.from({length:2**s},()=>Array.from({length:q},()=>rng(2**m))),F=B.map(()=>rng(2**m)),H=B.map(()=>trial<1200?1:rng(2));
    if(trial%4===0)for(let w=0;w<B.length;w++)for(let j=1;j<q;j++)B[w][j]=B[w][0];
    const profiles=Array.from({length:q},(_,j)=>B.reduce((a,row,w)=>a|(H[w]?BigInt(row[j])<<BigInt(w*m):0n),0n));
    const keep=basis(profiles),sampling=sampleBasis(profiles,B.length*m);assert(keep.join()===sampling.keep.join(),"acquisition mismatch");acq+=sampling.tests;
    const full=game(prefix,B,F,H),small=game(prefix,B,F,H,new Set(keep));assert(full===small,"root mismatch");roots++;drop+=q-keep.length;if(keep.length<q)strict++;
    if(trial<1200){const sel=certificate(prefix,B,F,m,new Set(keep));assert(Boolean(sel)===!full,"certificate truth");if(sel){assert(pop(sel)<=2**keep.length,"history bound");assert(!expanded(prefix,B,F,m,sel),"selected original expansion feasible");certs++;certmax=Math.max(certmax,pop(sel));}}
  }
  let tight=0,proper=0;
  for(let k=1;k<=8;k++){const B=[],F=[],prefix=[];for(let i=0;i<k;i++)prefix.push('Y','U');for(let w=0;w<2**k;w++){B.push(Array.from({length:k},(_,i)=>+(Math.floor(w/2**(i+1))===0)));F.push(+(w===0));}
    const full=(1n<<BigInt(2**k))-1n;assert(!expanded(prefix,B,F,1,full),"tight control true");const sel=certificate(prefix,B,F,1,new Set(Array.from({length:k},(_,i)=>i)));assert(pop(sel)===2**k,"tight provenance not full");tight++;
    if(k<=6)for(let w=0;w<2**k;w++){assert(expanded(prefix,B,F,1,full^(1n<<BigInt(w))),"proper subset inconsistent");proper++;}
  }
  return {roots,acq,certs,certmax,drop,strict,tight,proper,discrepancies:0};
};
console.log(JSON.stringify(check(),null,2));
