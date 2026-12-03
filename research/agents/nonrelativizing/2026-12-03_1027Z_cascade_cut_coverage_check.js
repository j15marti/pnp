function check(){
let rectangles=0, pairs=0, sound=0, covers=0, cnf=0, seed=123456789;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function verify(m,rs){const d=1<<m;let A=0,E=0;const groups=Array(rs.length).fill(0);
for(let a=0;a<d;a++){let i=rs.findIndex(([x,y])=>((x>>a)&1)&&((y>>(d-1-a))&1));if(i>=0){A++;groups[i]++}
for(let b=0;b<d;b++)if((a&b)&&rs.some(([x,y])=>((x>>a)&1)&&((y>>b)&1)))E++;}
const witness=groups.reduce((s,g)=>s+g*(g-1)/2,0);
if(E<witness||2*rs.length*E<A*A-rs.length*A)throw Error("collision inequality");
if(E===0){if(A>rs.length)throw Error("sound cover");sound++}
return [A,E];
}
for(let m=1;m<=3;m++){let d=1<<m;for(let x=0;x<1<<d;x++)for(let y=0;y<1<<d;y++){verify(m,[[x,y]]);rectangles++}
for(let a=0;a<d;a++)for(let b=a+1;b<d;b++){if(!(a&(d-1-b))&&!(b&(d-1-a)))throw Error("fooling set");pairs++}}
for(let i=0;i<3000;i++){let m=1+ rnd(4),d=1<<m,rs=Array.from({length:1+rnd(8)},()=>[rnd(1<<d),rnd(1<<d)]);verify(m,rs);covers++}
for(let m=1;m<=4;m++){const d=1<<m;for(let a=0;a<d;a++)for(let b=0;b<d;b++){let sat=false;
for(let t=0;t<d;t++)for(let r=0;r<d;r++){let good=true;for(let j=0;j<m;j++){let x=(a>>j)&1,y=(b>>j)&1,v=(t>>j)&1,o=(r>>j)&1,prev=j?((r>>(j-1))&1):0;
if(!((!v||x)&&(!v||y)&&(v||!x||!y)&&(!prev||o)&&(!v||o)&&(!o||prev||v)))good=false}
if(good&&((r>>(m-1))&1))sat=true}
if(sat!==Boolean(a&b))throw Error("CNF mismatch");cnf++}}
return {rectangles,pairs,sound,covers,cnf};
}
console.log(check());
