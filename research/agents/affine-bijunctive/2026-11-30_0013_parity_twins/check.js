// Independent deterministic checker, node check.js
function run(){
 const A=(x,m)=>{if(!x)throw Error(m)};
 const block=(p,q,r,a,b,c,j)=>j===0?[[p,-a,b],[q,-b,c],[r,a,-c],[a,b,c],[-a,-b,-c]]:j===1?[[p,-a,b],[q,-b,-c],[r,a,c],[a,b,-c],[-a,-b,c]]:[[p,a,-b],[q,-b,-c],[r,a,c],[-a,b,c],[-a,b,-c]];
 const formula=(g,yes)=>{let n=3*g,F=[];for(let i=0;i<g;i++){let x=3*i+1,y=x+1,z=x+2,Y=3*((i+1)%g)+2;[[x,y,Y],[x,-y,-Y],[-x,z,z],[-x,-z,-z]].forEach(([p,q,r],j)=>{F.push(...block(p,q,r,n+1,n+2,n+3,j<3?0:yes?2:1));n+=3})}return {F,n}};
 const val=(l,x)=>((x>>(Math.abs(l)-1))&1)===+(l>0);
 const energy=(F,x)=>F.reduce((s,c)=>s+ +!c.some(l=>val(l,x)),0);
 const ts=[0,1,2].map(j=>Array.from({length:8},(_,i)=>{let h=Array(6).fill(0);for(let k=0;k<8;k++)h[energy(block(1,2,3,4,5,6,j),i+(k<<3))]++;return h}));
 const w=(j,a,b,c)=>BigInt(ts[j][a+2*b+4*c][0]);
 for(let i=0;i<8;i++){let p=(i&1)+((i>>1)&1)+((i>>2)&1);A(ts[0][i][0]===2*p&&ts[1][i][0]===2*p,"projection")}
 const M=(yes)=>[0,1].map(a=>[0,1].map(b=>{let s=0n;for(let x=0;x<2;x++)for(let z=0;z<2;z++)s+=w(0,x,a,b)*w(0,x,1-a,1-b)*w(0,1-x,z,z)*w(yes?2:1,1-x,1-z,1-z);return s}));
 const no=M(false),yes=M(true);A(no[0][0]===0n&&no[1][1]===0n&&no[0][1]===96n&&no[1][0]===96n,"NO M");A(yes[0][0]===96n&&yes[1][1]===96n&&yes[0][1]===224n&&yes[1][0]===224n,"YES M");
 let f=formula(1,false).F,h=formula(1,true).F, hist=[Array(21).fill(0),Array(21).fill(0)];
 for(let x=0;x<32768;x++){for(let i=0;i<f.length;i++)A((f[i].filter(l=>val(l,x)).length%2)===(h[i].filter(l=>val(l,x)).length%2),"parity");hist[0][energy(f,x)]++;hist[1][energy(h,x)]++}A(hist[0][0]===0&&hist[1][0]===192,"SAT count");
 let checks=0;
 for(let g=1;g<=4;g++)for(let v of [false,true]){let s=0n;for(let i=0;i<2**(3*g);i++){let p=1n;for(let j=0;j<g;j++){let x=(i>>(3*j))&1,y=(i>>(3*j+1))&1,z=(i>>(3*j+2))&1,Y=(i>>(3*((j+1)%g)+1))&1;p*=w(0,x,y,Y)*w(0,x,1-y,1-Y)*w(0,1-x,z,z)*w(v?2:1,1-x,1-z,1-z)}s+=p;checks++}A(s===(v?320n**BigInt(g)+(-128n)**BigInt(g):96n**BigInt(g)+(-96n)**BigInt(g)),"weighted ring")}
 const rows=[];
 for(let g of [1,3,9,27,81,243,729]){
 let {F,n}=formula(g,false),G=formula(g,true).F;const validate=(H)=>{let P=Array(n+1).fill(0),Q=P.slice(),S=new Set(),adj=Array.from({length:n+1},()=>[]);for(let c of H){let v=c.map(Math.abs);A(new Set(v).size===3,"distinct");let key=c.slice().sort((a,b)=>a-b).join(",");A(!S.has(key),"duplicate");S.add(key);for(let l of c){(l>0?P:Q)[Math.abs(l)]++;adj[Math.abs(l)].push(...v)}}A(P.slice(1).every((p,i)=>p===2&&Q[i+1]===2)&&3*H.length===4*n,"balance");let seen=new Set([1]),q=[1];for(let i of q)for(let j of adj[i])if(!seen.has(j)){seen.add(j);q.push(j)}A(seen.size===n,"connected")};validate(F);validate(G);
 A(F.every((c,i)=>c.every((l,j)=>Math.abs(l)===Math.abs(G[i][j]))&&c.filter(l=>l>0).length===G[i].filter(l=>l>0).length),"descriptor");
 let dim=H=>`p cnf ${n} ${H.length}\n`+H.map(c=>c.join(" ")+" 0\n").join("");rows.push({g,n,m:F.length,N:8*dim(F).length,N_yes:8*dim(G).length,countNo:"0",countYes:(320n**BigInt(g)+(-128n)**BigInt(g)).toString()});
 }
 return {localWords:192,pointwiseWords:32768,fullTargetWords:65536,weightedSourceWords:checks,hist,rows};
}
console.log(JSON.stringify(run(),null,2));
