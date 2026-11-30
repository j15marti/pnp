"use strict";
function main(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const W=[[-1,5,6],[-2,3,4],[2,-3,4],[1,3,-4],[1,2,-4],[-1,-2,-3]],P=[[2,5,-4],[1,3,-2],[-2,1,-4],[-5,6,-3],[5,-1,4],[-3,2,4],[-5,3,-1]],A=[[4,-2,9],[5,1,2],[4,-7,-2],[-8,5,-3],[6,8,-5],[-3,-1,8],[3,7,1],[-4,-7,-6],[-6,3,-4],[6,-5,-1],[7,2,-8]];
 const bit=(x,i)=>(x>>i)&1,pc=x=>{let a=0;for(;x;x&=x-1)a++;return a};
 const truth=(x,v)=>bit(x,Math.abs(v)-1)^+(v<0),def=(x,row)=>1^(truth(x,row[0])^truth(x,row[1])^truth(x,row[2]));
 const hist=(rows,p,k)=>Array.from({length:1<<k},(_,b)=>{let h=Array(rows.length+1).fill(0);for(let x=0;x<(1<<p);x++)h[rows.reduce((s,r)=>s+def(x|(b<<p),r),0)]++;return h});
 const wh=hist(W,4,2),ph=hist(P,5,1),ah=hist(A,8,1);
 assert(JSON.stringify(wh)==JSON.stringify([[1,0,7,0,7,0,1],[0,4,0,8,0,4,0],[0,4,0,8,0,4,0],[1,0,7,0,7,0,1]]),"W");
 assert(ah[0][1]===1&&ah[0][3]===48&&ah[1][2]===13&&ph[1][0]===1&&ph[1][2]===9&&ph[0][1]===3,"pins");
 const cuts=Array.from({length:4096},()=>Array(25).fill(0));let minMargin=100;
 for(let s=0;s<4096;s++)for(let hub=0;hub<8;hub++){let c=0;for(let i=0;i<12;i++){c+=bit(s,i)^bit(s,(i+1)%12);c+=bit(s,i)^bit(hub,i%3)}cuts[s][c]++;let d=Math.min(pc(s),12-pc(s));if(d)minMargin=Math.min(minMargin,c-d)}
 assert(minMargin===2,"cut margin");
 const coeff=Array.from({length:2},(_,b)=>Array.from({length:4096},(_,s)=>{let d=pc(s);return d&&d<=6&&!(b===1&&d===6)?BigInt(cuts[s][d+2])*4n**BigInt(d+2):0n}));
 const table=coeff.map(a=>{let z=a.slice();for(let j=0;j<12;j++)for(let s=0;s<4096;s++)if(bit(s,j))z[s]+=z[s^(1<<j)];return z.map(v=>v+168n)});
 // Independent coefficient extraction: convolve all 24 wire histograms, then
 // combine the exact change in the 12 distinct incident soft rows.
 const mul=(a,b,cap)=>{let out=Array(cap+1).fill(0n);for(let i=0;i<a.length&&i<=cap;i++)for(let j=0;j<b.length&&i+j<=cap;j++)out[i+j]+=BigInt(a[i])*BigInt(b[j]);return out};
 const polys=Array.from({length:25},(_,c)=>{let a=[1n];for(let j=0;j<24;j++)a=mul(a,wh[j<c?1:0],14);return a});
 let stateChecks=0;
 for(let b=0;b<2;b++)for(let k=0;k<96;k++){let D=(k*1193+17*b)&4095;let v=0n;for(let s=0;s<4096;s++){let d=pc(s);if(d>6||(d===6&&b===1))continue;let w=2-d+2*pc(s&D);if(w<0)continue;for(let c=0;c<=w;c++){v+=BigInt(cuts[s][c])*polys[c][w];stateChecks++}}assert(v===table[b][D],"group coefficient");}
 for(let d=0;d<2;d++){let v=0n;for(let r=0;r<2;r++){let a=mul(mul(ah[r],ph[1-r],6),ph[1-r],6);let w=3-(r?(1-2*d):0);v+=a[w]}assert(v===66n+117n*BigInt(d),"reference coefficient")}
 // Proper strict source controls, including BKS15 UNSAT and a balanced sign swap.
 const S=(l,i)=>[[l[0],-i,i+1],[l[1],-(i+1),i+2],[l[2],i,-(i+2)],[i,i+1,i+2],[-i,-(i+1),-(i+2)]];
 const bks=[...S([1,2,2],4),...S([1,-2,-2],7),...S([-1,3,3],10),...S([-1,-3,-3],13)];
 const checkStrict=(F,n)=>{let p=Array(n).fill(0),q=p.slice(),rows=new Set();for(let r of F){assert(new Set(r.map(Math.abs)).size===3,"proper");let key=r.slice().sort((a,b)=>a-b).join();assert(!rows.has(key),"unique");rows.add(key);for(let l of r)(l>0?p:q)[Math.abs(l)-1]++}assert(p.every(x=>x===2)&&q.every(x=>x===2),"balanced")};
 const energy=(F,x)=>F.reduce((s,r)=>s+ +r.every(l=>!truth(x,l)),0);
 const parity=[[1,2,3],[1,-2,-3],[-1,2,-3],[-1,-2,3]];
 let yes=null;
 outer:for(let i=0;i<bks.length;i++)for(let j=i+1;j<bks.length;j++)for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(bks[i][a]===-bks[j][b]){let F=bks.map(r=>r.slice());F[i][a]*=-1;F[j][b]*=-1;for(let x=0;x<32768;x++)if(!energy(F,x)){yes=F;break outer}}
 assert(yes,"sign swap");
 function sourceCount(F,n){checkStrict(F,n);
 // Explicit fixed port allocation: each source occurrence generates two pair rows
 // and one triple; place positive occurrences in first two terminals per hub.
 const soft=[];for(let r of F){let [a,b,c]=r;soft.push([a,b,0],[a,c,0],[b,c,0],[a,b,c])}
 let port=Array.from({length:n},()=>Array(12).fill(-1)),pos=[0,3,1,4,2,5],neg=[6,9,7,10,8,11],idx=Array.from({length:n},()=>[0,0]);
 for(let i=0;i<soft.length;i++)for(let l of soft[i])if(l){let v=Math.abs(l)-1,b=+(l<0);port[v][(b?neg:pos)[idx[v][b]++]]=i}
 let sat=0,e1=0,z2=0n,lo=null,hi=null,canonicalChecks=0;
 for(let x=0;x<(1<<n);x++){let e=energy(F,x);if(e===1)e1++;if(e!==0)continue;sat++;
 let d=soft.map(row=>1^(row.reduce((a,l)=>a^(l?truth(x,l):0),0)));
 assert(d.reduce((a,b)=>a+b,0)===3*F.length/2,"soft identity");
 let extra=0n;for(let v=0;v<n;v++){let mask=port[v].reduce((s,i,j)=>s+(d[i]<<j),0);extra+=table[bit(x,v)][mask]}
 for(let i=0;i<d.length;i++)if(i%4!==3)extra+=66n+117n*BigInt(d[i]);
 z2+=extra;lo=lo===null||extra<lo?extra:lo;hi=hi===null||extra>hi?extra:hi;canonicalChecks++;
 }
 return {n,m:F.length,sourceWords:1<<n,sat,e1,rawBplus2:String(z2),perLiftMin:lo===null?null:String(lo),perLiftMax:hi===null?null:String(hi),canonicalChecks};
 }
 const result={localWords:640,cutChecks:32768,minMargin,independentGroupComparisons:192,stateChecks,referenceComparisons:2,wireHist:wh,pinHist:ph,reversePinHist:ah,source:[sourceCount(parity,3),sourceCount(bks,15),sourceCount(yes,15)]};
 return result;
}
console.log(JSON.stringify(main(),null,2));
