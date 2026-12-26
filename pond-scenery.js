function drawPondArtwork(canvas, underwater) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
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

  if (underwater) {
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
    return;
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

function pondHabitat(species) {
  if (['Cherry shrimp','Nudibranch','Longnose gar'].includes(species.name)) return 'surface';
  if (species.name === 'Octopus') return 'diver';
  if (['Clam','Barnacles'].includes(species.name)) return 'shell';
  return species.bed === undefined ? 'open' : 'bed';
}

function givePondFishLife(fish, species, index) {
  const habitat = pondHabitat(species);
  const stagger = (index * 0.618034) % 1;
  const lane = (Math.floor(index / 2) * 0.382) % 1;
  const phase = (index * 0.414214) % 1;
  const [depth,depthSpread,glide,sway,period] = {
    surface:[13,7,19,3,27], diver:[50,0,18,35,33],
    shell:[87,3,.9,.4,38], bed:[83,6,5,1.5,32], open:[33,32,24,6,22]
  }[habitat];
  const body = fish.ownerDocument.createElement('span');
  body.className = 'pond-fish-body';
  body.append(...fish.children);
  fish.append(body);
  fish.classList.add('pond-life-fish');
  fish.dataset.habitat = habitat;
  fish.style.setProperty('--home-x', `${glide + 8 + stagger * (84 - 2 * glide)}%`);
  fish.style.setProperty('--home-y', `${depth + lane * depthSpread + (index % 2) * Math.min(2,depthSpread)}%`);
  fish.style.setProperty('--glide', `${glide}cqw`);
  fish.style.setProperty('--sway', `${sway}cqh`);
  fish.style.setProperty('--swim-time', `${period + index % 7}s`);
  fish.style.setProperty('--swim-delay', `${-phase * (period + index % 7)}s`);
}

function watchPondLife(water) {
  const win = water.ownerDocument.defaultView;
  const school = water.querySelector('.pond-school');
  const reducedMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
  let nextBubble = 0;
  let lastGreeting = 0;
  const timer = win.setInterval(() => {
    if (reducedMotion.matches || water.ownerDocument.hidden || water.closest('[data-condition="abandoned"]')) return;
    const fish = [...school.children].filter(node=>node.classList.contains('pond-life-fish'));
    if (!fish.length) return;
    const bounds = water.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const mouths = fish.map(node => {
      const box = node.getBoundingClientRect();
      const facing = parseFloat(win.getComputedStyle(node.firstElementChild).scale) < 0 ? -1 : 1;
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
  return () => win.clearInterval(timer);
}

function mountPondShowcase(water) {
  water.classList.add('pond-habitat','pond-showcase');
  water.setAttribute('aria-hidden','true');
  const school = water.ownerDocument.createElement('div');
  school.className = 'pond-school';
  const color = createFishColorCycle();
  fishSpriteShapes.forEach((species,index) => {
    const fish = water.ownerDocument.createElement('span');
    fish.className = 'pond-fish';
    fish.dataset.species = species.name;
    appendPixelFish(fish,index,color(),false,species.name);
    givePondFishLife(fish,species,index);
    school.append(fish);
  });
  water.replaceChildren(school);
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
