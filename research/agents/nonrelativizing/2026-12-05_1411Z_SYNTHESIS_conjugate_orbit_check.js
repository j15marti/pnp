// M49-COR finite checker. Run: node conjugate_orbit_check.js
const mul=(a,b)=>{let z=0;for(let i=0;i<2;i++){if(b&1)z^=a;b>>=1;a<<=1;if(a&4)a^=7}return z};
const tr=a=>a^mul(a,a);
const val=(z,x,m)=>{let c=1;for(let j=0;j<m;j++){let t=(z>>j&1)?3:2;c=mul(c,(x>>j&1)?t:t^1)}return c};
let tables=0,pointChecks=0,independenceChecks=0,deltaChecks=0,pairSupportChecks=0;
for(let m=1;m<=3;m++){let M=1<<m,L=M/2;let seen=new Set;
for(let f=0;f<1<<M;f++){let v=Array.from({length:M},(_,z)=>{let a=0;for(let x=0;x<M;x++)if(f>>x&1)a^=val(z,x,m);return a});
for(let z=0;z<M;z++)if(v[z^(M-1)]!==mul(v[z],v[z]))throw Error("conjugacy");
let k=v.slice(0,L).join("");if(seen.has(k))throw Error("not injective");seen.add(k);tables++;
for(let x=0;x<M;x++){let a=0;for(let z=0;z<L;z++)a^=tr(mul(val(x,z,m),v[z]));if(a!==(f>>x&1))throw Error("inverse");pointChecks++}}
if(seen.size!==4**L)throw Error("surjectivity");
for(let J=0;J<1<<M;J++){let U=0;for(let z=0;z<M;z++)if(J>>z&1)U|=(1<<z)|(1<<(z^(M-1)));
let rank=U.toString(2).replace(/0/g,"").length;let outputs=new Set;for(let k of seen){let out="";for(let z=0;z<M;z++)if(J>>z&1){let a=+(k[z<L?z:z^(M-1)]);out+=z<L?a:mul(a,a)}outputs.add(out)}
if(outputs.size!==2**rank)throw Error("subset rank");independenceChecks++}
for(let x=0;x<M;x++)for(let z=0;z<L;z++){if(![1,2,3].some(a=>tr(mul(val(x,z,m),a))===1))throw Error("missing orbit not necessary");deltaChecks++}}
for(let m=1;m<=8;m++){let M=1<<m;for(let d=1;d<=m;d++){let x=0,y=(1<<d)-1,needed=0;for(let z=0;z<M/2;z++)if(val(z,x,m)!==val(z,y,m))needed++;let expected=M/2*(1-(2**d+2*(-1)**d)/(3*2**d));if(needed!==expected)throw Error("pair support");pairSupportChecks++}}
console.log(JSON.stringify({tables,pointChecks,independenceChecks,deltaChecks,pairSupportChecks}));