function test(){
 const par=x=>{let p=0;while(x){p^=x&1;x>>=1}return p},seq=n=>Array.from({length:n},(_,i)=>i),inter=(...sets)=>sets[0].filter(x=>sets.every(s=>s.includes(x)));
 const S=[];for(let p=0;p<2;p++){let words=seq(16).filter(w=>par(w)===p);S.push({p,omit:null,R:words});for(let w of words.filter(w=>w<8))S.push({p,omit:w,R:words.filter(x=>x!==w&&x!==(w^15))})}
 let triples=0,pairwise=0,quads=0,quadBad=0;
 for(let a of S)for(let b of S)for(let c of S){triples++;let pair=inter(a.R,b.R).length&&inter(a.R,c.R).length&&inter(b.R,c.R).length;if(pair)pairwise++;if(Boolean(pair)!==Boolean(inter(a.R,b.R,c.R).length))throw Error("triple");for(let d of S){quads++;let same=a.p===b.p&&b.p===c.p&&c.p===d.p,bad=!inter(a.R,b.R,c.R,d.R).length;if(same&&bad)quadBad++;if(bad!==(!same||new Set([a.omit,b.omit,c.omit,d.omit].filter(x=>x!==null)).size===4))throw Error("quad");}}
 // Six ports, connected two B vertices joined by equal internal wire.
 const R=seq(64).filter(w=>[0,1].some(e=>seq(3).reduce((s,j)=>s+(w>>j&1),0)+e===2&&seq(3).reduce((s,j)=>s+(w>>(j+3)&1),0)+e===2));
 let found=null;for(let a of seq(64).filter(x=>par(x)===0))for(let b of seq(64).filter(x=>par(x)===0)){let A=R.map(x=>x^a),B=R.map(x=>x^b),pairs=[inter(R,A).length,inter(A,B).length,inter(B,R).length];if(pairs.every(Boolean)&&!inter(R,A,B).length&&!found)found={a,b,pairs,R:R.length}}
 return {triples,pairwise,quads,quadBad,six:found};
}
console.log(JSON.stringify(test(),null,2));
