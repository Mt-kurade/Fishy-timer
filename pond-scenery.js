function drawPondScenery(panel) {
  const canvas = panel.querySelector('.pond-under-art');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 176, H = 68;
  const scaleX = canvas.width / W, scaleY = canvas.height / H;
  let seed = 489;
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
    for (let step=0; step<height; step++) {
      const shift = Math.round(2*bend*(step/height)**2)/2;
      const stemX = x+shift;
      rect(stalk,stemX,y-step,1,1.5);
      if (step%5!==2) continue;
      const width = Math.max(1.5,5.5*(1-step/height))+random(3);
      for (const side of [-1,1]) {
        const leafY = y-step+(side===-1 ? -.5 : -2);
        const tipX = stemX+side*width;
        rect(leaf,Math.min(tipX,stemX),leafY,width,.5);
        rect(leaf,Math.min(tipX+side*.5,stemX+side*1.5),leafY-.5,width*.7,.5);
        rect(light,Math.min(tipX,stemX),leafY-1,width*.5,.5);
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

  wash([118,224,217],[42,107,130]);
  for (let y=0; y<H; y+=1.5) {
    for(let x=0; x<W; x+=3) fine('#74e4dc2c',x+y%3,y);
  }
  for (let y=0; y<H-12; y+=.5) {
    rect('#baf8df2e', W*.24+y*.42,y,Math.max(3,20-y*.24),.5);
    rect('#e7ffe326', W*.24+y*.42+3,y,Math.max(2,6-y*.07),.5);
    rect('#baf8df23', W*.53+y*.32,y,Math.max(2,13-y*.16),.5);
  }
  for (let i=0; i<31; i++) {
    const x=random(W), y=2+random(H-16);
    fine(i%3 ? '#d2fcf2b0' : '#357c94a0',x,y+.5,1+i%2);
  }
  for (let x=4; x<W; x+=12+random(9)) {
    reed(x,H-5,19+random(34),random(13)-6,'#438f91','#4e9c95','#65b5a6');
  }
  rect('#3b7682',0,H-11,W,11);
  stone(22,H-25,34,22,['#5d989e','#467e89','#366c7c']);
  stone(103,H-23,46,23,['#55969d','#427d89','#326674']);
  for (let i=0; i<18; i++) {
    stone(random(W)-12,H-18+random(17),10+random(25),4+random(10),['#66929a','#527f8d','#376e7c']);
  }
  for (const [x,y,w] of [[34,H-10,20],[85,H-11,24],[124,H-10,23],[62,H-8,17],[150,H-8,17]]) {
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
  const school = [...water.querySelectorAll('.pond-school .pond-fish:not(.pond-bottom)')].map(fish => {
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
