const pondCurrentFrames = new WeakMap();

// A passing swell reaches neighboring plants in sequence. The flexible tips
// lag behind the lower stem, while the base stays fixed in the gravel.
function pondReedOffset(x, height, step, seconds) {
  if (seconds == null || !step) return 0;
  const flex=step/height;
  const phase=seconds*.87-x*.075-flex*1.6;
  const swell=Math.sin(phase)+.32*Math.sin(phase*1.8+x*.12);
  return height*.074*flex*flex*swell;
}

function drawPondArtwork(canvas, underwater) {
  const output = canvas.getContext('2d');
  if (!output) return;
  let ctx = output;
  const layers=[];
  // Cache the stationary water and rocks separately to keep the rear plants
  // behind the stones without repainting thousands of details every frame.
  function staticLayer() {
    const layer=canvas.ownerDocument.createElement('canvas');
    layer.width=canvas.width;
    layer.height=canvas.height;
    ctx=layer.getContext('2d');
    layers.push(()=>output.drawImage(layer,0,0));
  }
  function finishScene() {
    ctx=output;
    const paint=seconds=>{
      for(const draw of layers)draw(seconds);
    };
    pondCurrentFrames.set(canvas,paint);
    paint(null);
  }
  const W = 176, H = 68;
  const scaleX = canvas.width / W, scaleY = canvas.height / H;
  let seed = underwater ? 489 : 121;
  function random(limit) {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * limit);
  }
  function rect(color,x,y,w,h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x*scaleX),Math.round(y*scaleY),Math.round(w*scaleX),Math.round(h*scaleY));
  }
  function fine(color,x,y,width=1) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x*scaleX),Math.round(y*scaleY),width,1);
  }
  function blend(a,b,mix) {
    const rgb = a.map((value,i)=>Math.round(value+(b[i]-value)*mix));
    return `rgb(${rgb.join(',')})`;
  }
  function wash(top,bottom) {
    for (let y=0; y<canvas.height; y++) {
      ctx.fillStyle = blend(top,bottom,y/(canvas.height-1));
      ctx.fillRect(0,y,canvas.width,1);
    }
  }
  function stone(x,y,w,h,colors) {
    for (let row=0; row<h; row+=.5) {
      const edge = Math.floor(w * .96 * Math.pow(Math.abs(2*row/h-1),2.2))/2;
      const width = w-2*edge;
      const color = colors[row < h*.28 ? 0 : row < h*.72 ? 1 : 2];
      rect(color,x+edge,y+row,width,.5);
      if (width < 5) continue;
      rect(colors[2],x+edge+width-1,y+row,1,.5);
      if (row < h*.45) {
        fine('#f9f4c477',x+edge+1,y+row+.5,2+random(4));
        fine('#d9dfb45a',x+edge+2+random(width-4),y+row,1+random(3));
      } else {
        fine('#254c5140',x+edge+1+random(width-3),y+row+.5,2+random(3));
      }
      for (let fleck=0; fleck<Math.max(1,width/13); fleck++) {
        const left=1+random(width-3);
        const fleckColor=row < h*.52 ? (random(3) ? colors[1] : '#eef0b63b') : colors[random(2)+1];
        fine(fleckColor,x+edge+left,y+row,Math.min(1+random(3),width-left-1));
      }
    }
  }
  function reed(x,y,height,bend,stalk,leaf,light) {
    // Sample the leaf sizes once so they don't flicker between frames.
    const widths=[];
    for(let step=2;step<height;step+=5) widths[step]=Math.max(1.5,5.5*(1-step/height))+random(3);
    const draw=seconds=>drawReed(x,y,height,bend,stalk,leaf,light,widths,seconds);
    if (underwater) layers.push(draw);
    else draw(null);
  }
  function drawReed(x,y,height,bend,stalk,leaf,light,widths,seconds) {
    const stemAt=step=>x+Math.round(2*(bend*(step/height)**2+pondReedOffset(x,height,step,seconds)))/2;
    let previous=x;
    for (let step=0; step<height; step++) {
      const stemX=stemAt(step);
      if (seconds==null) rect(stalk,stemX,y-step,1,1.5);
      else rect(stalk,Math.min(previous,stemX),y-step,1+Math.abs(stemX-previous),1.5);
      previous=stemX;
      if (step%5!==2) continue;
      const width = widths[step];
      for (const side of [-1,1]) {
        const flutter=seconds==null?0:Math.round(Math.sin(seconds*1.6-x*.09-step*.14+side)*step/height)*.5;
        const rise=side===-1 ? .5 : 2;
        const leafY = y-step-rise;
        const root=seconds==null?stemX:stemAt(step+rise);
        const tipX = root+side*width;
        rect(leaf,Math.min(tipX,root),leafY,width,.5);
        rect(leaf,Math.min(tipX+side*.5,root+side*1.5),leafY-.5+flutter,width*.7,Math.max(.5,.5-flutter));
        rect(light,Math.min(tipX,root),leafY-1+flutter,width*.5,.5);
      }
      fine('#d8f6b65b',stemX,y-step,2);
    }
  }
  function stroke(x,y,width,palette) {
    let offset=0;
    for (const [length,rise,color] of palette) {
      rect(color,x+offset,y+rise,Math.max(1,Math.round(width*length)),1);
      offset+=Math.round(width*length)+1;
    }
  }

  if (underwater) staticLayer();
  if (underwater === 'ocean') {
    wash([191,236,236],[103,172,180]);

    for (const x of [3,12,26,147,163,172]) {
      reed(x,H-8,13+random(23),random(11)-5,'#5c9f9c','#6baca5','#89beb0');
    }
    staticLayer();
    for (let x=0; x<W; x+=2) {
      const ridge = H-12 + Math.round(2*Math.sin(x/15));
      rect('#b6ccaa',x,ridge,2,H-ridge);
      rect('#e6dab3',x,ridge+3,2,H-ridge-3);
    }
    for (const [x,y,w,h] of [[-6,54,28,13],[18,58,16,8],[137,55,23,11],[155,53,25,15]]) {
      stone(x,y,w,h,['#96b3ad','#779e9a','#5f8889']);
    }
    for (let i=0; i<90; i++) {
      fine(i%3 ? '#bcad875d' : '#fff4cead',random(W),62+random(6),1+random(4));
    }
    for (const [x,height,color] of [[11,14,'#ce9699'],[28,9,'#d3a1ab'],[152,13,'#c69eb0'],[168,16,'#cc9b9b']]) {
      rect(color,x,61-height,1.5,height);
      for (const side of [-1,1]) {
        const offset = side < 0 ? -4 : 4;
        rect(color,x+Math.min(0,offset),61-height*.45,5,1.5);
        rect(color,x+offset,61-height*.8,1.5,height*.4);
      }
    }
    return finishScene();
  }

  if (underwater) {
    wash([118,224,217],[42,107,130]);
    for (let y=0; y<H; y+=1.5) {
      for(let x=0; x<W; x+=3) fine('#74e4dc2c',x+y%3,y);
    }

    for (let i=0; i<31; i++) {
      const x=random(W), y=2+random(H-16);
      fine(i%3 ? '#d2fcf2b0' : '#357c94a0',x,y+.5,1+i%2);
    }
    for (let x=4; x<W; x+=12+random(9)) {
      reed(x,H-5,19+random(34),random(13)-6,'#438f91','#4e9c95','#65b5a6');
    }
    staticLayer();
    rect('#3b7682',0,H-11,W,11);
    stone(22,H-25,34,22,['#5d989e','#467e89','#366c7c']);
    stone(103,H-23,46,23,['#55969d','#427d89','#326674']);
    for (let i=0; i<18; i++) {
      stone(random(W)-12,H-18+random(17),10+random(25),4+random(10),['#66929a','#527f8d','#376e7c']);
    }
    for (const [x,y,w] of [
      [34,H-10,20],[85,H-11,24],[124,H-10,23],[62,H-8,17],[150,H-8,17],
      [12,H-13,18],[53,H-8,17],[75,H-14,15],[107,H-8,18],[146,H-14,18]
    ]) {
      stone(x,y,w,10,['#7aa5a6','#5c8891','#3c7383']);
    }
    for (const [position,height,bend] of [[.025,52,6],[.14,35,-6],[.77,48,7],[.90,38,-8],[.965,54,-5]]) {
      reed(Math.round(W*position),H-4,height,bend,'#256f70','#367e6d','#6eb28a');
    }
    for(let i=0;i<25;i++) {
      rect(i%3===0 ? '#a8bb91' : '#71a4a4',random(W),H-10+random(10),1+random(2),1);
    }
    for(let i=0;i<36;i++) {
      fine(i%2 ? '#d3c9a294' : '#94c5c1a8',random(W)+.5,H-12+random(12)+.5,1+random(3));
    }
    for (let i=0; i<7; i++) {
      stroke(random(W),random(6),12+random(17),[[.38,0,'#d9fff0'],[.22,1,'#b5f8ee']]);
    }
    return finishScene();
  }

  wash([180,203,151],[81,147,154]);
  for (let y=15; y<H; y+=5) {
    rect('#b9e7cc35', W*.25,y,W*.53,.5);
    rect('#e4ebc848',W*.34,y+1,W*.18,.5);
  }
  for (let i=0;i<30;i++) {
    const y=random(H), x=random(W);
    rect(i%2 ? '#b5dcc483' : '#467f8d83', x,y,4+random(20),1);
  }
  for(let i=0;i<22;i++) {
    const x=i*9-5, y=random(11)-3;
    stone(x,y,9+random(16),6+random(13),['#c5ca95','#89996c','#607757']);
  }
  const rocks = [
    [-9,18,30,21],[12,9,26,18],[33,3,20,13],[124,8,27,14],
    [149,17,25,20],[158,1,26,21],[-9,H-19,36,24],[20,H-9,28,16],
    [123,H-15,28,20],[149,H-23,33,29],[166,H-32,27,28]
  ];
  rocks.forEach(([x,y,w,h],i) => stone(x*W/176,y,w*W/176,h,
    i%2 ? ['#d3d1a6','#a2aa7d','#657951'] : ['#dce0ac','#9caf72','#677d55']));
  for (const [x,y,height,bend] of [[6,18,16,5],[27,15,12,-5],[137,10,12,4],[154,20,19,-6],[170,H-21,18,4],[143,H-12,15,-4],[16,H-5,16,-6]]) {
    reed(x*W/176,y,height,bend,'#587e46','#7c9e45','#bbcf6d');
  }
  for (const [x,y,width] of [[42,24,29],[73,30,37],[95,35,30],[53,49,46],[85,55,36]]) {
    stroke(x*W/176,y,width*W/176,[[.27,1,'#dbf1d1'],[.28,0,'#e4f6dc'],[.16,-1,'#aadad1']]);
  }
  // Short concentric ripples anchor the open water between the banks.
  for (const [x,y,w] of [[79,32,23],[84,30,14],[88,28,7]]) {
    rect('#daeacdae',x+3,y,w-6,1);
    rect('#e9f5d8b0',x,y-1,3,1);
    rect('#e9f5d8b0',x+w-3,y-1,3,1);
  }
  for (let i=0;i<36;i++) {
    fine(i%3 ? '#c2f0e394' : '#f0eddac0',35+random(103)+.5,23+random(35)+.5,2+random(6));
  }
}

