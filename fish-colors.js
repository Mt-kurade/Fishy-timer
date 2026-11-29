// Cycle through the full palette before repeating a shade within each school.
const pastelFishColors = [
  '#d65c89', // pink
  '#378fca', // sky blue
  '#b48319', // butter yellow
  '#8265c6', // lavender
  '#359873', // mint
  '#d7754e'  // peach
];

function createFishColorCycle() {
  let next = 0;
  return () => {
    const color = pastelFishColors[next];
    next = (next + 1) % pastelFishColors.length;
    return color;
  };
}

// Right-facing silhouettes drawn on a small pixel grid. Each species shares
// the same shades but has its own fins, markings, and face placement.
const fishSpriteShapes = [
  {
    name:'Koi',
    base:'#d9b5a6',
    mark:'#eea15f',
    face:[18,7],
    rows:[
      '...........ddddd.........',
      '.........dddssssdd.......',
      '........ddssmmsssdd......',
      'dd....ddmmmmmmmmmmddd....',
      'dsdd.ddmmmallmmmaammddd..',
      'dsssddmmaaaallmaaammmmdd.',
      '.dssmmmaaaalllmaamllllmd.',
      '..dsmmmamlhhlllllllhlhld.',
      '..dsmmmmmlhhlllhlhlhhhld.',
      '.dssmmmmmmmlllhhhhhhhhld.',
      'dsssddssssmmmmllhhhhhld..',
      'dsdd..ddssssmmmmllllld...',
      'dd......ddssssddddddd....',
      '.........ddmmdd..........',
      '...........ddd...........'
    ]
  },
  {
    name:'Rainbow trout',
    base:'#6ea6b6',
    mark:'#f397a6',
    face:[19,6],
    rows:[
      '..............dd.........',
      '............ddldd........',
      '...dd.....ddlllsd........',
      '..dlsdd..ddmllsdd........',
      '..dllssddmmmmmmmmddd.....',
      '...dsmmmmmsmmllmmmmddd...',
      '....dmsmmssmllmslmlllmd..',
      '...ddmmsmmamaamaaalhlhld.',
      '..dssmmmmmlllhhhhlhhhhld.',
      '.dsssddssmllhhhhhhhhhhld.',
      'ddddd..dssmmmllhhhllldd..',
      '........ddddssmmllldd....',
      '...........dlsddddd......',
      '............ddd..........'
    ]
  },
  {
    name:'Bluegill',
    base:'#91a877',
    mark:'#557c80',
    face:[19,7],
    rows:[
      '..............dddd.......',
      '.............dssssdd.....',
      '..........dddmsmmssdd....',
      'dd.......ddmmlllmmmsdd...',
      'dsd.....ddmmmmlllmmmmdd..',
      'dssd...ddmmshmmsmllmmmd..',
      '.dssddddmmsmmmsmmllmmlld.',
      '..dssmmmmmmmmmmmmmllhlld.',
      '..dssmmmmssmmsmamlhhlld.',
      '.dssddddmsmmsmmllhhhhhld.',
      'dssd...ddmmsmmllhhhhhhld.',
      'dsd.....ddssssmlllhhldd..',
      'dd.......ddssssmmllldd...',
      '...........ddddddddd.....',
      '.............dssdd.......',
      '..............ddd........'
    ]
  },
  {
    name:'Fantail goldfish',
    base:'#e89664',
    mark:'#f4bd68',
    face:[19,7],
    rows:[
      '..dd.........ddd',
      '.dlsd......ddlsdd',
      'dlllsd...ddaaassdd',
      'dlllssd.ddaaaaammddd',
      '.dllssddaaalmmmmmmmdd',
      '..dlssdaaallllmmmmllld',
      '...dssmaaalhllmmmllllld',
      '...dssmaallhllmmllhhlld',
      '..dlssdaalllllmlhhhhld',
      '.dlllssdaalllmlhhhhlld',
      'dllllsdddaaallllhllld',
      'dlllsd...ddaaamldddd',
      '.dlsd......ddmsdd',
      '..dd.........ddd'
    ]
  },
  {
    name:'Bronze corydoras',
    base:'#b49a7d',
    mark:'#a38a5b',
    face:[19,7],
    rows:[
      '..........dd',
      '.........dssd',
      '.........dsssd',
      'dd......dssssddd',
      'dld....ddassaaaadddddd',
      'dlld.ddssaaaaaammlllldd',
      '.dsddssaassaaammlllllldd',
      '..dsaassaaaaammlllhhlhld',
      '...dssaaaassmmllhhhhhhld',
      '..dssddssssmmllhhhhhhldd',
      '.dsdd.ddssmmllllhlldddd',
      'ddd.....dddssssdddd.d',
      '..........dssd....d..d',
      '...........dd......d..d'
    ]
  },
  {
    name:'Kuhli loach',
    base:'#aa776d',
    mark:'#e6b373',
    face:[19,3],
    rows:[
      '.................dddd',
      '..............dddllllld',
      '.............dalllllllld',
      '............daallllhhhlld',
      '............dalshhhhhhlld',
      '...........dassllhhhhlldd',
      '...........dassmlhhllddd',
      'dd........daasddddd',
      'dld......daassd',
      'dlld....daasdd',
      '.dlldddaassdd',
      '..dsaaasssdd',
      '...ddddddd'
    ]
  },
  {
    name:'Discus',
    base:'#69aab7',
    mark:'#67cfca',
    face:[19,7],
    rows:[
      '...........ddddddd',
      '.........ddsssssssdd',
      '........dssssmmmmssdd',
      '.......dsmashamashasdd',
      'dd....dsmalahlalalamlld',
      'dldd.dsmhlahlalhlalhlldd',
      'dlsddsmalalhlalalhlhllld',
      '.dlsdsmhlahlalhlalhlllhd',
      '..dsdsmalalaalalhhlhhlld',
      '.dlsdsmhlalhlahlhlhhlld',
      'dlsddsmalalhlalhlhhldd',
      'dldd.dsmhlahlalhhlddd',
      'dd....dsmalalalllddd',
      '.......dssmmsssddd',
      '.........ddddddd'
    ]
  },
  {
    name:'Freshwater angelfish',
    base:'#c8bad9',
    mark:'#766595',
    face:[18,7],
    rows:[
      '..........dd',
      '..........dsdd',
      '...........dlsdd',
      '...........dllssdd',
      'dd.........dlalssddd',
      'dldd.....ddlalalmmldd',
      'dllldddddllalalmmllhldd',
      '.dllsdmllllalalmmlhhlld',
      '..dsddmllhalalllhhhhldd',
      '.dllsdmllllalallhhlldd',
      'dllldddddllalallllldd',
      'dldd.....ddlalssddd.d',
      'dd.........dllsd....d',
      '............dlsd.....d',
      '.............dd......d',
      '..............d.......d'
    ]
  },
  {
    name:'Zebra danio',
    base:'#9bafd4',
    mark:'#436f9b',
    face:[19,7],
    rows:[
      '...........ddd',
      '..........dsssddd',
      'dd.......dssmmmmsdd',
      'dld....ddllllmmmmmddd',
      'dlsddddaaaaaaaaaaaaaldd',
      '.dllsddllllllllllllhllld',
      '..dsdddaaaaaaaaaaaaahlld',
      '..dsdddlllhhhhhhhhhhhhld',
      '.dllsddaaaaaaaaaaaaahlld',
      'dlsddddlllllhhhhhhhhldd',
      'dld....ddssssmmlllddd',
      'dd.......ddddddddd',
      '...........ddsd',
      '............dd'
    ]
  },
  {
    name:'Cherry shrimp',
    base:'#e38287',
    mark:'#b84861',
    bed:0,
    face:[17,5],
    rows:[
      '...................d...d',
      '..................d..dd',
      '.................d.dd',
      '............ddddddd',
      'dd.........dslllmmdd',
      'dld......ddallllhmldd',
      '.dld...ddaaallllhhlld',
      '..dsdddamaalllhhhhhld',
      '...dssmallllhlllhlldd',
      '....dddllllllllddddd',
      '......ddsdddsddsdd',
      '........d.d.d.d..d',
      '.........d.d...d..d'
    ]
  },
  {
    name:'Hillstream loach',
    base:'#b6a17b',
    mark:'#675a76',
    bed:1,
    face:[19,6],
    rows:[
      '......ddd...ddd',
      '.....dald...dladd',
      'dd..dalladddalald',
      'dld.dlalalalalaladdddd',
      'daldsaaaaaalaaalaallldd',
      '.dsdalaalalalaalalhhldd',
      '..dsmalallalaalalhhhhld',
      '..dsdalalaalaaallhhhhld',
      '.dsddalalllaaalllhhlldd',
      'dald.ddlalaalllllllddd',
      'dld...ddaladddallldd',
      'dd.....dddd...dddd'
    ]
  },
  {
    name:'Bristlenose pleco',
    base:'#8a7b77',
    mark:'#d9c594',
    bed:2,
    face:[18,7],
    rows:[
      '..........dddddd',
      '..........dsmmldd',
      'dd.......dsamaldsd',
      'dld.....ddsammdssdd.dd',
      'dlld...ddsmaasssmmmddd',
      '.dsddddsmamsmmmallmlldd',
      '..dsmmmamsmamsmlmhllhld',
      '..dsmmmsmamsmamlhhhhhld',
      '.dsddssmsmammmllhhhhlld',
      'dlld..dsmsmmsmallhhlddd',
      'dld....ddssssmlllldd',
      'dd.......dddsslddd',
      '...........dlsdd',
      '............dd'
    ]
  },
  {name:'Octopus', atlas:[58,90,358,325]},
  {name:'Lobster', atlas:[461,115,423,293], bed:5},
  {name:'Hermit crab', atlas:[937,114,359,298], bed:6},
  {name:'Clam', atlas:[1368,126,337,283], bed:7},
  {name:'Barnacles', atlas:[58,527,351,288], bed:8},
  {name:'Nudibranch', atlas:[457,536,395,261], bed:9},
  {name:'Cuttlefish', atlas:[901,561,418,239]},
  {name:'Betta', image:'betta.png', atlas:[228,156,1041,761]},
  {name:'Neon tetra', image:'neon-tetra.png', atlas:[252,276,985,477]},
  {name:'Pea puffer', image:'pea-puffer.png', atlas:[280,184,825,665]},
  {name:'Seahorse', image:'seahorse.png', atlas:[476,112,565,837]},
  {name:'Longnose gar', image:'longnose-gar.png', atlas:[84,340,1357,389]}
];

