// Independent small-control audit for TETRA Multisign tetrad theorem.
function ring(L){let F=[];for(let i=0;i<L;i++){let a=3*i+1,b=a+1,c=a+2,p=3*((i+L-1)%L)+3;F.push([a,b,p],[-a,-b,p],[a,-b,-c],[-a,b,-c]);}return F;}
function pop(x){let c=0;while(x){x&=x-1;c++;}return c;}
function rank(rows){let p=new Map;for(let v of rows){while(v){let j=31-Math.clz32(v);if(p.has(j))v^=p.get(j);else{p.set(j,v);break;}}}return p.size;}
function check(F,n){let m=F.length,Q=Array.from({length:n},()=>Array(n).fill(0)),A=Array(n).fill(0),b=0,cnt=Array.from({length:n},()=>[0,0]);
 F.forEach((C,j)=>{let neg=C.filter(l=>l<0).length;b|=(1^(neg&1))<<j;for(let a of C){let i=Math.abs(a)-1;A[i]|=1<<j;cnt[i][+(a<0)]++;}for(let i=0;i<3;i++)for(let k=i+1;k<3;k++){let a=Math.abs(C[i])-1,c=Math.abs(C[k])-1;let s=C[i]*C[k]>0?1:-1;Q[a][c]+=s;Q[c][a]+=s;}});
 if(!cnt.every(v=>v[0]===2&&v[1]===2))throw Error('balance');let R=rank(A),G=Q.map(row=>row.reduce((s,v,i)=>s|((v&1)<<i),0));if(rank(G)<2*R-m)throw Error('rank');
 let h=new Map,writes=0,t=Q.filter(row=>row.some(Boolean)).length;
 for(let x=0;x<2**n;x++){let e=0,w=0,q=0;for(let C of F){let z=C.reduce((s,l)=>s+(((x>>(Math.abs(l)-1))&1)^(l<0)),0);e+=+(z===0);w+=+(z%2===0);}
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)q+=Q[i][j]*(((x>>i)^(x>>j))&1?-1:1);
 if(8*e!==2*w+q)throw Error('energy identity');
 let u=b;A.forEach((a,i)=>{if((x>>i)&1)u^=a});if(pop(u)!==w)throw Error('syndrome');
 h.set(e,(h.get(e)||0)+1);writes++;
 }
 for(let M of h.values())if(M<2**Math.max(0,n-t-m/2))throw Error('fiber floor');return writes;
}
let checks=0,words=0;for(let L of [2,3,4]){let F=ring(L);words+=check(F,3*L);checks++;for(let v=1;v<=3*L;v++){let P=F.map(c=>c.slice()),i=P.findIndex(c=>c.includes(v)),j=P.findIndex(c=>c.includes(-v));for(let k of [i,j])P[k]=P[k].map(l=>Math.abs(l)===v?-l:l);words+=check(P,3*L);checks++;}}
console.log(JSON.stringify({checks,words}));