function drawPondScenery(panel) {
  drawPondArtwork(panel.querySelector('.pond-under-art'),true);
}

// Device-local wall time, including IST. No location permissions needed.
function pondNightLevel(date) {
  const minutes=date.getHours()*60+date.getMinutes();
  return Math.min(1,Math.max(0,(minutes-18*60)/90,(7*60-minutes)/90));
}

// Use the visible water, leaving room for navigation and the first planner card.
// Treat 18:00 through 07:00 as one continuous arc across local midnight.
function pondLightPosition(width,height,now,layout,timerSpace=width*.3,day=false) {
  const hour=now.getHours()+now.getMinutes()/60;
  const progress=Math.min(1,Math.max(0,day?(hour-6.25)/12.5:((hour<12?hour+24:hour)-18)/13));
  const elevation=Math.sin(Math.PI*progress);
  const compact=layout==='bowl';
  const planner=layout==='planner';
  const top=compact?0:54;
  const space=Math.max(1,height-top);
  const radius=Math.min(width*.048,space*.065,compact?13:planner?(width<600?13:18):30);
  const clearance=Math.min(space/2,radius+(compact?4:planner?6:14));
  const travel=Math.min(space/2,planner?3:space*.10);
  const y=top+clearance+travel*(1-elevation);
  const x=layout==='timer'
    ? radius+10+Math.max(0,timerSpace-2*radius-24)*(.24+.7*progress)
    : width*(planner ? .19+.61*progress : .12+.16*progress);
  return {x:Math.round(x),y:Math.round(y),r:Math.max(1,Math.round(radius))};
}

