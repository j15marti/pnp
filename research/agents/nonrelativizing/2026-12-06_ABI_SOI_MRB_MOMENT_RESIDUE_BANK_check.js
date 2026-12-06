// ABI-SOI-MRB finite checker. Small integer arithmetic only; not runtime benchmark.
function check(){
 let seed=20261206; const rand=m=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%m}; const pop=x=>{let k=0;while(x){x&=x-1;k++}return k}; const mod=(x,m)=>((x%m)+m)%m; const ok=(x,msg)=>{if(!x)throw Error(msg)};
 const out={truthTables:0,pointComparisons:0,sliceComparisons:0,parityThresholds:0,smithBanks:0,integerImageVectors:0,booleanHardFamily:0,hardFamilyPointChecks:0};
 const walsh=f=>{let a=f.slice();for(let s=1;s<a.length;s*=2)for(let i=0;i<a.length;i+=2*s)for(let j=0;j<s;j++){let x=a[i+j],y=a[i+j+s];a[i+j]=x+y;a[i+j+s]=x-y}return a};
 const slices=(n,count)=>Array.from({length:count},()=>{let H=Array.from({length:rand(n+2)},()=>[rand(1<<n),rand(2)]);return Array.from({length:1<<n},(_,a)=>a).filter(a=>H.every(([h,b])=>(pop(h&a)%2)===b))});
 const coeff=(n,q)=>Array.from({length:1<<n},(_,x)=>x).filter(x=>pop(x)<q);
 const moment=(f,S)=>f.reduce((s,v,x)=>s+((x&S)===S?v:0),0);
 const evalP=(f,a,q)=>{let m=1<<q;return mod(coeff(Math.log2(f.length),q).reduce((s,S)=>s+((S&a)===S?(-2)**pop(S)*moment(f,S):0),0),m)};
 const matrix=(n,q,A)=>A.map(row=>coeff(n,q).map(S=>mod((-2)**pop(S)*row.filter(a=>(a&S)===S).length,1<<q)));
 const val=(x,q)=>{if(!x)return q;let v=0;while(x%2===0){x/=2;v++}return v};
 function smith(A,q){let M=1<<q,B=A.map(row=>row.slice()),m=B.length,k=B[0].length,ops=[],v=[];for(let i=0;i<Math.min(m,k);i++){let p=i,c=i,best=q;for(let j=i;j<m;j++)for(let l=i;l<k;l++)if(val(B[j][l],q)<best){best=val(B[j][l],q);p=j;c=l}if(best===q)break;if(p!==i){[B[p],B[i]]=[B[i],B[p]];ops.push(["swap",p,i])}if(c!==i)for(let j=0;j<m;j++)[B[j][c],B[j][i]]=[B[j][i],B[j][c]];let d=1<<best,u=B[i][i]/d,inv=1;while(mod(inv*u,M)!==1)inv+=2;B[i]=B[i].map(x=>mod(x*inv,M));ops.push(["scale",i,u]);for(let j=i+1;j<m;j++){ok(B[j][i]%d===0,"pivot division");let a=B[j][i]/d;B[j]=B[j].map((x,l)=>mod(x-a*B[i][l],M));ops.push(["add",j,i,a])}for(let l=i+1;l<k;l++){let a=B[i][l]/d;ok(Number.isInteger(a),"column division");for(let j=0;j<m;j++)B[j][l]=mod(B[j][l]-a*B[j][i],M)}v.push(best)}
 for(let j=0;j<m;j++)for(let l=0;l<k;l++)ok(B[j][l]===((j===l&&j<v.length)?1<<v[j]:0),"diagonal");
 const decode=z=>{let y=Array(m).fill(0);for(let i=0;i<v.length;i++)y[i]=z[i]*(1<<v[i]);for(let o of ops.slice().reverse()){if(o[0]==="swap")[y[o[1]],y[o[2]]]=[y[o[2]],y[o[1]]];else if(o[0]==="scale")y[o[1]]=mod(y[o[1]]*o[2],M);else y[o[1]]=mod(y[o[1]]+o[3]*y[o[2]],M)}return y.join(",")};return {v,decode}}
 for(let n=1;n<=3;n++){let D=1<<n;let A=slices(n,12);for(let mask=0;mask<(1<<D);mask++){let f=Array.from({length:D},(_,i)=>(mask>>i)&1),T=walsh(f);out.truthTables++;if(n>=2){let w=walsh(f.map(x=>1-2*x));let odd=f.reduce((a,b)=>a+b,0)%2;ok(w.every(v=>mod(v/2,2)===odd),"parity threshold");out.parityThresholds++}
 for(let q=1;q<=5;q++){let M=1<<q;let P=Array.from({length:D},(_,a)=>evalP(f,a,q));for(let a=0;a<D;a++){ok(P[a]===mod(T[a],M),"moment identity");out.pointComparisons++}let bank=matrix(n,q,A),cs=coeff(n,q);for(let j=0;j<A.length;j++){let v=mod(A[j].reduce((s,a)=>s+T[a],0),M);ok(v===mod(bank[j].reduce((s,k,i)=>s+k*moment(f,cs[i]),0),M),"slice matrix");if(A[j].length>0&&A[j].length>=M)ok(v===0,"dimension vanishing");out.sliceComparisons++}
 let low=cs.every(a=>P[a]===0);ok(low===P.every(v=>v===0),"point bank detection");}
 }}
 function enumerate(rad,fn,i=0,z=[]){if(i===rad.length){fn(z);return}for(let k=0;k<rad[i];k++){z.push(k);enumerate(rad,fn,i+1,z);z.pop()}}
 for(let n=1;n<=3;n++)for(let q=1;q<=3;q++)for(let rep=0;rep<8;rep++){let A=slices(n,4),B=matrix(n,q,A),c=coeff(n,q),M=1<<q,actual=new Set(),pred=new Set();enumerate(c.map(S=>1<<(q-pop(S))),z=>{actual.add(B.map(row=>mod(row.reduce((s,x,i)=>s+x*z[i],0),M)).join(","));out.integerImageVectors++});let s=smith(B,q);enumerate(s.v.map(v=>1<<(q-v)),z=>pred.add(s.decode(z)));ok(actual.size===pred.size&&[...actual].every(x=>pred.has(x)),"Smith image mismatch");out.smithBanks++}
 for(let d=0;d<=2;d++){let m=4,ss=Array.from({length:1<<m},(_,x)=>x).filter(x=>pop(x)===d),tag=Math.ceil(Math.log2(ss.length)),n=m+tag,D=1<<n,Q=1<<(d+1), seen=new Set();for(let mask=0;mask<(1<<ss.length);mask++){let f=Array(D).fill(0);ss.forEach((S,j)=>{if((mask>>j)&1)for(let x=0;x<(1<<m);x++)if((x&~S)===0)f[(j<<m)|x]=1});let T=walsh(f).map(v=>mod(v,Q));for(let a=0;a<D;a++){let p=ss.reduce((s,S,j)=>s^(((mask>>j)&1)&&((S&a)===0)?1:0),0);ok(T[a]===p*(1<<d),"hard family residue");out.hardFamilyPointChecks++}seen.add(T.join(","));out.booleanHardFamily++}ok(seen.size===1<<ss.length,"family distinct")}
 return out
}
console.log(JSON.stringify(check(),null,2));
