function audit(){
const A=(x)=>{if(!x)throw Error("assert")};
const L=(l,x)=>l>0?x[l-1]:1-x[-l-1];
const Fgen=g=>{let f=[],v=(j,k)=>((j+g)%g)*6+k;for(let j=0;j<g;j++){let [a,b,c,d,e,h]=[1,2,3,4,5,6].map(k=>v(j,k));f.push([a,-b,-h],[b,-c,-v(j-1,5)],[c,-a,-v(j-1,4)],[d,-h,-a],[e,-d,-v(j+1,3)],[h,-e,-b],[a,b,c],[d,e,h])}return f};
const masks=[0,27,46,53];
let out=[];
for(let g of [2,4,8,16,32,64,128,256,512]){
let n=6*g,F=Fgen(g),words=masks.map(m=>Array.from({length:n},(_,i)=>1-((m>>(i%6))&1)));
let pos=Array(n).fill(0),neg=pos.slice(),rows=new Set();for(let c of F){A(new Set(c.map(Math.abs)).size===3);let key=c.slice().sort((a,b)=>a-b).join(",");A(!rows.has(key));rows.add(key);for(let l of c)(l>0?pos:neg)[Math.abs(l)-1]++}A(pos.every(a=>a===2)&&neg.every(a=>a===2));
let pairs=[];
for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
let x=words[i],y=words[j],D=new Set(x.map((a,k)=>k).filter(k=>x[k]!==y[k])),next=new Map(),prev=new Map(),a0x=Array(n).fill(0),a0y=Array(n).fill(0);
for(let c of F){let a=c.reduce((s,l)=>s+L(l,x),0),b=c.reduce((s,l)=>s+L(l,y),0);A(a%2===1&&b%2===1);if(a===1)a0x[Math.abs(c.find(l=>L(l,x)))-1]++;if(b===1)a0y[Math.abs(c.find(l=>L(l,y)))-1]++;
let v=c.filter(l=>D.has(Math.abs(l)-1));A(v.length===0||v.length===2);if(!v.length)continue;let fixed=c.find(l=>!D.has(Math.abs(l)-1));if(L(fixed,x))continue;if(!L(v[0],x))v.reverse();let s=Math.abs(v[0])-1,t=Math.abs(v[1])-1;A(!next.has(s)&&!prev.has(t));next.set(s,t);prev.set(t,s)}
A(D.size===4*g);A([...D].every(v=>next.has(v)&&prev.has(v)));let seen=new Set(),lengths=[];for(let v of D)if(!seen.has(v)){let w=v,k=0;while(!seen.has(w)){seen.add(w);k++;w=next.get(w)}A(w===v);lengths.push(k)}A(lengths.length===1);
pairs.push({masks:[masks[i],masks[j]],cycles:lengths,zeroOwners:[a0x.filter(a=>!a).length,a0y.filter(a=>!a).length]});
}out.push({n,pairs})}return out
}
console.log(JSON.stringify(audit(),null,2));
