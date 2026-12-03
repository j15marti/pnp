function check(){
const ok=(x)=>{if(!x)throw Error("assertion")};
const val=(l,a)=>l>0?a[l]:!a[-l];
const sat=(c,a)=>c.some(l=>val(l,a));
const nae=(c,a)=>{let v=c.map(l=>val(l,a));return v.some(Boolean)&&v.some(x=>!x)};
function build(F,v){
 let next=v, f=++next, triples=[];
 for(const c of F){let w=++next;triples.push([c[0],c[1],w],[-w,c[2],f])}
 let base=next; for(let i=1;i<=base;i++)triples.push([i,i,-i],[i,i,-i]);
 const groups=Array.from({length:base+1},()=>[]);next=0;let clauses=[], pairs=[];
 for(const tr of triples){let a=tr.map(l=>{let k=++next;groups[Math.abs(l)].push(k);return l>0?k:-k});pairs.push([a,a.map(l=>-l)]);clauses.push(...pairs.at(-1))}
 const edges=[];for(const g of groups.slice(1)){ok(g.length>=2);for(let i=0;i<g.length;i++)edges.push([-g[i],g[(i+1)%g.length]])}
 ok(edges.length%2===0);
 function enf(l0,l1,l2){let a=++next,b=++next,c=++next;clauses.push([l0,-a,b],[l1,-b,c],[l2,a,-c],[a,b,c],[-a,-b,-c])}
 for(let i=0;i<edges.length;i+=2){let a=++next,y=++next;clauses.push([...edges[i],-a],[...edges[i+1],-a]);enf(a,y,y);enf(a,-y,-y)}
 return {clauses,next,triples,groups,pairs,edges,base};
}
let local=0, formulas=0, flips=0, assignments=0, balanced=0;
for(let bits=0;bits<8;bits++){
 let l=[0,1,2].map(j=>!!(bits&(1<<j))), witness=false;
 for(let t=0;t<8;t++){let [a,b,c]=[0,1,2].map(j=>!!(t&(1<<j)));witness ||= (l[0]||!a||b)&&(l[1]||!b||c)&&(l[2]||a||!c)&&(a||b||c)&&(!a||!b||!c);local++}
 ok(witness===l.some(Boolean));
 let [x,y,z]=l;let ex=false;
 for(let w of [false,true]){let v=[x,y,w],q=[!w,z,false];ex||=v.some(Boolean)&&v.some(k=>!k)&&q.some(Boolean)&&q.some(k=>!k);local++}
 ok(ex===l.some(Boolean));
}
function audit(B){let count=Array.from({length:B.next+1},()=>[0,0]);for(const c of B.clauses){ok(c.length===3&&new Set(c.map(Math.abs)).size===3);for(let l of c)count[Math.abs(l)][+(l<0)]++}for(let q of count.slice(1)){ok(q[0]===2&&q[1]===2);balanced++}ok(B.clauses.length%2===0);return B.clauses.map(c=>c.join(",")).join(";")}
for(let p=0;p<64;p++){
 let F=Array.from({length:3},(_,i)=>[1,2,3].map((j,k)=>((p>>((i+k)%6))&1)?-j:j));
 let A=build(F,3);audit(A);formulas++;
 for(let i=0;i<F.length;i++){let G=F.map(c=>c.slice());G[i][0]*=-1;let B=build(G,3);audit(B);formulas++;ok(A.next===B.next&&A.clauses.length===B.clauses.length);
 let diff=[];for(let j=0;j<A.clauses.length;j++)for(let k=0;k<3;k++)if(A.clauses[j][k]!==B.clauses[j][k]){ok(A.clauses[j][k]===-B.clauses[j][k]);diff.push([j,k])}
 ok(diff.length===2&&Math.floor(diff[0][0]/2)===Math.floor(diff[1][0]/2));flips++;
 }
 for(let b=0;b<8;b++){let a=[false,...[0,1,2].map(j=>!!(b&(1<<j)))];let src=F.every(c=>sat(c,a)), projected=false;for(let aux=0;aux<8;aux++){let full=[...a,false,...[0,1,2].map(j=>!!(aux&(1<<j)))];if(A.triples.every(c=>nae(c,full)))projected=true;assignments++}ok(src===projected)}
}
return {local,formulas,flips,assignments,balanced};
}
console.log(check());