// Reveal a rocky-bed resident in the starter school and two as the pond grows.
const pondSpriteOrder = [0,9,1,10,2,11,3,4,5,6,7,8];
const swimmingFishIndexes = fishSpriteShapes.flatMap((species,index) => species.rows && species.bed === undefined ? [index] : []);
const importedFishImages = new Map();

function drawImportedFish(canvas, {atlas:[x,y,width,height],image='sea-creatures.png'}) {
  let source = importedFishImages.get(image);
  if (!source) {
    source = document.createElement('img');
    source.src = new URL(image,document.baseURI).href;
    importedFishImages.set(image,source);
  }
  function draw() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const scale = Math.min(54/width,36/height);
    const w = Math.round(width*scale);
    const h = Math.round(height*scale);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source,x,y,width,height,Math.round((canvas.width-w)/2),36-h,w,h);
  }
  if (source.complete && source.naturalWidth) draw();
  else source.addEventListener('load',draw,{once:true});
}

function drawPixelFish(canvas, index, color, mood) {
  const {rows, face, mark, base:speciesColor} = fishSpriteShapes[index % fishSpriteShapes.length];
  const context = canvas.getContext('2d');
  if (!context) return;
  if (index < fishSpriteShapes.length) color = speciesColor;
  const base = color.slice(1).match(/../g).map(value => parseInt(value, 16));
  const blend = (target, weight) => {
    const channels = base.map((value, i) => Math.round(value + (target[i] - value) * weight));
    return `rgb(${channels.join(',')})`;
  };
  const palette = {
    d:blend([39,31,56],.67), s:blend([47,36,62],.30), m:color,
    l:blend([255,246,220],.47), h:blend([255,249,225],.82), a:mark
  };
  const occupied = (x,y) => Boolean(palette[rows[y]?.[x]]);
  const pixel = (x,y,fill) => {
    context.fillStyle = fill;
    context.fillRect(x+2,y+2,1,1);
  };
  // Two discrete outlines keep the sticker-like silhouette crisp on water.
  for (let y=-2; y<=rows.length+1; y++) {
    for (let x=-2; x<=26; x++) {
      if (occupied(x,y)) continue;
      const ink = occupied(x-1,y) || occupied(x+1,y) || occupied(x,y-1) || occupied(x,y+1);
      const rim = occupied(x-2,y) || occupied(x+2,y) || occupied(x,y-2) || occupied(x,y+2) ||
        occupied(x-1,y-1) || occupied(x+1,y-1) || occupied(x-1,y+1) || occupied(x+1,y+1);
      if (ink || rim) pixel(x,y,ink ? palette.d : '#fff9e9');
    }
  }
  rows.forEach((row,y) => [...row].forEach((shade,x) => {
    if (palette[shade]) pixel(x,y,palette[shade]);
  }));
  const [x,y] = face;
  const eye = '#30243c';
  if (mood === 'lost') {
    [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]].forEach(([dx,dy]) => pixel(x+dx,y+dy,eye));
    return;
  }
  if (mood === 'happy') {
    pixel(x-1,y,eye); pixel(x,y-1,eye); pixel(x+1,y,eye);
    pixel(x+2,y+3,eye); pixel(x+3,y+3,eye); pixel(x+3,y+2,eye);
  } else {
    pixel(x,y-1,eye); pixel(x+1,y-1,eye); pixel(x,y,eye); pixel(x+1,y,eye);
    pixel(x,y-1,'#fffcef');
    pixel(x+2,y+3,eye);
    if (mood === 'sad') {
      pixel(x+2,y+2,eye); pixel(x+3,y+3,eye); pixel(x-1,y+2,'#e4fbff');
    }
  }
  pixel(x-2,y+2,'#f397a2');
  pixel(x-1,y+2,'#f8b6b6');
}

