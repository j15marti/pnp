function check(){
  let bankChecks=0, invalidChecks=0, wrongOrder=0, tableChecks=0,muxChecks=0;
  const d=1,s=2,base=d+2,limit=base+s;
  function gate(t,a,b){return (t>>(2*a+b))&1}
  function valid(c){return c.out<limit&&c.g.every(([t,a,b],j)=>a<base+j&&b<base+j)}
  function state(x,v){return [0,1,x,...v]}
  function local(c,x,v,j){const a=state(x,v),[t,l,r]=c.g[j];return l<base+j&&r<base+j&&v[j]===gate(t,a[l],a[r])}
  function evalDirect(c,x){let a=[0,1,x];for(const [t,l,r] of c.g)a.push(gate(t,a[l],a[r]));return a[c.out]}
  function good(c,x,y){if(c.out>=limit)return false;for(let k=0;k<4;k++){let v=[k&1,k>>1];if(state(x,v)[c.out]===y&&local(c,x,v,0)&&local(c,x,v,1))return true}return false}
  function verify(c){for(let x=0;x<2;x++)for(let y=0;y<2;y++){if(good(c,x,y)!==(valid(c)&&evalDirect(c,x)===y))throw Error("bank");bankChecks++}if(!valid(c))invalidChecks++}
  for(let t=0;t<16;t++)for(let a=0;a<base;a++)for(let b=0;b<base;b++)for(let u=0;u<16;u++)for(let l=0;l<base+1;l++)for(let r=0;r<base+1;r++)for(let out=0;out<limit;out++)verify({g:[[t,a,b],[u,l,r]],out});
  let seed=123456789;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  for(let j=0;j<10000;j++)verify({g:[[rand(16),rand(8),rand(8)],[rand(16),rand(8),rand(8)]],out:rand(8)});
  const copy=12;const bad={g:[[copy,0,0],[copy,3,0]],out:4};
  for(let j=0;j<2;j++){let found=false;for(let k=0;k<4;k++){let v=[k&1,k>>1];if(v[1]===1&&local(bad,0,v,j))found=true}if(!found)throw Error("wrong order control");wrongOrder++}
  if(good(bad,0,1))throw Error("wrong order global");
  for(let dd=1;dd<=2;dd++){
    let L=1<<dd, tables=1<<L, codes=[];
    const mask=tables-1;
    let wires=[0,mask,...Array.from({length:dd},(_,j)=>Array.from({length:L},(_,i)=>((i>>j)&1)<<i).reduce((a,b)=>a|b,0))];
    for(let t=0;t<16;t++)for(let a=0;a<wires.length;a++)for(let b=0;b<wires.length;b++){let v=0;for(let i=0;i<L;i++)v|=gate(t,(wires[a]>>i)&1,(wires[b]>>i)&1)<<i;codes.push(v)}
    codes.push(...wires);
    // Numerical table order is lex order with address zero taken as least significant, fixed convention here.
    let missing=Array.from({length:tables},(_,i)=>i).find(t=>!codes.includes(t));
    for(let t=0;t<tables;t++){let H=codes.every(c=>Array.from({length:L},(_,i)=>((c^t)>>i)&1).some(Boolean));let J=Array.from({length:t},(_,i)=>i).every(t2=>codes.some(c=>Array.from({length:L},(_,i)=>((c^t2)>>i)&1).every(v=>!v)));if((H&&J)!==(t===missing))throw Error("minimality");tableChecks++}
  }
  function mux(a,i){while(a.length>1){let b=[];for(let j=0;j<a.length;j+=2)b.push(a[j+((i)&1)]);a=b;i>>=1}return a[0]}
  for(let w=1;w<=8;w++)for(let r=0;r<100;r++){let a=Array.from({length:1<<w},()=>rand(65536)&1);for(let i=0;i<a.length;i++){if(mux(a.slice(),i)!==a[i])throw Error("mux");muxChecks++}}
  return {bankChecks,invalidChecks,wrongOrder,tableChecks,muxChecks,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
