// CLOCK-SOI-IEF finite semantic controls; run: node <this-file>
const counts={maps:0,coverTables:0,roundTrips:0,idempotence:0,capacity:0,rankCounts:0,framing:0};
for(let v=0;v<81;v++){
 let a=v, f=[];for(let j=0;j<4;j++){f.push(a%3);a=Math.floor(a/3)}counts.maps++;
 for(let x=0;x<2;x++){
 const F=[0,1,2,3].filter(p=>f[p]===x);
 for(let m=0;m<625;m++){
 let b=m, table=[];for(let j=0;j<4;j++){table.push(b%5);b=Math.floor(b/5)}
 if(table.some(p=>p!==4&&!F.includes(p))||F.some(p=>!table.includes(p)))continue;
 counts.coverTables++;if(F.length>table.length)throw Error("capacity");counts.capacity++;
 const A=p=>table.indexOf(p);
 for(const p of F){if(table[A(p)]!==p)throw Error("round trip");counts.roundTrips++}
 for(let i=0;i<4;i++)if(table[i]!==4){let c=A(table[i]);if(c>i||A(table[c])!==c)throw Error("idempotence");counts.idempotence++}
 }
 }
}
for(let mask=0;mask<65536;mask++){
 const F=Array.from({length:16},(_,i)=>i).filter(i=>(mask>>>i)&1);
 const D=i=>i<F.length?F[i]:null;
 let l=0,r=16;while(l<r){const m=Math.floor((l+r)/2);if(D(m)!==null)l=m+1;else r=m}
 if(l!==F.length)throw Error("rank count");counts.rankCounts++;
}
for(let d=0;d<=10;d++){const seen=new Set();for(let n=0;n<=d;n++)for(let i=0;i<2**n;i++){
 const v=(2**n)+i;if(seen.has(v)||v>=2**(d+1))throw Error("framing");seen.add(v);counts.framing++;
}if(seen.size!==2**(d+1)-1)throw Error("framing size")}
console.log(JSON.stringify(counts));
