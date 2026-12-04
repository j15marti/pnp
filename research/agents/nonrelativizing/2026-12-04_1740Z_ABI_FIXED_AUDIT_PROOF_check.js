"use strict";
// Finite weighted-automaton audit checker; small binary CA, not a physical TM proof checker.
function checker(){
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const bit=(v,i)=>Number((v>>BigInt(i))&1n);
  function indices(v){const out=[];let i=0;while(v){if(v&1n)out.push(i);v>>=1n;i++}return out}
  function apply(v,M){let r=0n;for(const i of indices(v))r^=M[i];return r}
  function parity(v){let p=0;while(v){p^=1;v&=v-1n}return p}
  function evalA(A,word){let v=A.a;for(let i=0;i<word.length;i++)v=apply(v,A.M[i][word[i]]);return parity(v&A.b)}
  function zero(A){
    let V=A.a?[A.a]:[];
    for(const layer of A.M){let piv=new Map();for(const v of V)for(const M of layer){let z=apply(v,M);while(z){const k=z.toString(2).length-1;if(piv.has(k))z^=piv.get(k);else{piv.set(k,z);break}}}V=[...piv.values()]}
    return V.every(v=>parity(v&A.b)===0)
  }
  function tableA(m,f){
    let w=Array.from({length:m+1},(_,i)=>i===m?1:4**i);
    let M=Array.from({length:m},(_,i)=>Array.from({length:4},(_,a)=>Array.from({length:w[i]},(_,p)=>i===m-1?BigInt(f(p*4+a)):1n<<BigInt(p*4+a))));
    return {w,M,a:1n,b:1n}
  }
  function sum(A,B){
    return {w:A.w.map((x,i)=>x+B.w[i]),a:A.a|(B.a<<BigInt(A.w[0])),b:A.b|(B.b<<BigInt(A.w.at(-1))),M:A.M.map((l,i)=>l.map((rows,s)=>rows.concat(B.M[i][s].map(v=>v<<BigInt(A.w[i+1])))))}
  }
  function kron(x,y,w){let z=0n;for(const i of indices(x))for(const j of indices(y))z|=1n<<BigInt(i*w+j);return z}
  function prod(A,B){
    return {w:A.w.map((x,i)=>x*B.w[i]),a:kron(A.a,B.a,B.w[0]),b:kron(A.b,B.b,B.w.at(-1)),M:A.M.map((l,i)=>l.map((rows,s)=>rows.flatMap(x=>B.M[i][s].map(y=>kron(x,y,B.w[i+1])))))}
  }
  function shift(A,du,dj){
    const states=[[du,dj]], all=[states], m=A.M.length;
    const tr=[];
    for(let i=0;i<m;i++){
      const next=[], map=[];
      for(const [u,j] of all[i]){
        const row=[];
        for(let s=0;s<4;s++){
          let U=(s&1)+u,J=(s>>1)+j,c=[Math.floor(U/2),Math.floor(J/2)],sym=(U&1)+2*(J&1);
          let k=next.findIndex(x=>x[0]===c[0]&&x[1]===c[1]);if(k<0){k=next.length;next.push(c)}row.push([k,sym])
        }
        map.push(row)
      }
      all.push(next);tr.push(map)
    }
    const w=A.w.map((x,i)=>x*all[i].length);
    let b=0n;for(let c=0;c<all[m].length;c++)b|=A.b<<BigInt(c*A.w[m]);
    const M=A.M.map((l,i)=>Array.from({length:4},(_,s)=>all[i].flatMap((_,c)=>{let [k,sym]=tr[i][c][s];return l[sym].map(v=>v<<BigInt(k*A.w[i+1]))})));
    return {w,M,a:A.a,b}
  }
  function word(m,k){return Array.from({length:m},(_,i)=>Math.floor(k/4**(m-1-i))%4)}
  function coords(w){let u=0,j=0;w.forEach((s,i)=>{u|=(s&1)<<i;j|=(s>>1)<<i});return [u,j]}
  const m=2,L=1<<m;let cases=0,localChecks=0,shiftChecks=0,mutations=0;
  function from(f){return tableA(m,k=>f(...coords(word(m,k))))}
  for(let mask=0;mask<16;mask++)for(const rule of ["AND","OR","XOR"]){
    const f=(a,b)=>rule==="AND"?a&b:rule==="OR"?a|b:a^b;
    let H=[Array.from({length:L},(_,j)=>(mask>>j)&1)];for(let u=1;u<L;u++)H.push(H[u-1].map((a,j)=>f(a,H[u-1][(j+L-1)%L])));
    for(let bad=0;bad<2;bad++){
      let h=H.map(r=>r.slice());if(bad){h[1+(mask%3)][mask%L]^=1;mutations++}
      let A=from((u,j)=>h[u][j]),P=shift(A,-1,0),Q=shift(A,-1,-1);
      let R=rule==="AND"?prod(P,Q):rule==="OR"?sum(sum(P,Q),prod(P,Q)):sum(P,Q);
      let D=prod(from(u=>+(u>0)),sum(A,R));
      let expected=true;
      for(let k=0;k<4**m;k++){let w=word(m,k),[u,j]=coords(w);assert(evalA(P,w)===h[(u+L-1)%L][j],"time shift");assert(evalA(Q,w)===h[(u+L-1)%L][(j+L-1)%L],"space shift");shiftChecks+=2;
        let v=u>0?h[u][j]^f(h[u-1][j],h[u-1][(j+L-1)%L]):0;assert(evalA(D,w)===v,"local defect");expected&&=!v;localChecks++}
      assert(zero(D)===expected,"span audit");assert(expected===!bad,"mutation must fail");
      let initial=prod(from(u=>+(u===0)),sum(A,from((u,j)=>H[0][j])));
      assert(zero(initial),"initial check");
      let marker=prod(from(u=>+(u<=2)),A);assert(zero(marker)===h.slice(0,3).every(row=>row.every(x=>x===0)),"marker check");
      cases++;
    }
  }
  return {cases,localChecks,shiftChecks,mutations,discrepancies:0}
}
console.log(JSON.stringify(checker()));