function drawPondMoon(ctx,x,y,r) {
  // Project the illuminated hemisphere onto the pixel grid. The irregular
  // darker plains stay in the same places as the moon moves across the sky.
  const plains=[
    [-.43,-.27,.34,.32],[-.66,.04,.17,.26],[-.17,-.47,.20,.17],
    [.19,-.32,.19,.18],[.39,-.09,.21,.16],[.67,-.32,.12,.11],
    [.55,.15,.15,.15],[-.29,.21,.23,.12],[-.12,.09,.11,.09]
  ];
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    const u=i/(r+.25),v=j/(r+.25),d=u*u+v*v;
    if(d>1)continue;
    const z=Math.sqrt(1-d);
    const light=Math.max(0,.92*z-.34*u-.18*v);
    const grain=Math.sin(i*17.1+j*33.7)*Math.cos(j*16.2-i*3.2);
    const maria=plains.some(([a,b,rx,ry])=>((u-a)/rx)**2+((v-b)/ry)**2<1+.35*grain);
    const crater=Math.hypot(u+.14,v-.57);
    const shade=Math.round(158+96*Math.sqrt(light)+grain*7-(maria?34:0)
      +(crater<.055?19:crater<.11?-16:0));
    ctx.fillStyle=`rgb(${shade},${shade+4},${shade+(maria?10:-6)})`;
    ctx.fillRect(x+i,y+j,1,1);
  }
}

