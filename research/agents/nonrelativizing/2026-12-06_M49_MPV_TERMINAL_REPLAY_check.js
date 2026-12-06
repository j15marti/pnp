// M49-MPV terminal replay and adaptive read-once finite controls. Run with node.
function temporalChecker(){
let seed=441002,checks=0,machines=0,replayChecks=0,entropyChecks=0,early=0,repeat=0,firewall=0;
function a(b){checks++;if(!b)throw Error("failure "+checks);}
function r(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);}
function entropy(xs){let m=new Map();for(let x of xs)m.set(x,(m.get(x)||0)+1);let h=0;for(let v of m.values()){let p=v/xs.length;h-=p*Math.log2(p);}return h;}
function volume(n,q){let c=1,s=1;for(let i=1;i<=Math.min(n,q);i++){c=c*(n-i+1)/i;s+=c;}return s;}
for(let z=0;z<400;z++){
 let n=3+r(5),Tmax=3+r(8),m=2+r(18),tab=[];
 for(let t=0;t<Tmax;t++){let l=[];for(let s=0;s<m;s++)l.push({addr:r(n),next:[r(m),r(m)],stop:t>=1&&r(7)===0});tab.push(l);}
 let paths=[];
 for(let x=0;x<2**n;x++){let t=0,s=0,st=["0:0"],bits=[],addresses=[];
 while(t<Tmax){let rule=tab[t][s];if(rule.stop)break;let b=(x>>rule.addr)&1;addresses.push(rule.addr);bits.push(b);s=rule.next[b];t++;st.push(t+":"+s);}
 if(t<Tmax)early++;if(new Set(addresses).size<addresses.length)repeat++;
 paths.push({st,bits,T:t,final:st[t]});}
 let H=entropy(paths.map(p=>p.final));
 for(let j=0;j<=Tmax+2;j++){
 let map=new Map(),states=[];
 for(let p of paths){let state=p.T>=j?p.st[p.T-j]:"START",b=p.bits.slice(Math.max(0,p.T-j)).join("").padEnd(j,"0"),key=state+"|"+b;states.push(state);
 if(map.has(key))a(map.get(key)===p.final);else map.set(key,p.final);replayChecks++;}
 a(entropy(states)+j+1e-9>=H);entropyChecks++;
 }
 // All exact cache-fiber raw probe complexities, unrestricted decoder.
 let fib=new Map();for(let x=0;x<paths.length;x++){let k=paths[x].final;if(!fib.has(k))fib.set(k,[]);fib.get(k).push(x);}
 let q=0;for(let arr of fib.values())for(let x of arr){let ds=arr.filter(y=>y!==x).map(y=>x^y),best=n;for(let s=0;s<2**n;s++){let pc=s.toString(2).replace(/0/g,"").length;if(pc<best&&ds.every(d=>d&s))best=pc;}q=Math.max(q,best);}
 a(H+1e-9>=n-Math.log2(volume(n,q)));machines++;
}
// Adaptive read-once layers with state merging, next reads selected outside past-union.
for(let trial=0;trial<250;trial++){
 let n=4+r(4),depth=1+r(3),paths=Array.from({length:2**n},(_,x)=>({x,state:0,read:0,states:[0]}));
 for(let t=0;t<depth;t++){
 let unions=new Map();for(let p of paths)unions.set(p.state,(unions.get(p.state)||0)|p.read);
 let rules=new Map();for(let [s,u] of unions){let free=Array.from({length:n},(_,i)=>i).filter(i=>!(u&(1<<i)));if(free.length===0){rules=null;break;}rules.set(s,{i:free[r(free.length)],to:[r(4),r(4)]});}
 if(!rules)break;
 for(let p of paths){let rr=rules.get(p.state);a(!(p.read&(1<<rr.i)));p.read|=1<<rr.i;p.state=rr.to[(p.x>>rr.i)&1];p.states.push(p.state);}
 }
 let T=paths[0].states.length-1,fib=new Map();for(let p of paths){if(!fib.has(p.state))fib.set(p.state,[]);fib.get(p.state).push(p.x);}
 let q=0;for(let arr of fib.values())for(let x of arr){let ds=arr.filter(y=>y!==x).map(y=>x^y),best=n;for(let s=0;s<2**n;s++){let pc=s.toString(2).replace(/0/g,"").length;if(pc<best&&ds.every(d=>d&s))best=pc;}q=Math.max(q,best);}
 for(let t=0;t<=T;t++){let count=new Map();for(let p of paths)count.set(p.states[t],(count.get(p.states[t])||0)+1);for(let c of count.values()){a(c<=2**(n-t)*volume(t,q));firewall++;}}
}
return{checks,machines,replayChecks,entropyChecks,early,repeat,firewall};
}
console.log(temporalChecker());
