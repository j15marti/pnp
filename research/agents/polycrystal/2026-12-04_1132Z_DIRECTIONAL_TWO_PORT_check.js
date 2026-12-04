function check(){
let seed=913231, rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}, count={grains:0,points:0,median:0,reduction:0,height4:0};
function* tuples(n,x,a=[]){if(!n){yield a;return;}for(let i=1;i<=x;i++)yield* tuples(n-1,x,a.concat(i));}
function test(cs,a){return cs.every(([s,i,j,k])=>s*(a[i]-a[j])>0||s*(a[i]-a[k])>0)}
for(let x=2;x<=4;x++)for(let z=0;z<250;z++){
 let n=3+rnd(3),s=rnd(2)?1:-1,cs=[];for(let j=0,m=1+rnd(8);j<m;j++){let vs=[];while(vs.length<3){let v=rnd(n);if(!vs.includes(v))vs.push(v);}cs.push([s,...vs]);}
 let R=new Set();for(let a of tuples(n,x))if(test(cs,a))R.add(a[0]+','+a[1]);let pts=[...R].map(a=>a.split(',').map(Number)), clauses=[];
 if(!pts.length)clauses.push(()=>false);else{
 for(let p=0;p<2;p++){let vals=pts.map(a=>a[p]),lo=Math.min(...vals),hi=Math.max(...vals);clauses.push(a=>a[p]>=lo&&a[p]<=hi);}
 for(let k=2;k<=x;k++)for(let sg of [-1,1]){let h=a=>sg===1?a[0]>=k:a[0]<k;let ys=pts.filter(h).map(a=>a[1]);if(!ys.length)clauses.push(a=>!h(a));else {let lo=Math.min(...ys),hi=Math.max(...ys);clauses.push(a=>!h(a)||(a[1]>=lo&&a[1]<=hi));}}
 }
 for(let a of tuples(2,x)){if(clauses.every(c=>c(a))!==R.has(a.join(',')))throw Error('projection');count.points++;}
 for(let a of pts)for(let b of pts)for(let c of pts){let m=[0,1].map(i=>[a[i],b[i],c[i]].sort((u,v)=>u-v)[1]);if(!R.has(m.join(',')))throw Error('median');count.median++;}count.grains++;
}
function make(F,n){let q=2*n,gs=[];function fresh(){return q++;}function anchor(cs){let a=fresh(),b=fresh(),c=fresh(),d=fresh(),e=fresh(),f=fresh(),K=fresh();cs.push([1,a,c,d],[1,b,e,f],[1,K,a,b]);return K;}
 for(let i=0;i<n;i++){let X=2*i,Y=X+1,cs=[],K=anchor(cs),U=fresh(),V=fresh(),S=fresh(),T=fresh();cs.push([1,U,X,Y],[1,V,U,K],[1,S,X,K],[1,T,Y,K]);gs.push(cs);gs.push([[-1,fresh(),X,Y]]);}
 for(let C of F){let [X,Y,Z]=C.map(l=>2*(Math.abs(l)-1)+(l<0?1:0)),cs=[],K=anchor(cs),U=fresh(),V=fresh(),R=fresh();cs.push([1,U,X,Y],[1,V,Z,K],[1,R,U,V]);gs.push(cs);}return gs;}
function extend(cs,rails,x){let s=cs[0][0],vs=[...new Set(cs.flatMap(c=>c.slice(1)))],r=new Map(vs.map(v=>[v,v<rails.length?(s>0?rails[v]:x+1-rails[v]):1]));for(;;){let ch=false;for(let [_,a,b,c] of cs){let t=1+Math.min(r.get(b),r.get(c));if(t>r.get(a)){if(t>x||a<rails.length)return false;r.set(a,t);ch=true;}}if(!ch)return true;}}
for(let j=0;j<128;j++){let F=[];for(let mask=0;mask<8;mask++)if(rnd(7)<3)F.push([1,2,3].map((v,i)=>(mask>>i&1)?v:-v));let gs=make(F,3),sat=false;for(let a of tuples(3,2))if(F.every(c=>c.some(l=>(a[Math.abs(l)-1]===1)===(l>0))))sat=true;let nat=false;for(let a of tuples(6,3))if(gs.every(g=>extend(g,a,3))){nat=true;break;}if(sat!==nat)throw Error('reduction');if(!gs.every(g=>extend(g,[2,2,2,2,2,2],4)))throw Error('height4');count.reduction++;count.height4++;}
return count;
}
console.log(JSON.stringify(check()));
