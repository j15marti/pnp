function controls(){
 let state=123456789,rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state},dot=(a,b)=>{let z=a&b,p=0;while(z){z&=z-1;p^=1}return p};
 let trials=0,checks=0,orbitPoints=0;
 for(let r=2;r<=8;r++)for(let t=0;t<30;t++){const cap=1<<r,H=new Set([0]);for(let j=0;j<t%(r+1);j++){let h=rand()%cap;for(const x of [...H])H.add(x^h)}let leaves=[];for(let j=0;j<1+t%4;j++){let L=new Set([rand()%cap]);for(let k=0;k<(t+j)%r;k++){let d=rand()%cap;for(const x of [...L])L.add(x^d)}leaves.push([...L])}let Q=new Set();for(const L of leaves)for(const x of L)for(const h of H){Q.add(x^h);orbitPoints++}for(let a=0;a<cap;a++)for(let b=0;b<2;b++){let exact=[...Q].every(x=>dot(a,x)===b),pred=[...H].every(h=>dot(a,h)===0)&&leaves.every(L=>L.every(x=>dot(a,x)===b));checks++;if(exact!==pred)throw Error("orbit identity") }trials++}
 return {trials,checks,orbitPoints}
}
console.log(JSON.stringify(controls()));
