// AFEC virtual query replay finite semantic checker. Run with node.
function check(){
 const clauses=[[],[1],[-1],[2],[-2],[1,2],[-1,2],[1,-2],[-1,-2],[1,-1]];
 const forms=Array.from({length:100},(_,i)=>[clauses[i%10],clauses[Math.floor(i/10)],clauses[(7*i+3)%10]]);
 const val=(cl,a)=>cl.some(l=>Boolean((a>>(Math.abs(l)-1))&1)===(l>0));
 const sat=f=>[0,1,2,3].some(a=>f.every(c=>val(c,a)));
 const at=(seed,state,t)=>forms[(seed+11*state+7*t)%forms.length];
 const next=(state,a,t)=>(3*state+a+t+1)%11;
 function trace(seed,initial,cap,answers){
  let state=initial,paid=0,records=[];
  for(let t=0;t<3;t++){
   let f=at(seed,state,t),a=answers===null?Number(sat(f)):(answers>>t)&1;
   records.push({f,a});
   if(a){paid+=2;if(paid>cap){state=-1;break;}}
   state=next(state,a,t);
  }
  return {state,records};
 }
 function a3(records){
  const y=records.filter(r=>r.a);
  function bank(i,ws){
   if(i<y.length){for(let a=0;a<4;a++)if(bank(i+1,[...ws,a]))return true;return false;}
   let j=0;
   for(const r of records){
    if(r.a){const w=ws[j++];for(const c of r.f)if(!val(c,w))return false;}
    else for(let a=0;a<4;a++){let found=false;for(const c of r.f)if(!val(c,a))found=true;if(!found)return false;}
   }
   return true;
  }
  return bank(0,[]);
 }
 function a4(records){
  for(const r of records){
   for(let a=0;a<4;a++){
    if(r.a){
     let found=false;
     for(let w=0;w<4;w++){let ok=true;for(const c of r.f)if(!val(c,w))ok=false;if(ok)found=true;}
     if(!found)return false;
    }else{
     let found=false;for(const c of r.f)if(!val(c,a))found=true;if(!found)return false;
    }
   }
  }
  return true;
 }
 let models=0,traces=0,accepted=0,overflow=0,wrongOverflow=0;
 for(let seed=0;seed<100;seed++)for(let init=0;init<11;init++)for(let cap of [0,2,4,6]){
  const truth=trace(seed,init,cap,null);models++;if(truth.state===-1)overflow++;
  const ends=new Set();
  for(let g=0;g<8;g++){
   const z=trace(seed,init,cap,g);traces++;
   const v3=a3(z.records),v4=a4(z.records);
   const correct=z.records.every(r=>Boolean(r.a)===sat(r.f));
   if(v3!==correct||v4!==correct)throw Error("transcript");
   if(v3){accepted++;ends.add(z.state);} else if(z.state===-1)wrongOverflow++;
  }
  if(ends.size!==1||!ends.has(truth.state))throw Error("endpoint");
 }
 const contradiction=[[1],[-1]];
 if(sat(contradiction)||!contradiction.every(c=>[0,1].some(a=>val(c,a)))||contradiction.some(c=>[0,1].every(a=>!val(c,a))))throw Error("quantifier swap");
 let rational=0,strictExamples=0;
 // Units 1/100. For k=5, full-volume 3-block optimum >= (a+w+2b)/3;
 // selected-witness 4-block optimum max((a+b)/2,b,w,d) when a>=b.
 for(let a=100;a<=180;a++)for(let b=10;b<=90;b++)for(let w=10;w<=90;w++){
  if(a+b<200&&w<100&&a+w+2*b>=300)strictExamples++;
  if(a+w+2*b>=300){
   // F3<1 requires x<100-b AND 2*x>a+w-100, impossible by the inequality.
   if(2*(100-b)>a+w-100)throw Error("frontier");
  }
  rational++;
 }
 return {models,traces,accepted,overflow,wrongOverflow,rational,strictExamples,example:{a:1.35,b:.6,w:.5,F3:"61/60",F4:"39/40"}};
}
console.log(JSON.stringify(check(), null, 2));
