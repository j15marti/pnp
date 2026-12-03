function check(){
 const assert=(v)=>{if(!v)throw Error("assertion failed")};
 const range=n=>Array.from({length:n},(_,i)=>i);
 const span=(vs)=>{let s=new Set([0]);for(const v of vs)for(const x of [...s])s.add(x^v);return [...s].sort((a,b)=>a-b)};
 const dim=s=>Math.log2(s.length);
 const inter=(a,b)=>a.filter(x=>b.includes(x));
 const sum=(a,b)=>span([...a,...b]);
 const subspaces=n=>{let m=new Map([["0",[0]]]);for(let v=1;v<(1<<n);v++)for(let s of [...m.values()]){let t=span([...s,v]);m.set(t.join(","),t)}return [...m.values()]};
 const quotient=(a,u)=>[...new Set(a.map(x=>Math.min(...u.map(y=>x^y))))].sort((a,b)=>a-b);
 const coord=(mask,n)=>span(range(n).filter(i=>mask&(1<<i)).map(i=>1<<i));
 const pivot=(u,n)=>{let p=0,c=1;for(let i=0;i<n;i++){let k=new Set(u.map(x=>x&(p|(1<<i)))).size;if(k>c){p|=1<<i;c=k}}assert(c===u.length);return p};
 const pc=x=>x.toString(2).replace(/0/g,"").length;
 let triple=0,up=0,down=0,coordTests=0,graphTests=0,graphCandidates=0,semantics=0;
 const ss=subspaces(3);assert(ss.length===16);
 for(let a of ss)for(let b of ss)for(let u of ss){let c=inter(a,b),d=dim(inter(u,c)),def=dim(inter(u,sum(a,b)))-dim(sum(inter(u,a),inter(u,b)));let after=dim(inter(quotient(a,u),quotient(b,u)));assert(after===dim(c)-d+def);assert(def>=0);assert(Math.abs(after-dim(c))<=dim(u));if(after>dim(c))up++;if(after<dim(c))down++;triple++}
 const s4=subspaces(4);assert(s4.length===67);
 for(let u of s4){let p=pivot(u,4);assert(pc(p)===dim(u));for(let mask of range(16)){assert(dim(inter(u,coord(mask,4)))<=pc(p&mask));coordTests++}}
 let edges=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)edges.push((1<<i)|(1<<j));
 for(let g of range(64)){let es=edges.filter((_,i)=>g&(1<<i));let vc=Math.min(...range(16).filter(p=>es.every(e=>e&p)).map(pc));let vals=[];for(let u of s4){if(es.every(e=>dim(inter(u,coord(e,4)))>=1))vals.push(dim(u));graphCandidates++}assert(Math.min(...vals)===vc);graphTests++}
 let seed=0x6791aa33;const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
 const dot=(x,y)=>pc(x&y)%2;
 for(let j=0;j<1000;j++){let forms=range(4).map(()=>rand()%16),u=s4[rand()%s4.length],tab=rand()&65535;let good=x=>Boolean(tab&(1<<forms.reduce((m,f,i)=>m|(dot(x,f)<<i),0)));let sat=range(16).some(good);let residual=range(16).some(x0=>range(16).some(x=>u.every(v=>dot(x^x0,v)===0)&&good(x)));assert(sat===residual);semantics++}
 return {triple,up,down,coordTests,graphTests,graphCandidates,semantics,failures:0};
}
console.log(JSON.stringify(check(),null,2));
