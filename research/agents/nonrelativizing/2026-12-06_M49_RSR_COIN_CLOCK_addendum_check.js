/* M49-RSR-2B variable coin consumption: finite controls only. */
console.log((function test(){
let seed=19051,checks=0;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}function ck(x){if(!x)throw Error("coin-clock replay failure");checks++}
for(let trial=0;trial<400;trial++){
let b=2+rnd(9),theta=rnd(b),T=10+rnd(120),h=1+rnd(20),tape=Array.from({length:theta+T+b},()=>rnd(2)),blocks=[];
if(theta)blocks.push(tape.slice(0,theta).concat(Array(b-theta).fill(0)));for(let t=theta;t<tape.length;t+=b)blocks.push(tape.slice(t,t+b));
function bit(j){if(theta&&j<theta)return blocks[0][j];let u=j-theta;return blocks[Math.floor(u/b)+(theta?1:0)][u%b]}
let s=0,k=0,o=0,C=0,states=[],out=[];
function request(s,t){return (s+t)%5===0||t%17===0}
function step(s,t,c){let v=(7*s+3*c+t+1)%31;return [v,(v+t)%6===0||t%11===0]}
for(let t=0;t<T;t++){let occ=1+s%9;C+=occ;states.push({s,k,o,t,occ});let c=0;if(request(s,t)){c=tape[k];ck(c===bit(k));k++}let [v,e]=step(s,t,c);s=v;if(e){out.push({t,bit:v&1});o++}}
let cps=[states[0]],sum=0;for(let t=0;t+h<=T;t+=h){let p=states.slice(t,t+h).reduce((a,b)=>a.occ<=b.occ?a:b);sum+=p.occ;if(p.t!==cps.at(-1).t)cps.push(p)}ck(h*sum<=C);
for(let i=0;i<out.length;i++){let p=cps.filter(a=>a.o<=i).at(-1),s=p.s,k=p.k,o=p.o,found=false;for(let t=p.t;t<Math.min(T,p.t+2*h);t++){let c=request(s,t)?bit(k++):0;let [v,e]=step(s,t,c);s=v;if(e){if(o===i){ck(t===out[i].t&&(v&1)===out[i].bit);found=true;break}o++}}ck(found)}
}
return checks;
})());
