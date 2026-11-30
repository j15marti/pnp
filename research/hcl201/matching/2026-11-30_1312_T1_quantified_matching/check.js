function main(){
 const assert=(x)=>{if(!x)throw Error("mismatch")};
 let seed=731093;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};const bit=(a,v)=>((a>>(v-1))&1);
 const lit=(a,l)=>bit(a,Math.abs(l))===Number(l>0);
 const perm=(a)=>a.length===0?[[]]:a.flatMap((v,i)=>perm(a.filter((_,j)=>j!==i)).map(r=>[v,...r]));
 let perms=perm([0,1,2,3]),local=0,leaf=0,games=0,split=0,trueGames=0,falseGames=0,parity=0;
 function matchingCount(flags){const edges=[flags.map((v,i)=>v?i+1:-1).filter(x=>x>=0),[0,1],[0,2],[0,3]];return perms.filter(p=>p.every((v,i)=>edges[i].includes(v))).length;}
 function matchingFlow(flags){const adj=[flags.map((v,i)=>v?i+1:-1).filter(x=>x>=0),[0,1],[0,2],[0,3]], mate=Array(4).fill(-1);function aug(i,seen){for(const j of adj[i])if(!seen[j]){seen[j]=true;if(mate[j]<0||aug(mate[j],seen)){mate[j]=i;return true;}}return false;}return adj.every((_,i)=>aug(i,Array(4).fill(false)));}
 for(let a=0;a<8;a++){let f=[0,1,2].map(i=>!!(a&(1<<i)));assert(matchingCount(f)===f.filter(Boolean).length);assert(matchingFlow(f)===f.some(Boolean));local++;}
 function qeval(prefix,fn,i=0,a=0){if(i===prefix.length)return fn(a);const [v,e]=prefix[i],x=qeval(prefix,fn,i+1,a),y=qeval(prefix,fn,i+1,a|(1<<(v-1)));return e?x||y:x&&y;}
 const cnf=(rows,a)=>rows.every(c=>c.some(l=>lit(a,l)));
 const pm=(rows,a)=>rows.every(c=>matchingFlow(c.map(l=>lit(a,l))));
 for(let j=0;j<600;j++){let n=6,k=1+j%6,prefix=Array.from({length:n},(_,i)=>[i+1,Math.min(k-1,i)%2===0]),rows=Array.from({length:2+rnd(9)},()=>{let v=[1,2,3,4,5,6];return Array.from({length:3},()=>v.splice(rnd(v.length),1)[0]*(rnd(7)<3?-1:1));});let neg=k%2===0;for(let a=0;a<64;a++){assert(cnf(rows,a)===pm(rows,a));leaf++;}let x=qeval(prefix,a=>neg?!cnf(rows,a):cnf(rows,a)),y=qeval(prefix,a=>neg?!pm(rows,a):pm(rows,a));assert(x===y);games++;x?trueGames++:falseGames++;}
 for(let j=0;j<300;j++){// shared x1,x2 universal; x3 optional shared initial existential; private x4,x5 and x6,x7.
  let shared=j%2===0, prefix=[[3,true],[1,false],[4,true],[6,true],[2,false],[5,true],[7,true]],parts=[[1,2,4,5],[1,2,6,7]].map(vars=>Array.from({length:1+rnd(6)},()=>{let v=shared?[...vars,3]:[...vars];return Array.from({length:3},()=>v.splice(rnd(v.length),1)[0]*(rnd(7)<3?-1:1));}));
  let global=qeval(prefix,a=>cnf(parts.flat(),a)),localValue=[0,1].some(h=>parts.every(rows=>{let vs=new Set(rows.flat().map(Math.abs));return qeval(prefix.filter(([v])=>v!==3&&vs.has(v)),a=>cnf(rows,a),0,h<<2);}));
  assert(global===localValue);split++;
 }
 for(let b=1;b<=5;b++){let rows=[];for(let i=0;i<b;i++){let [x,y,z]=[3*i+1,3*i+2,3*i+3];rows.push([x,y,z],[x,-y,-z],[-x,y,-z],[-x,-y,z]);}
  let p=Array.from({length:b},(_,i)=>[[3*i+1,false],[3*i+3,false]]).flat().concat(Array.from({length:b},(_,i)=>[3*i+2,true]));let q=p.slice(2*b).concat(p.slice(0,2*b));assert(qeval(p,a=>pm(rows,a)));assert(!qeval(q,a=>pm(rows,a)));
  let residual=new Set();for(let x=0;x<(1<<b);x++){let a=0,y=0;for(let i=0;i<b;i++){a|=((x>>i)&1)<<(3*i);y|=(1^((x>>i)&1))<<(3*i+1);}assert(cnf(rows,a|y));residual.add(y);parity++;}assert(residual.size===(1<<b));
  for(let v=1;v<=3*b;v++){assert(rows.flat().filter(l=>l===v).length===2&&rows.flat().filter(l=>l===-v).length===2);}
 }
 return {local,leaf,games,trueGames,falseGames,split,parity};
}
console.log(JSON.stringify(main()));
