/* M49-BTC finite checks; no asymptotic proof or collapsed solver simulation. */
function check(){
 let count={share:0,tree:0,spectral:0,coupling:0,hostile:0};
 const assert=(x,k)=>{if(!x)throw Error(k);count[k]++};
 const parity=x=>{let s=0;while(x){s^=1;x&=x-1}return s};
 function depth(rows,n){
  let memo=new Map();
  function d(s){if(s.length<2||s.every(a=>a[1]===s[0][1]))return 0;
   const key=s.map(a=>a[0]).join(",");if(memo.has(key))return memo.get(key);
   let best=n+1;for(let i=0;i<n;i++){const a=s.filter(x=>!(x[0]>>i&1)),b=s.filter(x=>x[0]>>i&1);if(a.length&&b.length)best=Math.min(best,1+Math.max(d(a),d(b)))}
   memo.set(key,best);return best}
  return d(rows)
 }
 function cert(rows,n,q){
  if(!rows.some(x=>x[1]===0)||!rows.some(x=>x[1]===1))return null;
  if(q===0)return {pair:[rows.find(x=>x[1]===0)[0],rows.find(x=>x[1]===1)[0]]};
  let children=[];for(let i=0;i<n;i++){let c=null;for(let v=0;v<2;v++){let t=cert(rows.filter(x=>(x[0]>>i&1)===v),n,q-1);if(t){c={v,t};break}}if(!c)return null;children.push(c)}return {children}
 }
 function verify(t,rows,n,q){if(!t)return false;if(!q){return t.pair?.length===2&&t.pair.every((x,i)=>rows.some(a=>a[0]===x&&a[1]===i))}
  return t.children?.length===n&&t.children.every(({v,t},i)=>(v===0||v===1)&&verify(t,rows.filter(x=>(x[0]>>i&1)===v),n,q-1))}
 for(let n=1;n<=3;n++)for(let f=0;f<(1<<(1<<n));f++){
  let rows=Array.from({length:1<<n},(_,x)=>[x,f>>x&1]),df=depth(rows,n);
  for(let l=1;l<=n+1;l++)for(let t=0;t<2;t++){
   let s=[];for(let x=0;x<1<<n;x++)for(let z=0;z<1<<l;z++)if(((f>>x&1)^parity(z))===t)s.push([x+(z<<n),parity(z)]);
   assert(depth(s,n+l)===Math.min(df,l),"share");
  }
 }
 for(let mask=1;mask<256;mask++){
  const S=Array.from({length:8},(_,i)=>i).filter(x=>mask>>x&1);
  for(let q=0;q<=2;q++){
   let bad=false;for(let y=0;y<8;y++){let rows=S.map(x=>[x,parity(x&y)]),a=depth(rows,3)>q,t=cert(rows,3,q);assert(!!t===a,"tree");if(t)assert(verify(t,rows,3,q),"tree");bad||=a}
   let V=[1,4,7][q];if(S.length>V)assert(bad,"spectral");
  }
 }
 for(let l=1;l<=7;l++)for(let mask=0;mask<(1<<l)-1;mask++){
  let h=[new Map(),new Map()];for(let z=0;z<1<<l;z++){let a=h[parity(z)],key=z&mask;a.set(key,(a.get(key)||0)+1)}
  assert(h[0].size===h[1].size&&[...h[0]].every(([k,v])=>h[1].get(k)===v),"coupling")
 }
 let shell=[1,2,4,8].map(x=>[x,parity(x&3)]);assert(depth(shell,4)===2,"hostile");
 for(let [x] of shell)assert(shell.filter(([z])=>(z&x)!==0).length===1,"hostile");
 let c=cert(shell,4,1);assert(verify(c,shell,4,1),"hostile");c.children[0].t.pair=[1,1];assert(!verify(c,shell,4,1),"hostile");
 return count
}
console.log(JSON.stringify(check()));
