// Draw at one pixel per cell. The palette is shared by the desk and the smaller icons.
const palette = {
  k:'#1a203b', i:'#34395b', n:'#676c89', s:'#979cb7', a:'#b5b9d0', l:'#d1d5e5',
  c:'#e2e5ee', w:'#fffdf4', h:'#fff', b:'#365aff', v:'#273cd7', u:'#7296ff',
  p:'#acd1ff', j:'#d4e9fd', t:'#ff865e', o:'#ffbf4f', y:'#ffdc72',
  f:'#d95630', g:'#5fc583', e:'#288865', m:'#abec89', d:'#19675a'
};

function drawPixelArt(canvas, draw) {
  const context = canvas.getContext('2d');
  function rect(x,y,w,h,c) {
    context.fillStyle = palette[c] || c;
    context.fillRect(x,y,w,h);
  }
  function sprite(x,y,rows) {
    rows.forEach((row,dy)=>[...row].forEach((c,dx)=>{
      if (palette[c]) rect(x+dx,y+dy,1,1,c);
    }));
  }
  // A rectangular shape with stepped corners.
  function box(x,y,w,h,c,r=1) {
    rect(x,y+r,w,h-2*r,c);
    for(let i=0; i<r; i++) {
      rect(x+r-i,y+i,w-2*r+2*i,1,c);
      rect(x+r-i,y+h-i-1,w-2*r+2*i,1,c);
    }
  }
  draw(rect,sprite,box);
}

const cat = [
  '...kk...........kk...',
  '..kbuk.........kubk..',
  '..kuubk.......kbuuk..',
  '..kuvubkkkkkkkbuvuk..',
  '..kuvvuuuuuuuuuvvbk..',
  '..kbbbbbbbbbbbbbbbk..',
  '.kubbbbbbbbbbbbbbbvk.',
  '.kbbbbbbbbbbbbbbbbvk.',
  'kubbbkkbbbbbbbkkbbbvk',
  'kbbbhkkbbbbbbbhkkbbvk',
  'kbbbkkkbbpppbbkkkbbvk',
  'kbuubbpppkppppbbuubvk',
  'kvbbbppkpkpkpppbbbvvk',
  '.kvbppppkkkpppppbvvk.',
  '..kvvppppppppppvvvk..',
  '...kkvvvvvvvvvvvkk...',
  '.....kkkkkkkkkkk.....'
];
drawPixelArt(document.querySelector('#logo'),(_,sprite)=>sprite(0,0,cat));

