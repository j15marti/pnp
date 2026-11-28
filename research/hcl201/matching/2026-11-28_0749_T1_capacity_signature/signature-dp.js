
function enumerateSignatures(R,B,pins,cap){
 let base=R.map(r=>2-r.P.reduce((a,[x,s])=>a+(pins.has(x)?pins.get(x)^s:B.includes(x)?s:0),0)),
 cols=B.map(v=>R.map(r=>r.P.reduce((a,[x,s])=>a+(x===v?2*s-1:0),0))),total=R.map(r=>r.P.filter(([x])=>!pins.has(x)&&!B.includes(x)).length);
 let D=new Map([[JSON.stringify(base),{a:base,w:0n}]]),events=0,peak=1,stage=0;
 for(let i=0;i<B.length;i++){let E=new Map(D);for(let {a,w} of D.values()){events+=a.length;let z=a.map((x,j)=>x+cols[i][j]),k=JSON.stringify(z);if(!E.has(k))E.set(k,{a:z,w:w|(1n<<BigInt(i))});if(E.size>cap)return {status:"UNKNOWN",stage:i+1,events,peak:Math.max(peak,E.size),cap};}D=E;stage++;peak=Math.max(peak,D.size)}
 let orbits=new Set();for(let {a,w} of D.values()){let direct=base.map((x,j)=>x+cols.reduce((s,c,i)=>s+(((w>>BigInt(i))&1n)?c[j]:0),0));if(JSON.stringify(direct)!==JSON.stringify(a))throw Error("signature witness");let k=JSON.stringify(a),m=JSON.stringify(a.map((x,i)=>total[i]-x));orbits.add(k<m&&D.has(m)||!D.has(m)?k:m)}
 return {status:"EXACT",stage,count:D.size,orbits:orbits.size,events,peak}
}

// Add function above to capacity.js and insert localSig/globalSig immediately before graph diffusion. Return these values to reproduce signature-dp.json.
