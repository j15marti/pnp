// ASC-M49-AAR finite checks. Run with node.
let count=0;
function ok(b){if(!b)throw Error("assertion "+count);count++}
function rank(rows){let a=rows.slice(),r=0;for(let j=0;j<32;j++){let i=a.findIndex((v,i)=>i>=r&&((v>>>j)&1));if(i<0)continue;[a[r],a[i]]=[a[i],a[r]];for(let k=r+1;k<a.length;k++)if((a[k]>>>j)&1)a[k]^=a[r];r++}return r}
for(let n=1;n<=3;n++){const L=1<<n;for(let f=0;f<(1<<L);f++){
 let rows=Array(L).fill(0);
 for(let x=0;x<L;x++){let root=0;for(let a=0;a<L;a++){let all=1;for(let b=0;b<n;b++){let v=((f>>a)&1)&(1^((x>>b)&1)^((a>>b)&1));all&=v;if(v)rows[x]^=1<<(a*n+b);ok(v===(((f>>a)&1)&&(((x>>b)&1)===((a>>b)&1))?1:0));}root|=all;}ok(root===((f>>x)&1));}
 ok(rank(rows)<=n+1);
}}
function ball(L,r){let c=1n,s=1n;for(let i=1;i<=r;i++){c=c*BigInt(L-i+1)/BigInt(i);s+=c;}return s}
for(let n=5;n<=12;n++){let L=2**n,g=Math.floor(L/32);ok(((1n<<BigInt(g+1))*ball(L,Math.floor(L/3)))<(1n<<BigInt(L)));}
console.log(count+" checks passed");