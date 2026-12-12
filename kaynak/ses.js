/* ---- Budget Wars: a swinging auction house. Walking bass, finger snaps and brass; the band gets louder as the bidding heats up ---- */
const SES=(()=>{
  const A=['0.04..3.7...6.4.','....7.7.6.5.4...','0.04..3.9...8.7.','5.4.2...4.......'],B=['7..9..8.7.5.4...','5..7..5.4.2.0...','7..9..8.7.5.4.2.','4...8...7.......'],R=['','','',''];
  const CHD=[0,0,3,4,0,0,3,4,5,3,1,4,0,5,1,4];
  const band=[{i:'bass',v:.4,c:1,o:-24,p:['0.2.4.5.4.2.1.2.','0.2.4.5.7.5.4.2.']},{i:'snap',v:.24,rv:.2,p:['....x.......x...']},{i:'hat',v:.12,pan:.25,p:['x..-x.-ox..-x.-o']},{i:'kick',v:.34,l:.35,p:['x.....-.x..o....']},{i:'snare',v:.14,rv:.15,l:.45,p:['....x..-....x.-o']}];
  const songs={
    menu:{bpm:84,root:60,scale:'dor',sw:.34,bars:16,ch:CHD,t:[...band,{i:'tine',v:.15,c:1,k:[0,2,4,6],pan:-.3,rv:.2,len:2.5,p:['...x......x.....','......x....x....']},{i:'flute',i2:'marimba',v:.2,rv:.35,p:[...R,...A,...B,...A]}]},
    game:{bpm:94,root:60,scale:'dor',sw:.34,push:.1,bars:16,ch:CHD,t:[...band,{i:'nylon',v:.17,c:1,k:[2,4,6],pan:-.3,len:1.5,p:['x...x...x...x...']},{i:'brass',v:.15,c:1,k:[2,4,6],pan:.25,rv:.2,len:1.2,l:.5,p:['...x..x.........','..........x..x..']},{i:'marimba',i2:'brass',v:.2,rv:.3,l:.3,p:[...A,...R,...B,...A]},{i:'tom',v:.26,l:.75,p:['','','','........x.xxx.xx']}]},
    result:{bpm:104,root:60,scale:'mix',sw:.3,bars:8,ch:[0,5,3,4],t:[...band,{i:'brass',v:.2,rv:.3,p:[...A,...B]},{i:'clap',v:.22,rv:.2,p:['....x.......x...']},{i:'tine',v:.15,c:1,k:[0,2,4],pan:-.3,len:2,p:['x..x..x...x..x..']}]},
  };
  return FlixSes({songs,home:'menu',musicVol:.46,sound:AU.on,fx:['coin','marimba','wood','oh','thud','gavel','cash','brass','swish','dum','tek','tick2','tock','kalimba','bell','crash','crowd']});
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
  else if(k==="win"){ SES.duck(1.4,.2); SES.sig('brass',{v:.34,o:0}); SES.sig('bell',{v:.2,o:12}); h('crash',60,{v:.2,t:.36}); h('crowd',60,{v:.3,t:.3}); }
  else if(k==="lose"){ SES.duck(1.2,.25); SES.sig('brass',{v:.3,o:0,gap:.17,flip:1}); }
}
