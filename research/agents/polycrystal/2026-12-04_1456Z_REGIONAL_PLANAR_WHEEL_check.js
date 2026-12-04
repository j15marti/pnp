// P4W-1 exact integer verification; node <file>
let seed=0x9e3779b9; function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
function assert(x,msg){if(!x)throw Error(msg);}
const pairs=[[0,1],[1,2],[2,3],[0,3],[0,2],[1,3]];
let fixtures=0,contexts=0,assignments=0;
function spin(mask,i){return (mask>>i&1)?-1:1;}
function profile(n,edges){let f=Array(8).fill(Infinity);for(let mask=0;mask<1<<(n-1);mask++){let z=mask<<1,e=0;for(let [u,v,j] of edges)e+=j*spin(z,u)*spin(z,v);let b=(z>>1)&7;f[b]=Math.min(f[b],e);assignments++;}return f;}
function coeff(f,idx){let s=0;for(let m=0;m<8;m++){let z=m<<1,p=1;for(let i of idx)p*=spin(z,i);s+=f[m]*p;}return s;}
function check(f){let q=pairs.map(p=>coeff(f,p)),a=q[4],b=q[5],c=coeff(f,[0,1,2,3]);assert(2*c===Math.abs(a+b)-Math.abs(a-b),'tropical identity');let A=Math.abs(a)+Math.abs(b),B=2*Math.min(Math.abs(a),Math.abs(b));let j=Math.abs(a)>=Math.abs(b)?[A,B,A,B]:[B,A,B,A];if(a>0)j[0]*=-1;if(b>0)j[1]*=-1;
let star=Array.from({length:8},(_,m)=>-Math.abs(j.reduce((s,v,i)=>s+v*spin(m<<1,i),0)));
let sq=pairs.map(p=>coeff(star,p));assert(sq[4]===8*a&&sq[5]===8*b&&coeff(star,[0,1,2,3])===8*c,'star coefficients');
let residual=f.map((v,m)=>8*v-star[m]);let C=coeff(residual,[]),adj=pairs.slice(0,4).map(p=>coeff(residual,p));for(let m=0;m<8;m++){let z=m<<1;let val=8*star[m]+C+adj.reduce((s,v,i)=>s+v*spin(z,pairs[i][0])*spin(z,pairs[i][1]),0);assert(val===64*f[m],'wheel value');contexts++;}fixtures++;}
const wheel=[[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]];
for(let p=0;p<3**8;p++){let v=p;let edges=wheel.map(([a,b])=>{let w=v%3-1;v=Math.floor(v/3);return [a,b,w]});check(profile(5,edges));}
for(let r=0;r<400;r++){let n=5+rand(7),edges=wheel.map(([a,b])=>[a,b,rand(15)-7]);let faces=[[0,1,4],[1,2,4],[2,3,4],[3,0,4]];for(let v=5;v<n;v++){let f=faces.splice(rand(faces.length),1)[0];for(let u of f)edges.push([u,v,rand(15)-7]);faces.push([f[0],f[1],v],[f[1],f[2],v],[f[2],f[0],v]);}check(profile(n,edges));}
let crossing=profile(4,[[0,2,-1],[1,3,-1]]);let a=coeff(crossing,[0,2]),b=coeff(crossing,[1,3]),c=coeff(crossing,[0,1,2,3]);assert(2*c!==Math.abs(a+b)-Math.abs(a-b),'crossing obstruction');
let star=profile(5,wheel.slice(4).map(([a,b])=>[a,b,1]));assert(coeff(star,[0,1,2,3])!==0,'quadratic-only obstruction');
console.log(JSON.stringify({fixtures,contexts,assignments,crossing,star}));