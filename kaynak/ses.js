/* ---- Budget Wars: a back-room auction in 1926. Tuba and plucked strings stride, a clarinet rags, the typewriter keeps the books ---- */
const SES=(()=>{
  const ins=({make,norm,modal,sin,exp,TAU,SR,rnd,lp,reson,osc,table,sawH,drop,burst,add})=>{const odd=table([1,0,.6,0,.42,0,.2,0,.1]),brs=table(sawH(12));return{
    tuba:[f=>{const o=osc(brs);let a=0,b=0;return norm(make(.55,t=>{const c=.03+.1*exp(-t*9);a+=(o(f*(1-.04*exp(-t*60)))-a)*c;b+=(a-b)*c;return b*Math.min(1,t*60)*Math.pow(1-t/.55,.9)}))},[34,43,52]],
    clar:[f=>{const o=osc(odd),l=lp(.35);return norm(make(.8,t=>l(o(f*(1+.006*sin(TAU*5.5*t)-.05*exp(-t*50)))+.02*rnd())*Math.min(1,t*50)*Math.pow(1-t/.8,.6)))},[60,68,76,84]],
    pizz:[f=>{const o=osc(brs),l=lp(.3);return norm(make(.4,t=>l(o(f)+.6*o(f*.002))*exp(-t*13)*Math.min(1,t*400)))},[52,62,72]],
    key:[()=>add(SR*.07,[burst(.03,3400,2,120),1],[modal(2100,.06,[[1,1,90],[1.6,.6,120]],.9),.6])], carriage:[()=>{const r=reson();return add(SR*.75,[norm(make(.32,t=>r(rnd()*(sin(TAU*58*t)>.2?1:.1),2600,1.5))),.5],[modal(2350,.5,[[1,1,7],[2.01,.4,12]],.1),.8,.3]);}],
    brush:[()=>{const r=reson();return norm(make(.16,t=>r(rnd(),4200,.7)*Math.min(1,t*40)*Math.pow(1-t/.16,1.4)))}], pop:[()=>drop(.1,700,260,40,40,.2)]}};
  const stride=[{i:'tuba',v:.42,c:1,o:-24,p:['0.......4.......','0.......4...5.6.']},{i:'pizz',v:.2,c:1,k:[2,4,6],pan:-.3,p:['....x.......x...']},{i:'brush',v:.2,pan:.25,p:['..o.x.o...o.x.oo']}];
  const type=[{i:'key',v:.14,pan:.45,p:['x.xx..x.xxx.....','','xx.x.xx.x.......','']},{i:'carriage',v:.12,pan:.45,p:['','','','........x.......']}];
  const songs={
    menu:{g:1.5,bpm:96,root:60,scale:'mix',sw:.36,bars:8,ch:[0,0,3,3,1,4,0,4],t:[...stride,...type,{i:'clar',v:.2,rv:.3,p:['..4.5.7...5.4...','2...0...........','..3.4.5...7.5...','3...............','..1.2.3.4.5.6...','8.7.6.5.4...3...','2.1.0...2.1.0...','............4.5.']}]},
    game:{g:1.3,bpm:112,root:57,scale:'har',sw:.3,push:.18,bars:8,ch:[0,0,4,4,4,4,0,0],t:[...stride,...type,{i:'pizz',v:.2,c:1,pan:.2,p:['0.2.4...0.2.4...','0.2.4.7.4.2.0...']},{i:'pop',v:.2,l:.35,rv:.2,p:['......x.......x.']},{i:'clar',v:.19,rv:.25,l:.45,p:['7...6.7.8.7.....','4...............','6...5.6.7.6.....','4...............','','4.5.6.7.8...6...','7...4...2...0...','']},{i:'brass',v:.17,c:1,k:[0,2,4],len:1.2,l:.7,rv:.2,p:['x.....x.........','..........x...x.']}]},
    result:{g:1.3,bpm:124,root:60,scale:'mix',sw:.32,bars:4,ch:[0,3,4,0],t:[...stride,{i:'clar',v:.22,rv:.3,p:['4.5.7.5.4.5.7.9.','8.7.5.3.5.......','6.7.8.7.6.5.4.1.','0...4...7.......']},{i:'clap',v:.2,rv:.2,p:['....x.......x...']}]},
  };
  return FlixSes({ins,songs,sig:[7,6,7,12],sigT:[0,.7,1.4,3],home:'menu',musicVol:.46,sound:AU.on,fx:['coin','marimba','wood','oh','thud','gavel','cash','brass','swish','dum','tek','tick2','tock','kalimba','bell','crash','crowd','key','carriage','clar']});
})();
function sfx(k,x){
  const h=SES.hit;
  if(k==="bid"){ const n=Math.min(12,Math.floor((x||1)/2)); h('coin',60,{v:.2,rate:.9+n*.02}); h('marimba',SES.deg(n%9),{v:.4,rv:.2}); h('wood',60,{v:.2}); }
  else if(k==="out"){ h('oh',60,{v:.32,j:.15}); h('thud',60,{v:.35}); }
  else if(k==="sold"){ SES.duck(.7,.35); h('gavel',60,{v:.75}); h('cash',60,{v:.34,t:.24}); h('brass',SES.deg(1),{v:.22,t:.2}); h('brass',SES.deg(3),{v:.22,t:.2}); }
  else if(k==="unsold"){ SES.duck(.5,.5); h('gavel',60,{v:.5,rate:.8}); h('brass',SES.deg(1,-1),{v:.24,bend:.84}); }
  else if(k==="drop"){ h('swish',60,{v:.3}); h('dum',60,{v:.6}); h('tek',60,{v:.2,t:.03}); }
  else if(k==="tick"){ h('tick2',60,{v:.4}); h('tock',60,{v:.3,t:.12}); SES.level(.9); }
  else if(k==="vote"){ h('wood',60,{v:.26}); h('kalimba',SES.deg(1,1),{v:.18}); }
  else if(k==="win"){ SES.duck(1.4,.2); SES.sig('clar',{v:.36,o:12,gap:.12}); SES.sig('brass',{v:.24,o:0,gap:.12}); h('carriage',60,{v:.4,t:.5}); h('crash',60,{v:.2,t:.36}); h('crowd',60,{v:.3,t:.3}); }
  else if(k==="lose"){ SES.duck(1.2,.25); SES.sig('tuba',{v:.5,o:-12,gap:.2,flip:1}); }
}
