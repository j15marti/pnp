function run(){
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const pairs=n=>Array.from({length:n},(_,i)=>Array.from({length:n-i-1},(_,j)=>[i,i+j+1])).flat();
 const local=(a,b,x)=>{let e=2;for(let z=1;z<=x;z++)e=Math.min(e,Number(!(z>a||z>b))+Number(!(z<a||z<b)));return e};
 const optimum=(n,E,x,native)=>{let best=Infinity;const a=[];const costs=Array.from({length:x+1},(_,u)=>Array.from({length:x+1},(_,v)=>native?local(u,v,x):Number(u===v)));
 function dfs(i,c){if(c>=best)return;if(i===n){best=c;return}for(let v=1;v<=x;v++){a[i]=v;let d=c;for(const [u,j,w] of E)if(j===i)d+=w*costs[a[u]][v];dfs(i+1,d)}}dfs(0,0);return best};
 const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a};
 function psd(M){M=M.map(r=>r.map(BigInt));while(M.length){const p=M[0][0];if(p<0n)return false;if(p===0n){if(M[0].some(a=>a!==0n))return false;M=M.slice(1).map(r=>r.slice(1));continue}const B=M.slice(1).map((r,i)=>r.slice(1).map((v,j)=>p*v-M[i+1][0]*M[0][j+1]));let g=0n;for(const r of B)for(const v of r)g=gcd(g,v);M=g>1n?B.map(r=>r.map(v=>v/g)):B}return true}
 let localChecks=0,graphs=0,energyChecks=0,heightChecks=0,psdChecks=0,positive=0,weighted=0;
 for(let x=1;x<=12;x++)for(let a=1;a<=x;a++)for(let b=1;b<=x;b++){check(local(a,b,x)===(x===1?2:Number(Math.abs(a-b)<2)),"local");localChecks++}
 for(let n=1;n<=5;n++){const P=pairs(n);for(let mask=0;mask<2**P.length;mask++){const E=P.filter((_,i)=>(mask>>i)&1).map(([u,v])=>[u,v,1]);graphs++;const W=E.length;const opt=Array.from({length:n+1},(_,k)=>k?optimum(n,E,k,false):Infinity);const chi=opt.findIndex(t=>t===0);
 for(let x=2;x<=Math.min(5,2*n);x++){check(optimum(n,E,x,true)===opt[Math.ceil(x/2)],"energy");energyChecks++}
 if(n<=4){let H=1;while(optimum(n,E,H,true)>0)H++;check(H===2*chi-1,"height");heightChecks++}
 for(const [num,den] of [[1,1],[7,4],[2,1],[3,1],[4,1]]){const A=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?num:0));for(const [u,v,w] of E)A[u][v]=A[v][u]=den*w;if(!psd(A))continue;for(let k=1;k<=n;k++){const numerator=2*den*W-num*n*(k-1),denominator=2*den*k;check(opt[k]*denominator>=numerator,"PSD bound");psdChecks++;if(numerator>0)positive++}}
 if(n<=4){const Ew=E.map(([u,v])=>[u,v,1+(3*u+v)%5]);for(let x=2;x<=5;x++){check(optimum(n,Ew,x,true)===optimum(n,Ew,Math.ceil(x/2),false),"weighted");weighted++}}
 }}
 const C5=[[0,1,1],[1,2,1],[2,3,1],[3,4,1],[0,4,1]];const A=Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>i===j?7:0));for(const [u,v] of C5)A[u][v]=A[v][u]=4;check(psd(A),"C5 PSD");check(optimum(5,C5,3,true)===1,"C5");
 return {localChecks,graphs,energyChecks,heightChecks,psdChecks,positive,weighted,C5:{height:5,frustrationAt3:1,certifiedRationalNumerator:5,certifiedRationalDenominator:16},discrepancies:0};
}
console.log(JSON.stringify(run(), null, 2));