drawPixelArt(document.querySelector('#desk'),(rect,sprite,box)=>{
  const star=['...b...','...b...','..bub..','bbuhubb','..bub..','...b...','...b...'];
  const glint=['..o..','..o..','ooyoo','..o..','..o..'];
  sprite(101,7,star);
  sprite(20,16,glint);
  sprite(6,36,star);
  sprite(128,28,glint);
  sprite(112,23,['.u.','uuu','.u.']);
  sprite(33,7,['.u.','uuu','.u.']);
  rect(12,25,1,1,'u');
  rect(120,15,1,1,'b');
  rect(136,51,1,1,'u');

  box(11,60,123,6,'#dce4ff',2);
  box(22,65,104,5,'#dce4ff',2);
  box(28,69,66,4,'#dce4ff',1);
  rect(18,61,93,3,'#c7d3fa');
  rect(24,72,3,1,'#c7d3fa');
  rect(98,71,11,1,'#c7d3fa');

  // Macintosh case, shadow side and feet.
  box(46,55,44,7,'k');
  rect(47,58,32,3,'a');
  rect(79,58,10,3,'n');
  box(40,10,55,49,'k',3);
  box(41,11,53,47,'a',2);
  box(42,11,47,44,'l',2);
  rect(83,12,9,2,'c');
  rect(84,15,10,41,'a');
  rect(83,15,1,42,'s');
  rect(87,15,1,42,'n');
  rect(88,15,1,41,'l');
  rect(92,17,2,40,'s');
  rect(81,56,12,2,'n');
  for(let y=22;y<=38;y+=2) rect(89,y,4,1,'i');
  box(40,10,43,49,'k',3);
  box(41,11,41,47,'w',2);
  box(42,12,39,44,'c',1);
  rect(81,14,1,42,'a');
  rect(42,56,39,2,'a');
  rect(42,56,37,1,'l');
  rect(43,13,35,1,'h');
  box(44,15,35,29,'h',3);
  box(44,15,35,28,'n',2);
  box(45,16,33,27,'a',2);
  box(46,17,31,25,'k',3);
  box(47,18,29,23,'v',3);
  box(48,20,27,20,'b',2);
  rect(49,20,25,1,'u');
  rect(49,21,8,1,'p');
  rect(49,22,4,1,'u');
  rect(48,22,1,6,'u');
  for(let y=23;y<=37;y+=2)rect(49,y,25,1,'#405fff');
  sprite(54,26,[
    'hh..............',
    '.hh.............',
    '..hh............',
    '...hh...........',
    '....hh..........',
    '...hh...........',
    '..hh............',
    '.hh.............',
    'hh......hhhhhhhh'
  ]);
  rect(47,49,5,4,'h');
  rect(47,49,4,3,'k');
  rect(48,50,2,1,'g');
  rect(60,48,17,3,'h');
  rect(60,48,17,2,'n');
  rect(61,49,15,1,'k');
  rect(75,52,2,1,'n');

  // Small windowsill plant in a glazed pot.
  sprite(14,24,[
    '..........kkkkk........',
    '.........kmmmgk........',
    '.........kmggek........',
    '.........kmggek....kkk.',
    '.........kggedk..kkmmk.',
    '.........kegek..kmmggk.',
    '..kkkk....kdek.kmgggek.',
    '..kmmgkk...kk.kmggdek..',
    '..kmgggek...dkmggedk...',
    '...kmgggek..dkgeedk....',
    '....keggekk.dkkddk.....',
    '.....kkgedk.dk.........',
    '.......kkddkd....kkkkk.',
    '...........dd..kkmmggek',
    '..kkkkk.....d.kmgggeekk',
    '.kmmgggkk...dkgeeddkk..',
    'kmgggggeek..dkkkk......',
    'kgggedddddkkd..........',
    'keddkkkk...dd.kkkk.....',
    '.kk........ddkmggek....',
    '...........dkggdeek....',
    '...........dkkkdddk....',
    '...........d...........'
  ]);
  box(17,46,17,6,'k');rect(18,47,15,3,'t');
  rect(18,47,12,1,'y');rect(31,47,2,3,'f');
  box(18,50,15,12,'k',2);
  box(19,51,13,10,'f',1);
  box(19,52,11,8,'t',1);
  rect(20,52,2,6,'o');
  rect(30,52,1,5,'t');

  // Keyboard, coiled lead and mouse.
  sprite(36,56,['.kkkk','.k...','kk...','k....','kk...','.kkkk']);
  box(35,62,43,9,'k');
  box(36,63,41,7,'a');
  rect(36,63,41,5,'w');
  rect(36,68,41,1,'l');
  for(let i=0;i<13;i++) {
    rect(37+i*3,64,2,1,i===0?'t':'n');
    rect(38+i*3,66,2,1,i===12?'b':'n');
  }
  rect(49,66,14,1,'a');
  sprite(83,61,['......kkk','........k','.....kkkk','.....k...','..kkkkkk.','.kwwkcclk','khcckcllk','kccllllak','kllaaaank','.kkkkkkk.']);
  // Cat, raised tail and whiskers.
  sprite(116,49,[
    '........kkkk....',
    '.......kbuubk...',
    '......kbbvvvbk..',
    '......kbvkkvbk..',
    '.......kk..kbk..',
    '...........kbk..',
    '..........kubk..',
    '.........kubbk..',
    '.......kkubbvk..',
    '.....kkubbbvk...',
    '..kkkbbbbbvk....',
    '.kbbbbbbbvk.....',
    'kbbbbbbvvk......',
    'kvvvvvvkk.......',
    '.kkkkkk.........'
  ]);
  box(102,48,21,16,'k',4);
  box(103,49,19,14,'v',4);
  box(103,49,16,13,'b',3);
  box(104,51,8,12,'p',3);
  sprite(100,57,[
    '...kbk....kbbk..k...',
    '...kbk....kbbk..k...',
    '...kbk....kbbk..k...',
    '..kkbk...kkbbk..kkkk',
    '.kpppk..kppbbk.kppbk',
    '.kpppk..kppbbkkpppbk',
    '..kkkk...kkkkkkkkkk.'
  ]);
  sprite(98,36,cat);
  sprite(119,29,['.kk.kk.','kttkttk','ktttttk','.ktttk.','..ktk..','...k...']);
});