const pondRippleFrames=new WeakMap();

// The water surface is between the viewer and the moon. Sample the lunar
// texture through the same moving waves that scatter its light.
const pondWaveNoise=(()=>{
  let seed=371;
  return Float32Array.from({length:256*256},()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/2147483648-1;
  });
})();
function pondWave(x,y) {
  const i=Math.floor(x),j=Math.floor(y);
  const a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8;
  let u=x-i,v=y-j;
  u=u*u*(3-2*u);
  v=v*v*(3-2*v);
  const n=pondWaveNoise;
  return (n[c+a]*(1-u)+n[c+b]*u)*(1-v)+(n[d+a]*(1-u)+n[d+b]*u)*v;
}

function drawSurfaceRipples(frame,moon,x,y,r,time) {
  const pixels=frame.data;
  const w=frame.width,h=frame.height;
  const t=time*.42;
  for(let row=0;row<h;row++){
    const v=(row-y)/r;
    for(let col=0;col<w;col++){
      const u=(col-x)/r;
      const i=(row*w+col)*4;
      // Curved wave fronts seen from below, crossed by a finer drifting swell.
      const z=v+.052*u*u;
      const swell=pondWave(u*.84+t*.46,z*1.65-t);
      const drift=pondWave(u*1.7-t*.71,z*4.8+swell*1.35+t*.64);
      const chop=pondWave(u*4.6+t,z*10+drift*1.6-t*.8);
      const small=pondWave(u*11-t,z*18+chop+t);
      const slope=.60*swell+.46*drift+.27*chop+.13*small;
      const strength=.08+Math.min(.18,Math.max(0,v)*.085);
      const sx=Math.round(r*(1+u+strength*(drift+.28*chop)));
      const sy=Math.round(r*(1+v+strength*slope*1.7));
      const source=moon?(sy*moon.width+sx)*4:0;
      const glint=Math.max(0,1-Math.abs(slope-.24)*5);
      const trough=Math.max(0,Math.min(1,(-slope-.06)*2.7));
      if(moon && sx>=0 && sy>=0 && sx<moon.width && sy<moon.height && moon.data[source+3]){
        const transmission=1-.34*trough+.16*glint;
        pixels[i]=moon.data[source]*transmission;
        pixels[i+1]=moon.data[source+1]*transmission+8*trough;
        pixels[i+2]=moon.data[source+2]*transmission+28*trough;
        pixels[i+3]=255;
      }else{
        const distance=u*u+v*v;
        const light=1/(1+distance*.23);
        const fade=Math.max(0,1-distance/100)*Math.max(0,1-v*v/49);
        const highlight=glint*glint*(.55+.45*small)+Math.max(0,slope)*.38;
        if(!moon){
          // Sunlight breaks into bright fragments as wave slopes tilt toward us.
          const dx=u+.16*drift,dy=v+.38*slope;
          const core=1/(1+12*(dx*dx+dy*dy));
          const flare=core*(1.7+glint*2-trough*.95);
          const shine=highlight*(.26+light)+flare;
          const lit=shine>trough*.52;
          pixels[i]=lit?156+light*65+flare*120:0;
          pixels[i+1]=lit?247+flare*18:63;
          pixels[i+2]=lit?255:88;
          pixels[i+3]=fade*(lit?shine*240:trough*(45+100*light));
          continue;
        }
        const bright=highlight>trough;
        pixels[i]=bright?137+light*105:2;
        pixels[i+1]=bright?201+light*54:20;
        pixels[i+2]=bright?255:45;
        pixels[i+3]=fade*(bright?highlight*(39+235*light):trough*(66+77*light));
      }
    }
  }
}