function createPixelFish(doc, index, color, mood = 'calm') {
  const canvas = doc.createElement('canvas');
  const sprite = fishSpriteShapes[index % fishSpriteShapes.length];
  if (sprite.atlas) {
    canvas.width = 58;
    canvas.height = 40;
    drawImportedFish(canvas,sprite);
    return canvas;
  }
  canvas.width = 29;
  canvas.height = 20;
  drawPixelFish(canvas,index,color,mood);
  return canvas;
}

function appendPixelFish(fish, index, color, lost = false, species = null) {
  const ownedSprite = fishSpriteShapes.findIndex(sprite=>sprite.name===species);
  const spriteIndex = ownedSprite >= 0 ? ownedSprite :
    pondSpriteOrder[index % pondSpriteOrder.length] + (index >= pondSpriteOrder.length ? fishSpriteShapes.length : 0);
  const {bed} = fishSpriteShapes[spriteIndex % fishSpriteShapes.length];
  if (bed !== undefined && !lost) {
    const restingSpot = ownedSprite < 0 && index >= pondSpriteOrder.length ? bed + 3 : bed;
    fish.classList.add('pond-bottom');
    fish.dataset.bed = String(restingSpot);
  }
  for (const mood of lost ? ['lost'] : ['calm','happy','sad']) {
    const canvas = createPixelFish(fish.ownerDocument,spriteIndex,color,mood);
    canvas.className = `fish-sprite fish-sprite-${mood}`;
    fish.append(canvas);
  }
}
