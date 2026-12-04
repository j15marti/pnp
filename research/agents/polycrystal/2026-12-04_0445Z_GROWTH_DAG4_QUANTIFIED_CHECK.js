function check(){
 const C=[[1,4,8,9],[1,5,8,9],[1,2,4,5],[1,3,4,5],[1,12,8,9],[1,2,12,3],[1,2,4,3],[-1,6,10,11],[-1,7,10,11],[-1,0,6,7],[-1,1,6,7],[-1,13,10,11],[-1,0,13,1]];
 const v3=[1,1,3,3,2,2,2,2,1,1,3,3,2,2],v4=[1,2,4,3,2,2,3,3,1,1,4,4,3,2];
 const sat=(F,v)=>F.every(([d,a,b,c])=>d*(v[a]-v[b])>0||d*(v[a]-v[c])>0);
 const assert=x=>{if(!x)throw Error("NDQ check failure");};
 const rails=i=>{const u=14+4*i,v=u+1,d=u+2,e=u+3;return [[1,u,0,1],[1,v,0,1],[-1,d,2,3],[-1,e,2,3],[1,12,d,e],[-1,0,d,e],[-1,13,u,v],[1,2,u,v],[1,u,e,4],[1,v,d,4]]};
 const link=(i,n)=>[[1,2,14+4*n+i,15+4*i],[-1,13,14+4*n+i,15+4*i]];
 const lit=(l,a)=>a[Math.abs(l)-1]===Number(l>0);
 const U=l=>14+4*(Math.abs(l)-1)+(l<0?1:0),D=l=>U(l)+2;
 const G= C.concat(rails(0),rails(1),rails(2),link(0,3),link(1,3),link(2,3));
 const sc=Array.from({length:8},(_,s)=>[1,2,3].map((l,i)=>(s>>i)&1?-l:l));
 const top=v4.concat([3,3,2,2],[3,3,2,2],[3,3,2,2],[3,3,3]);
 const strict=([d,a,b,c])=>d*(top[a]-top[b])>0&&d*(top[a]-top[c])>0;
 assert(G.every(strict));
 let portChecks=0,validPorts=0,games=0,pointwise3=0,pointwise4=0;
 // Exhaust all single-rail and move combinations with fixed scaffold and separately prove
 // arbitrary satisfying scaffold fixes H=3,R=2 by ND4-1.
 for(let T=1;T<=3;T++)for(let k=0;k<81;k++){let p=k,v=[];for(let j=0;j<4;j++){v.push(p%3+1);p=Math.floor(p/3)}const ok=sat(C.concat(rails(0),link(0,1)),v3.concat(v,[T]));const wanted=T===3?[3,2,1,2]:[2,3,2,1];assert(ok===v.every((x,i)=>x===wanted[i]));portChecks++;validPorts+=Number(ok)}
 function game(dom,q,pred,prefix=[]){if(prefix.length===3)return pred(prefix);const a=dom.map(t=>game(dom,q,pred,prefix.concat(t)));return (q>>prefix.length)&1?a.every(Boolean):a.some(Boolean)}
 for(let f=0;f<256;f++){
  const F=sc.filter((c,i)=>(f>>i)&1),G2=G.concat(F.map(([a,b,c])=>[1,U(a),D(b),D(c)]));
  assert(G2.every(strict));
  const orig=a=>F.every(c=>c.some(l=>lit(l,a)));
  const num3=T=>{const a=T.map(t=>Number(t===3));const vv=v3.concat(...a.map(t=>t?[3,2,1,2]:[2,3,2,1]),T);const ans=sat(G2,vv);assert(ans===orig(a));pointwise3++;return ans};
  for(let q=0;q<8;q++){assert(game([0,1],q,orig)===game([1,2,3],q,num3));games++}
  for(let t=0;t<64;t++){const T=[1+(t&3),1+((t>>2)&3),1+((t>>4)&3)];assert(sat(G2,v4.concat([3,3,2,2],[3,3,2,2],[3,3,2,2],T)));pointwise4++}
 }
 return {portChecks,validPorts,games,pointwise3,pointwise4};
}
console.log(JSON.stringify(check()));
