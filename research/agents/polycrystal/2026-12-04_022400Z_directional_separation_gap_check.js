// Independent recurrence checker. Run: node <file>
console.log(JSON.stringify((function check(){
const assert=(b,m)=>{if(!b)throw Error(m)},stats={boundary:0,height4:0,flat_projection:0,flat_minimal_falsifiers:0};
function gen(n,F){let N=2*n,C=[],newv=()=>N++,add=(d,a,b,c)=>{assert(new Set([a,b,c]).size===3,"proper");C.push([d,a,b,c])};let [l1,l2,l3,l4,A,B,K]=Array.from({length:7},newv);add(1,A,l1,l2);add(1,B,l3,l4);add(1,K,A,B);
for(let i=0;i<n;i++){let X=2*i,Y=X+1,U=newv(),V=newv(),D=newv();add(1,U,X,Y);add(1,V,U,K);add(-1,D,X,Y);add(1,newv(),X,K);add(1,newv(),Y,K)}
for(let cl of F){let [X,Y,Z]=cl.map(l=>2*(Math.abs(l)-1)+Number(l<0)),U=newv(),V=newv(),R=newv();add(1,U,X,Y);add(1,V,Z,K);add(1,R,U,V)}return [N,C]}
function extend(N,C,b,x){for(let d of [1,-1]){let r=Array(N).fill(1);for(let i=0;i<b.length;i++)r[i]=d===1?b[i]:x+1-b[i];let change=true;while(change){change=false;for(let [q,a,u,v] of C)if(q===d){let z=1+Math.min(r[u],r[v]);if(z>r[a]){if(z>x)return false;r[a]=z;change=true}}}}return true}
function enumerate(n,x,fn){let a=Array(n).fill(1);function f(i){if(i===n){fn(a);return}for(let k=1;k<=x;k++){a[i]=k;f(i+1)}}f(0)}
for(let s=0;s<8;s++){let cl=Array.from({length:3},(_,i)=>(i+1)*(s>>i&1?-1:1)),[N,C]=gen(3,[cl]);enumerate(6,3,b=>{let expected=b.every(v=>v<=2)&&[0,1,2].every(i=>(b[2*i]===1)!==(b[2*i+1]===1))&&cl.some(l=>b[2*(Math.abs(l)-1)+Number(l<0)]===1);assert(extend(N,C,b,3)===expected,"boundary");stats.boundary++});assert(extend(N,C,Array(6).fill(2),4),"height4");stats.height4++}
function flat(h){let r=2**h,x=h+2,N=2*r,C=[],newv=()=>N++,add=(a,b,c)=>{assert(new Set([a,b,c]).size===3,"proper");C.push([1,a,b,c])};let prev=[newv(),newv()];for(let j=2;j<x;j++){let next=[newv(),newv()];for(let a of next)add(a,...prev);prev=next}let K=newv();add(K,...prev);let layer=[];for(let i=0;i<r;i++){let U=newv();add(U,2*i,K);add(U,2*i+1,K);layer.push(U)}while(layer.length>1){let next=[];for(let i=0;i<layer.length;i+=2){let v=newv();add(v,layer[i],layer[i+1]);next.push(v)}layer=next}return {r,x,N,C}}
for(let h=1;h<=3;h++){let {r,x,N,C}=flat(h);enumerate(2*r,2,b=>{let expected=Array.from({length:r},(_,i)=>b[2*i]===1&&b[2*i+1]===1).some(Boolean);assert(extend(N,C,b,x)===expected,"flat");stats.flat_projection++;if(Array.from({length:r},(_,i)=>b[2*i]+b[2*i+1]===3).every(Boolean))stats.flat_minimal_falsifiers++})}return stats;
})(),null,2));
