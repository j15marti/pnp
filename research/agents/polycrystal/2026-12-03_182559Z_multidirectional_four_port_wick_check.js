// Exact four-port finite-energy Wick admission and two-way repair regression.
function check(){
const E=[0,3,5,6,9,10,12,15],R=[0,3,5,6];let admitted=0,defective=0,compiled=0,checks=0;
function assert(ok){if(!ok)throw Error("regression mismatch")}
function pairSums(f){return R.map(s=>[f[s]+f[s^15],s]).sort((a,b)=>a[0]-b[0])}
function solve(f){
 const S=pairSums(f),t=S[0][1],h=Array.from({length:16},(_,s)=>f[s^t]),C=h[15];
 assert(S[0][0]===S[1][0]);
 let n=4,ports=[0,1,2,3],w=Array.from({length:8},()=>Array(8).fill(Infinity));
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)w[i][j]=w[j][i]=h[15^(1<<i)^(1<<j)]-C;
 for(let i=0;i<4;i++)if(t>>i&1){ports[i]=n;w[i][n]=w[n][i]=0;n++;}
 function pm(mask){if(!mask)return 0;let i=0;while(!(mask>>i&1))i++;let q=mask^(1<<i),best=Infinity;for(let j=i+1;j<n;j++)if(q>>j&1)best=Math.min(best,w[i][j]+pm(q^(1<<j)));return best}
 for(let s=0;s<16;s++){let m=(1<<n)-1;for(let i=0;i<4;i++)if(s>>i&1)m^=1<<ports[i];assert(pm(m)+C===(f[s]??Infinity));checks++}
 compiled++;
}
for(let k=0;k<3**8;k++){let f=Array(16),x=k;for(const s of E){f[s]=x%3-1;x=Math.floor(x/3)}
 let S=pairSums(f);if(S[0][0]===S[1][0]){admitted++;solve(f)}else{defective++;let s=S[0][1],d=S[1][0]-S[0][0],a=f.slice(),b=f.slice();a[s]+=d;b[s^15]+=d;for(let q of E)assert(Math.min(a[q],b[q])===f[q]);solve(a);solve(b)}
}
return {tables:3**8,admitted,defective,compiled,checks}
}
console.log(JSON.stringify(check()));
