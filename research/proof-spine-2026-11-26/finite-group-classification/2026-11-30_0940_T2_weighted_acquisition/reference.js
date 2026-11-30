// Independent arithmetic reference for the BAL-NEAR weighted count.
// Run node reference.js. Does not use a source-to-target map to solve CNFs;
// this is only the independent generator-family count formula checker.
const t=i=>[i&1,(i>>1)&1,(i>>2)&1];
const S=(l,a,b,c)=>(l[0]||!a||b)&&(l[1]||!b||c)&&(l[2]||a||!c)&&(a||b||c)&&(!a||!b||!c);
const P=(l,a,b,c)=>(l[0]||a||!b)&&(l[1]||b||c)&&(l[2]||!a||c)&&(a||!b||!c)&&(!a||b||!c);
const table=fn=>Array.from({length:8},(_,i)=>Array.from({length:8},(_,j)=>+!!fn(t(i),...t(j))).reduce((a,b)=>a+b,0));
const s=table(S),p=table(P);
const w=(a,b,c)=>(a||b||c)?p[7-a-2*b-4*c]:0;
const f=Array.from({length:8},(_,i)=>{const [a,b,c]=t(i);return w(0,a,0)*w(1,b,c)+w(0,a,1)*w(0,b,c)});
let core=1n;for(let i=0;i<7;i++)core*=BigInt(f[7^i])**2n;core*=BigInt(f[7])**2n;
let packet=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let v=1;for(let i=0;i<2;i++)for(let j=0;j<2;j++)v*=w(1,a^i,b^j);packet+=v;}
let extra=0;for(let i=0;i<2;i++)for(let j=0;j<2;j++)extra+=f[1+2*i+4*j]**2;
const guards=[0,1].map(a=>[0,1].reduce((z,b)=>z+s[a+6*b]*s[a+6*(1-b)],0));
if(JSON.stringify(s)!=='[0,2,2,4,2,4,4,6]'||JSON.stringify(p)!=='[2,3,3,4,3,4,5,6]'||JSON.stringify(f)!=='[0,20,16,24,16,24,12,17]'||packet!==360||extra!==1841||core!==104602741365119385600n||guards.join(',')!=='0,24')throw Error('local discrepancy');
for(const g of [0,4,16,64,256]){const o=12*(8+g)+12;const z=BigInt(packet)*core*BigInt(extra)**BigInt(g)*24n**BigInt(o)*2n**BigInt(o/3);console.log(JSON.stringify({g,n:11*o,bitLength:z.toString(2).length,exact:z.toString()}))}