function updatePondLight(water,now=new Date()) {
  const level=pondNightLevel(now);
  let sky=water.querySelector('.pond-moonlight');
  if (water.closest('#pond-background')) document.body.classList.toggle('moonlit-pond',level>=.45);
  // Let each light fade out before the other begins its own arc.
  const day=level<.5;
  const intensity=Math.abs(1-2*level);
  if (!sky) {
    sky=water.ownerDocument.createElement('canvas');
    sky.className='pond-moonlight';
    water.querySelector('.pond-under-art').after(sky);
    const ripples=water.ownerDocument.createElement('canvas');
    ripples.className='pond-ripples';
    sky.after(ripples);
  }
  sky.style.opacity=1;
  const ripples=water.querySelector('.pond-ripples');
  ripples.style.opacity=intensity;
  water.classList.toggle('moonlit',level>=.45);
  if (!water.clientWidth || !water.clientHeight) return;
  const main=water.closest('#pond-background');
  const layout=!main?'bowl':document.body.matches('.plan-mode,.stats-view')?'planner':'timer';
  const scale=water.clientWidth<600?1:1.5;
  const w=Math.round(water.clientWidth/scale),h=Math.round(water.clientHeight/scale);
  const timerSpace=layout==='timer'?document.getElementById('streak-chip')?.getBoundingClientRect().left:undefined;
  const light=pondLightPosition(water.clientWidth,water.clientHeight,now,layout,timerSpace,day);
  const x=Math.round(light.x/scale),y=Math.round(light.y/scale),r=Math.max(1,Math.round(light.r/scale));
  const frame=[w,h,x,y,r,level].join('/');
  if (sky.dataset.painted===frame) return;
  sky.width=w; sky.height=h;
  const ctx=sky.getContext('2d');
  if (!ctx) return;
  sky.dataset.painted=frame;
  ctx.globalAlpha=level;
  const wash=ctx.createLinearGradient(0,0,0,h);
  wash.addColorStop(0,'#080f35f2');
  wash.addColorStop(.38,'#10204cdb');
  wash.addColorStop(1,'#020e2bce');
  ctx.fillStyle=wash;
  ctx.fillRect(0,0,w,h);
  ctx.globalAlpha=intensity;
  if(day){
    const depth=ctx.createLinearGradient(0,0,0,h);
    depth.addColorStop(0,'#00426978');
    depth.addColorStop(.48,'#00899b44');
    depth.addColorStop(1,'#00395745');
    ctx.fillStyle=depth;
    ctx.fillRect(0,0,w,h);
  }
  const halo=ctx.createRadialGradient(x,y,day?0:r*.85,x,y,day?r*9:r*6);
  const stops=day?[[0,'#ffffef'],[.06,'#fffed8e6'],[.15,'#d3fff8a6'],[.42,'#52fffa59'],[1,'#34eded00']]
    :[[0,'#e3f5ffb0'],[.09,'#b5dbff60'],[.38,'#73baff29'],[1,'#4589fa00']];
  for(const [offset,color] of stops)halo.addColorStop(offset,color);
  ctx.fillStyle=halo;
  ctx.fillRect(0,0,w,h);
  // Soft fans of light spread down into the pond below the rippling surface.
  ctx.save();
  ctx.translate(x,y);
  if(day){
    // Short starburst glints, with longer shafts below the surface.
    for(let i=0;i<16;i++){
      ctx.save();
      ctx.rotate(i*Math.PI/8+.13*Math.sin(i*7));
      const reach=r*(i%2?2.4:5.3)*(1+.21*Math.sin(i*4));
      const ray=ctx.createLinearGradient(0,0,0,reach);
      ray.addColorStop(0,'#ffffeae0');
      ray.addColorStop(1,'#ffffed00');
      ctx.fillStyle=ray;
      ctx.beginPath();
      ctx.moveTo(-r*.095,0);
      ctx.lineTo(0,reach);
      ctx.lineTo(r*.095,0);
      ctx.fill();
      ctx.restore();
    }
  }
  for(const [angle,width,alpha] of [[-.59,.12,.07],[-.39,.065,.13],[-.25,.18,.09],
      [-.08,.06,.10],[.11,.13,.12],[.32,.09,.10],[.55,.2,.065]]){
    ctx.save();
    ctx.rotate(angle);
    const length=Math.min(h,r*(day?24:19));
    const beam=ctx.createLinearGradient(0,0,0,length);
    beam.addColorStop(0,day?'rgba(244,255,220,'+alpha*3+')':'rgba(171,227,255,'+alpha+')');
    beam.addColorStop(1,day?'#75fff000':'rgba(83,177,255,0)');
    ctx.fillStyle=beam;
    for(let k=1;k<=5;k++){
      ctx.globalAlpha=intensity*.2;
      ctx.beginPath();
      ctx.moveTo(-r*.3,0);
      ctx.lineTo(-length*width*k/5,length);
      ctx.lineTo(length*width*k/5,length);
      ctx.lineTo(r*.3,0);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();

  // Only animate the surface patch. The moon needs a cached crater texture.
  let moonPixels=null;
  if(!day){
    const disc=water.ownerDocument.createElement('canvas');
    disc.width=disc.height=2*r+1;
    const lunar=disc.getContext('2d');
    drawPondMoon(lunar,r,r,r);
    moonPixels=lunar.getImageData(0,0,disc.width,disc.height);
  }
  const left=Math.max(0,x-10*r),top=Math.max(0,y-7*r);
  ripples.width=Math.min(w,x+10*r)-left;
  ripples.height=Math.min(h,y+7*r)-top;
  ripples.style.left=100*left/w+'%';
  ripples.style.top=100*top/h+'%';
  ripples.style.width=100*ripples.width/w+'%';
  ripples.style.height=100*ripples.height/h+'%';
  const rippleContext=ripples.getContext('2d');
  const image=rippleContext.createImageData(ripples.width,ripples.height);
  const paint=seconds=>{
    if(ripples.style.opacity==='0')return;
    drawSurfaceRipples(image,moonPixels,x-left,y-top,r,seconds);
    rippleContext.putImageData(image,0,0);
  };
  pondRippleFrames.set(water,paint);
  const win=water.ownerDocument.defaultView;
  paint(win.matchMedia('(prefers-reduced-motion: reduce)').matches?0:win.performance.now()/1000);
}

function pondHabitat(species) {
  if (['Cherry shrimp','Nudibranch','Longnose gar'].includes(species.name)) return 'surface';
  if (species.name === 'Octopus') return 'diver';
  if (species.fixed) return 'shell';
  if (species.name === 'Manta ray') return 'diver';
  return species.bed === undefined ? 'open' : 'bed';
}

function givePondFishLife(fish, species, index, schoolmate = 0) {
  const habitat = pondHabitat(species);
  const stagger = (index * 0.618034) % 1;
  const [depth,spread,sway,period] = {
    surface:[15,10,2,25], diver:[48,0,28,35],
    shell:[87,6,.4,35], bed:[83,8,1,53], open:[26,43,4,22]
  }[habitat];
  const duration = period + index % 7;
  const phase = ((index * .414214 + .14) % 1 + schoolmate * .048) % 1;
  const body = fish.ownerDocument.createElement('span');
  body.className = 'pond-fish-body';
  body.append(...fish.children);
  fish.append(body);
  fish.classList.add('pond-life-fish');
  fish.dataset.habitat = habitat;
  fish.dataset.direction = index % 2 && habitat !== 'shell' ? 'left' : 'right';
  fish.style.setProperty('--home-x', `${12 + ((stagger + schoolmate * .048) % 1) * 76}%`);
  fish.style.setProperty('--home-y', `${depth + stagger * spread + schoolmate * 1.4}%`);
  fish.style.setProperty('--sway', `${sway}cqh`);
  fish.style.setProperty('--swim-time', `${duration}s`);
  fish.style.setProperty('--swim-delay', `${-phase * duration}s`);
}

function watchPondLife(water) {
  const win = water.ownerDocument.defaultView;
  const school = water.querySelector('.pond-school');
  const reducedMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=water.querySelector('.pond-under-art');
  let currentTimer;
  function paintWater(seconds) {
    pondCurrentFrames.get(canvas)?.(seconds);
    pondRippleFrames.get(water)?.(seconds??0);
  }
  function syncCurrent() {
    win.clearInterval(currentTimer);
    if (reducedMotion.matches) {
      paintWater(null);
    } else if (!water.ownerDocument.hidden) {
      // Twelve frames per second matches the stepped pixel animation.
      currentTimer=win.setInterval(()=>paintWater(win.performance.now()/1000),1000/12);
    }
  }
  reducedMotion.addEventListener('change',syncCurrent);
  water.ownerDocument.addEventListener('visibilitychange',syncCurrent);
  syncCurrent();
  let nextBubble = 0;
  let lastGreeting = 0;
  const timer = win.setInterval(() => {
    if (reducedMotion.matches || water.ownerDocument.hidden || water.closest('[data-condition="abandoned"]')) return;
    const fish = [...school.children].filter(node=>node.classList.contains('pond-life-fish') && node.dataset.habitat!=='shell');
    if (!fish.length) return;
    const bounds = water.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const mouths = fish.map(node => {
      const box = node.getBoundingClientRect();
      const facing = node.dataset.direction === 'left' ? -1 : 1;
      return {node,facing,x:box.left-bounds.left+box.width*(.5+.31*facing),y:box.top-bounds.top+box.height*.46};
    }).filter(({x,y})=>x>0 && x<bounds.width && y>0 && y<bounds.height);
    if (!mouths.length) return;
    const mouth = mouths[nextBubble++ % mouths.length];
    const bubble = water.ownerDocument.createElement('span');
    bubble.className = 'pond-bubble';
    bubble.style.left = `${mouth.x}px`;
    bubble.style.top = `${mouth.y}px`;
    water.append(bubble);
    win.setTimeout(()=>bubble.remove(),2200);

    const moment = Date.now();
    if (moment-lastGreeting < 4200 || water.closest('[data-condition="neglected"]')) return;
    for (const first of mouths) {
      const friend = mouths.find(other=>other.facing < 0 && other.x >= first.x-8 && other.x-first.x < 28 && Math.abs(other.y-first.y)<24);
      if (first.facing < 0 || !friend) continue;
      lastGreeting = moment;
      for (const {node} of [first,friend]) {
        node.classList.add('pond-greeting');
        win.setTimeout(()=>node.classList.remove('pond-greeting'),1000);
      }
      break;
    }
  },850);
  return () => {
    win.clearInterval(timer);
    win.clearInterval(currentTimer);
    reducedMotion.removeEventListener('change',syncCurrent);
    water.ownerDocument.removeEventListener('visibilitychange',syncCurrent);
  };
}

function mountPondShowcase(water) {
  water.classList.add('pond-habitat','pond-showcase');
  water.setAttribute('aria-hidden','true');
  const doc = water.ownerDocument;
  const scenery = doc.createElement('canvas');
  scenery.className = 'pond-under-art';
  scenery.width = 704;
  scenery.height = 340;
  drawPondArtwork(scenery,'ocean');
  const school = doc.createElement('div');
  school.className = 'pond-school';
  const color = createFishColorCycle();
  const schoolSizes = {'Neon tetra':3,'Zebra danio':3,'Cherry shrimp':3,'Bluegill':2};
  fishSpriteShapes.forEach((species,index) => {
    for (let member = 0; member < (schoolSizes[species.name] ?? 1); member++) {
      const fish = doc.createElement('span');
      fish.className = 'pond-fish';
      fish.dataset.species = species.name;
      appendPixelFish(fish,index,color(),false,species.name);
      givePondFishLife(fish,species,index,member);
      school.append(fish);
    }
  });
  water.replaceChildren(scenery,school);
  updatePondLight(water);
  const win=doc.defaultView;
  const lighting=()=>updatePondLight(water);
  const lightTimer=win.setInterval(lighting,60000);
  win.addEventListener('resize',lighting);
  win.addEventListener('pagehide',()=>{
    win.clearInterval(lightTimer);
    win.removeEventListener('resize',lighting);
  },{once:true});
  const stopWatching = watchPondLife(water);
  water.ownerDocument.defaultView.addEventListener('pagehide',stopWatching,{once:true});
}

function playPondFeeding(panel) {
  const water = panel.querySelector('.pond-water');
  const snack = panel.ownerDocument.createElement('span');
  snack.className = 'pond-food';
  water.append(snack);
  setTimeout(() => snack.remove(),1900);

  const bounds = water.getBoundingClientRect();
  if (!bounds.width || panel.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const target = {x:bounds.left+bounds.width*.52,y:bounds.top+bounds.height*.47};
  const school = [...water.querySelectorAll('.pond-school .pond-fish:not(.pond-bottom):not([data-habitat="surface"])')].map(fish => {
    const box = fish.getBoundingClientRect();
    return {
      fish, box,
      distance:Math.hypot(target.x-box.left-box.width/2,target.y-box.top-box.height/2)
    };
  }).filter(({box})=>box.right > bounds.left && box.left < bounds.right)
    .sort((a,b)=>a.distance-b.distance).slice(0,3);

  school.forEach(({fish,box},index) => {
    if (!fish.animate || fish.classList.contains('pond-feeding')) return;
    const x = target.x-box.left-box.width/2 + (index-1)*18;
    const y = target.y-box.top-box.height/2 + index*5;
    fish.classList.add('pond-feeding');
    fish.style.setProperty('--feed-face',x<0?'-1':'1');
    const approach = fish.animate([
      {translate:'0 0',offset:0},
      {translate:`${x}px ${y}px`,offset:.62},
      {translate:`${x}px ${y-3}px`,offset:.76},
      {translate:'0 0',offset:1}
    ],{duration:1850,easing:'ease-in-out'});
    const release = () => {
      fish.classList.remove('pond-feeding');
      fish.style.removeProperty('--feed-face');
    };
    approach.addEventListener('finish',release,{once:true});
    approach.addEventListener('cancel',release,{once:true});
  });
}
