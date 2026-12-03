// Deterministic small-instance checks for ABI-QSW-1; exact integer arithmetic within test ranges.
const check = function check(){
 let seed=20261203>>>0;
 function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
 function parity(v){let p=0;while(v){p^=1;v&=v-1}return p}
 function rank(rows,t){rows=rows.slice();let r=0;for(let i=0;i<t;i++){let j=r;while(j<rows.length&&!(rows[j]&(1<<i)))j++;if(j===rows.length)continue;[rows[r],rows[j]]=[rows[j],rows[r]];for(let k=r+1;k<rows.length;k++)if(rows[k]&(1<<i))rows[k]^=rows[r];r++}return r}
 function xorpoly(q1,q2){let s=new Set(q1);for(let m of q2)s.has(m)?s.delete(m):s.add(m);return [...s]}
 function polar(q,t){let rows=Array(t).fill(0);for(let m of q){if(!m)continue;let l=m&-m,u=m^l;if(!u||(u&(u-1)))continue;let i=31-Math.clz32(l),j=31-Math.clz32(u);rows[i]^=u;rows[j]^=l}return rank(rows,t)}
 function value(q,y){let b=0;for(let m of q)if((m&y)===m)b^=1;return b}
 let maps=0, fullChecks=0, supportChecks=0, maskChecks=0, biasChecks=0, truncated=0, proper=0;
 function test(q,t,forced=null){
  const a=q.length,D=1<<a,Y=1<<t;
  let polys=[[]],rs=[0];for(let l=1;l<D;l++){let low=l&-l;polys[l]=xorpoly(polys[l^low],q[31-Math.clz32(low)]);rs[l]=polar(polys[l],t)}
  let basis=[],W=[0];
  if(forced!==null){for(let l of forced){if(W.includes(l))throw Error("dependent forced basis");basis.push(l);W=W.concat(W.map(v=>v^l))}}
  else {while(true){let l=rs.findIndex((r,i)=>!W.includes(i)&&r<2*(a+basis.length));if(l<0)break;basis.push(l);W=W.concat(W.map(v=>v^l))}}
  let ell=basis.length,L=1<<ell,B=2*ell+2;
  for(let l=0;l<D;l++)if(!W.includes(l)&&rs[l]<2*(a+ell))throw Error("gap violation");
  if(ell<a)proper++;
  function syndrome(v){let s=0;for(let i=0;i<ell;i++)s|=parity(v&basis[i])<<i;return s}
  const cnt=Array(D).fill(0),marg=Array(L).fill(0);
  for(let y=0;y<Y;y++){let v=0;for(let i=0;i<a;i++)v|=value(q[i],y)<<i;cnt[v]++;marg[syndrome(v)]++}
  for(let v=0;v<D;v++){if(Boolean(cnt[v])!==Boolean(marg[syndrome(v)]))throw Error("support saturation");fullChecks++}
  let beta=W.map(l=>{let num=0;for(let v=0;v<D;v++)num+=(parity(l&v)?-1:1)*cnt[v];let e=rs[l]/2;if(e%1||Math.abs(num)>Y/2**e||(num!==0&&Math.abs(num)!==Y/2**e))throw Error("rank/bias");biasChecks++;if(e>B&&num!==0){truncated++;return 0}return num===0?0:Math.sign(num)*2**(B-e)});
  for(let step=1;step<L;step*=2)for(let base=0;base<L;base+=2*step)for(let j=0;j<step;j++){let x=beta[base+j],y=beta[base+j+step];beta[base+j]=x+y;beta[base+j+step]=x-y}
  let supports=beta.map(v=>v>=2**(B-ell-1));
  for(let s=0;s<L;s++){if(supports[s]!==Boolean(marg[s]))throw Error("truncated Walsh support");if(marg[s]&&marg[s]/Y<2**(-2*ell))throw Error("density");supportChecks++}
  for(let j=0;j<8;j++){let H=Array.from({length:D},()=>rnd()&1),ex=Array(L).fill(false),bad=Array(L).fill(false);for(let v=0;v<D;v++){if(H[v])ex[syndrome(v)]=true;else bad[syndrome(v)]=true}if(cnt.some((c,v)=>c&&H[v])!==supports.some((s,i)=>s&&ex[i]))throw Error("exists");if(!cnt.some((c,v)=>c&&!H[v])!==!supports.some((s,i)=>s&&bad[i]))throw Error("forall");maskChecks+=2}
  maps++;
 }
 for(let j=0;j<1000;j++){let t=1+rnd()%7,a=1+rnd()%4,mons=[0];for(let i=0;i<t;i++){mons.push(1<<i);for(let k=0;k<i;k++)mons.push((1<<i)|(1<<k))}test(Array.from({length:a},()=>mons.filter(()=>rnd()&1)),t)}
 for(let j=0;j<100;j++){let q0=[1<<6],q1=[3,12,48];if(rnd()&1)q1.push(0);if(rnd()&1)q1.push(1);if(rnd()&1)q0.push(0);test((rnd()&1)?[q0,q1]:[q1,xorpoly(q0,q1)],7)}
 for(let j=0;j<4;j++){let q0=[1],q1=[3,12,48,192],q2=[768,3072,12288,49152];if(j&1)q0.push(0);if(j&2)q2.push(2);test([q1,xorpoly(q0,q1),q2],16)}
 for(let j=0;j<8;j++){let q=[3,12,48,192,768];if(j&1)q.push(0);if(j&2)q.push(1);if(j&4)q.push(2);test([q],10,[1])}
 for(let j=0;j<16;j++)test([j&1?[3,0]:[3]],2);
 return {maps,properGapMaps:proper,fullChecks,supportChecks,maskChecks,biasChecks,truncatedNonzeroBiases:truncated,discrepancies:0};
};
console.log(JSON.stringify(check(),null,2));
