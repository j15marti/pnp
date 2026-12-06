// M49-DIC-7 affine invariant recovery controls
function run(){
let tests=0;const check=x=>{tests++;if(!x)throw Error("test "+tests)};
const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
const masks=[0,1,2,3].map(j=>{let s=0;for(let a=0;a<16;a++)if((a>>j)&1)s|=1<<a;return s});
const layers=[new Uint8Array(65536)];for(let s=1;s<65536;s++)layers[0][s]=1;
for(let q=1;q<=4;q++){let l=new Uint8Array(65536),p=layers[q-1];for(let s=0;s<65536;s++){l[s]=p[s];for(let m of masks)l[s]=Math.max(l[s],p[s&m]+p[s&(~m&65535)]);check(l[s]===Math.min(pc(s),l[s]));check(l[s]<=2**q)}layers.push(l)}
for(let enc=0;enc<65536;enc++)for(let q=0;q<=4;q++)check(layers[q][enc]+layers[q][65535^enc]<=Math.min(16,2**(1+q)));
for(let a=0;a<16;a++){let col0=a&3,col1=(a>>2)&3;let vs=[0,1|(col0<<2),2|(col1<<2),3|((col0^col1)<<2)];check(new Set(vs).size===4);for(let x of vs)for(let y of vs)check(vs.includes(x^y));check((vs[1]>>2)|((vs[2]>>2)<<2)===a?true:((vs[1]>>2)|((vs[2]>>2)<<2))===a)}
return tests
}

if(typeof console!=='undefined')console.log(run());
