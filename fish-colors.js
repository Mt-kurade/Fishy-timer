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
  // All inhabitants use the same 25 × 16 drawing area plus a two-pixel rim.
  {
    name:'Octopus',base:'#cf88ae',mark:'#f6aea1',face:[15,6],
    rows:[
      '.........ddddd',
      '.......dmlllllmd',
      '......dmlhhllmmmd',
      '.....dmlhllmmmaamd',
      '.....dlhlmmammmmmd',
      '.....dmlmmmmmmmllld',
      '.....dsmmmmmmmllhhd',
      '......dsmmmmllllhhd',
      '...dd..dssmmllllld...dd',
      '..dlad.dsmammmammd..dld',
      '..dmlmmmsmsmmmsmmlmmlsd',
      '...dssmsmlsmlmmssmsssd',
      '....dmdsmlsmlsmlsdmmd',
      '..ddlmdmmdsmmdsmmddmld',
      '..dssdssd.dmmldssd.ssd',
      '..........dssd'
    ]
  },
  {
    name:'Lobster',base:'#d87662',mark:'#fdaf68',face:[15,8],bed:5,
    rows:[
      '...................ddddd',
      '..............dddddaaald',
      '............da....daadd',
      '...........da...ddmmaadd',
      '....dd....da...dmmdsssd',
      'dd.dlad.ddddd.dmd',
      'daldmmdmammamddd....ddd',
      '.dammamammammmmld..dmald',
      '..dssmsmsmsmmllhhd.dammd',
      '.damddssmsmmllllldmmsdd',
      'dald..d.dsssmsmsmd.dmaad',
      'dd...dm.dmadm.dmd..dsssd',
      '.....d..d..d..d'
    ]
  },
  {
    name:'Hermit crab',base:'#bd826b',mark:'#ef8261',face:[16,9],bed:6,
    rows:[
      '.......dddd',
      '.....dmllhld',
      '....dlhhllmmd',
      '...dlldddmlmmd',
      '...dldllmdmlmmd',
      '..dmlmdmdmmlmmd',
      '..dmlmddmmlmsmd.dd..dd',
      '..dsmlmmlmmsdmldld.dad',
      '...dsmlmmssdaallllddaad',
      '..dadsssssdaaallhhdadd',
      '..daadddddaaaalllldad',
      '...dsaaaadmsaasaaasd',
      '....daddaddad.dad.dad',
      '....dd..d..d...d...d'
    ]
  },
  {
    name:'Clam',base:'#ae93cb',mark:'#ffcbac',face:[13,9],bed:7,fixed:true,
    rows:[
      '..........ddd',
      '......ddddlhldddd',
      '....ddlhldllldlhldd',
      '...dlldlldmlmdlldlld',
      '..dlmlsmlsmlmslmslmld',
      '..dsmmmsmsmmmsmsmmmsd',
      '...dsssmdssmssdmsssd',
      '....ddddddlhldddddd',
      '...daaaalhhhhhlaaaad',
      '..daalllhhhhhhhllaaad',
      '..dmlllllhhhhhllllmmd',
      '...dmsmmlllllllmmsmd',
      '....dssmsmmsmmsmssd',
      '......ddsssssssdd',
      '........ddddddd'
    ]
  },
  {
    name:'Barnacles',base:'#80aaa9',mark:'#efd7a4',face:[13,9],bed:8,fixed:true,
    rows:[
      '..........dddddd',
      '.........dahhhhad',
      '.........dhddsshd',
      '....ddd..daaaaaad',
      '...dahad.dlmlmllld',
      '...dhshddmlmsmllld.ddd',
      '...daaadmlmlsmmllldahad',
      '..dlmlmdlmmlsmlhhldhshd',
      '..dmlsmdlmmlmllhhldaaad',
      '..dsmsdmlmsmmllhhlmllmd',
      '.dmsmmdmlmsmlllhhlmsmmd',
      '.dssmsmmsmssmmlllmsmssd',
      '..ddsssssssssssssssssdd'
    ]
  },
  {
    name:'Nudibranch',base:'#b999db',mark:'#ffb858',face:[17,9],bed:9,
    rows:[
      '...............ad...ad',
      '..............dad..dad',
      '......a..a....dld..dld',
      '....adldald..dmlmddmld',
      '...dldlldldddllhaaaald',
      '....damllhaaaammmmlmmd',
      '...dammaaamammamamlllld',
      '..dammammmmmmmmmmllhhhd',
      '.dammmsmmmmmmmmmllhhhhd',
      '..dssmsmmmmmmlmlllhhhld',
      '...dsssmmlhlllllllhhld',
      '.....ddssssmmmmmmmssd'
    ]
  },
  {
    name:'Cuttlefish',base:'#72bcb5',mark:'#e89669',face:[14,7],
    rows:[
      '.......ddddddd',
      '....dddlhlhlhldd',
      '..ddlhlmmsmsmmlld',
      '.dlmmamasmamaammld',
      'dlmmasmamamammmlmmd...dd',
      'dmmsmamamamaammmllmd.dld',
      'dsmamamsmmmmmmlhhhlmmlmd',
      '.dsmmsmmmmmmmllhhhldssd',
      '..dssmmmmmlllllhhhlmmlld',
      '...dmsmlllllhllllmdsssd',
      '....dllhllhllmlmmmlld',
      '.....ddmmdmmdssd.dsmld',
      '.................dssd'
    ]
  },
  {
    name:'Betta',base:'#5187bc',mark:'#e87383',face:[18,7],
    rows:[
      '..ddd......dddddd',
      '.dlmlmd..ddlalmlldd',
      'dlmamlmd.dmaammsmmd',
      'dlammasmdmammssmmmd',
      'dmamsmmsmssmlhlllmmd',
      '.dmsmsmssmllmmmmmmlld',
      'dlammmmsmmmmmmlammlhld',
      'dmsmsmssmsmmllmllllhhd',
      'dlalmmmsmssmmmllhhhhld',
      '.dmmsmmsmasmammllmmd',
      'dlmamsmdaammsamasmd',
      'dmamsmdmamsmamsmldmd',
      '.dmmdsmamsmmamsmd.dm',
      '..dddmammmamsmmd..d',
      '....dmmddmammdd',
      '....dd...dddd'
    ]
  },
  {
    name:'Neon tetra',base:'#5278a9',mark:'#eb5e70',face:[18,7],
    rows:[
      '...........ddd',
      '..dd......dmmd',
      '..dmdd..ddmssmddddd',
      '..dsmmddmmmmmmmmmmlld',
      '...dsmlllllllllllhhhld',
      '....dshhhhhhhhhhhllhhd',
      '...dsmaaaaaaaaamlllhhd',
      '..dmmdaaaaaaaalllhhld',
      '..dsd.ddaaaaallllldd',
      '..dd....ddssssddmd',
      '..........dmd...d'
    ]
  },
  {
    name:'Pea puffer',base:'#cab953',mark:'#646841',face:[16,6],
    rows:[
      '..........dddddd',
      '........dmmlaalmdd',
      '.......dlahhhlllmmd',
      '......dmlallmmmaammd',
      'dd...dammmaammmammlld',
      'dld.dmaammmmammmmllhld',
      'dmldmmmmmaaammmlllhhhd',
      'dsmsmmmmammmllmlhhhhhd',
      'dmldmsmaammllmllhhhhld',
      'dld.dsmammllllhhhhhld',
      'dd...dsmlllhhhhhhhld',
      '......dsmmlllllllld',
      '.......ddssmmmmmdd',
      '.........dmddddd',
      '.........dd'
    ]
  },
  {
    name:'Seahorse',base:'#e3ab57',mark:'#de744e',face:[14,4],
    rows:[
      '.........d.d.dd',
      '........dmdmdlmd',
      '........damllhlmd',
      '.......dmmamllhlmd',
      '.......dmsmmlllllmdddd',
      '.......dmmmlldlllllhhd',
      '......ddamlld.ddddddd',
      '.....dlmsamld',
      '.....dlsmmlhhd',
      '......dsamlhhd',
      '.......dsmlhld',
      '....dddddsmld',
      '...dmlmmdsmd',
      '...dlddmdmd',
      '...dmmsmmd',
      '....ddddd'
    ]
  },
  {
    name:'Longnose gar',base:'#82a689',mark:'#506a5d',face:[13,6],
    rows:[
      '....ddd',
      'dd.dmmmd',
      'dlddsssdddddddd',
      'dmmmmmamamaammmd',
      '.dsmaammmmmlllmld',
      '..dmmmmlmlmlmlllldddddddd',
      '.dssmmmllllllhhhhhhhhhhhd',
      'dmmdsmmlllllhlllmmmmmmmd',
      'dld.dssmdssssddd',
      'dd..dmd..dmmmd',
      '....dd....ddd'
    ]
  },
  {
    name:'Clownfish',base:'#f18b4d',mark:'#fff2d9',face:[18,7],
    rows:[
      '..........ddddd',
      '........ddlllaadd',
      '......ddmmmsdaamddd',
      'dd...dmmmlldaadmmlld',
      'dld.dadmmlldaadmlhlld',
      'dmmdsadmmmdammdmlllld',
      'dmmdsadmmdaaaadmmllhld',
      '.dmsaadmmdaaaadmmllhhd',
      'dmmdsadmmmdammdmllhhhd',
      'dmmdsadmmmldaadllhhld',
      'dld.dadsmmldaadllhld',
      'dd...ddsssmdaalmmd',
      '.......dmmddsssdd',
      '........dd..dmd'
    ]
  },
  {
    name:'Blue tang',base:'#5288d7',mark:'#ffd864',face:[18,7],
    rows:[
      '.........ddddddd',
      '.......ddmlllllmdd',
      '......dmlhhllmmmmd',
      'dd...dmllmddddddmmd',
      'dad.dmlmddmmmmmmddld',
      'daaddmmddmlmmmmlmlmld',
      '.daadmddmmdddddddllhld',
      '..daaddmddmmmmmmlllhhd',
      '.daadmdmmlmlaaamllhhhd',
      'daaddmmmlmmmaamlllhhld',
      'dad.dsmmlmmmmlllllhld',
      'dd...dssmmlllllllmdd',
      '......dsssmmmmmmmd',
      '........ddddssddd'
    ]
  },
  {
    name:'Manta ray',base:'#6685ab',mark:'#a3e5df',face:[17,7],
    rows:[
      '......dd',
      '......dmd',
      '.......dldd',
      '.......dmamdd',
      '........dmlmmd....dddd',
      'd......ddmaammmdddmlld',
      '.ddddddmmmmmmmmllllmd',
      '...ssmmmmmammalllhhhld',
      '......ddmsmmmmlllhhhld',
      '.......dmsmalllllhhmmd',
      '......dmsmlllddddddllld',
      '.....dmsmald......dddd',
      '....dmsmld',
      '...dmsld',
      '...dld',
      '...dd'
    ]
  },
  {
    name:'Lantern angler',base:'#7a77ae',mark:'#a3ffdf',face:[15,9],
    rows:[
      '.............ddddd',
      '............dm...dm',
      '............d...daad',
      '...........dm...dahd',
      '.........ddddd...dd',
      '.......dmlhllmdd',
      'dd....dmlmmammlmd',
      'dmd..dmlammmmmmlld',
      'dlmddmmmlmmalllllld',
      '.dmsmmmmmlmmlmllllld',
      'dlmddsmmsmmmmllhddhd',
      'dmd..dsmsmmmmllhdhdhd',
      'dd....dssmmllllhhhhhd',
      '.......ddssmmmmlllld',
      '.........dmddsssssdd',
      '..........d'
    ]
  },
  {
    name:'Nerite snail',base:'#c38153',mark:'#f8d27d',face:[17,10],bed:10,fixed:true,
    rows:[
      '.......ddddd',
      '.....ddlaaaadd',
      '....dlaaddddlad',
      '...dladdmmmmdlad',
      '...dadmlaammdmad.d...d',
      '..dladmaddamdmad.d...d',
      '..dladmaadamdmsd.d..d',
      '..dmasdmmaadmsad.dlld',
      '..dmasdddddmmsadllhlld',
      '...dmasmmmmmsadlllhhld',
      '...ddmaaaaassdllllhhld',
      '..dlllssssssllllhhhld',
      '.dlllhhhhhhhhhhhhlld',
      '..dssssmmmmmmmssssdd'
    ]
  },
  {
    name:'Sea urchin',base:'#946ccd',mark:'#f3b7ff',face:[13,9],bed:11,fixed:true,
    rows:[
      '............d',
      '......d..d..a..d..d',
      '.......a.m..m..m.a',
      '....d..dmmdmmdmmd..d',
      '.....amdmmlammlmdma',
      '..dd..dmlammlmamlmd..dd',
      '....mmdmlmmammmlmmdmm',
      '.....dmmammmmammlmmd',
      '..aamdmmmsmmlmmlmmmdmaa',
      '.....dmamsmmmmlmlmmd',
      '...dmmsmmmmlmmlmmmsmmd',
      '..d..dmsmmmllmmlmsmd..d',
      '....amdsmsmmlmmsmsdma',
      '...d..dmdssmsssmsmd..d',
      '.....d..dmddmddmd..d',
      '........d...d...d'
    ]
  },
  {
    name:'Sea star',base:'#ed927d',mark:'#ffe5a6',face:[13,7],bed:12,fixed:true,
    rows:[
      '...........dd',
      '..........dlld',
      '..........damd',
      '.........dmlmmd',
      '.........dlammd',
      '...ddddddmlmlmddddd',
      '..dlmlammamlmlmamllld',
      '...dmlmlmmmlmlmlmlmd',
      '....dsmmmmllmllmmmd',
      '......dmmmlmlmlmd',
      '......dmlammmmamd',
      '.....dmlmmsddmmlmd',
      '.....dammd...dmlmd',
      '....dlmd......dmald',
      '....ddd.........ddd'
    ]
  }
];

const pondSpriteOrder = [0,9,1,10,2,11,3,4,5,6,7,8];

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
