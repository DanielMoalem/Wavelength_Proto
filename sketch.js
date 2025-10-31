// =====================
// GAUGE UI (left) + WORD GRID UI (right) — Responsive
// =====================

// ----- GAUGE STATE -----
let startAngle;
let totalSlices = 5;
let sliceAngle;
let button;
let coverButton;
let cardButton;
let needleSlider;
let coverActive = false; // מצב הכיסוי האפור
let showCard = false;   // מצב הכרטיסיה
let needleValue = 50;   // אחוז התחלת זווית המחוג (0..100)
let R = 200;            // יעד בסיסי; בפועל מחושב רספונסיבית בכל draw
const WEDGE_DEG = 35;   // גודל הפלח במעלות

// צמדי ניגודים
const pairs = [
  ['Black', 'White'],
  ['Smells good', 'Smells bad'],
  ['Bright', 'Dark'],
  ['Huge', 'Tiny'],
  ['Temporary', 'Permanent'],
  ['Noisy', 'Quiet'],
  ['Genius', 'Stupid'],
  ['Simple', 'Complex'],
  ['Tasty', 'Disgusting'],
  ['Chaos', 'Order'],
  ['Soft', 'Hard'],
  ['Cheap', 'Expensive'],
  ['Reality', 'Illusion'],
  ['Dynamic', 'Static'],
  ['Exciting', 'Disappointing']
];
let currentPair = null;

// ניקוד קבוצות
let teamScores = [0, 0];
let scoreRects = [null, null]; // נשמר מלבני ה-hit test בכל draw

// ----- WORD GRID STATE (right pane) -----
const WORDS = ["Africa","Agent","Air","Alien","Alps","Amazon","Ambulance","America","Angel","Antarctica","Apple","Arm","Atlantis","Australia","Aztec","Back","Ball","Band","Bank","Bar","Bark","Bat","Battery","Beach","Bear","Beat","Bed","Beijing","Bell","Belt","Berlin","Bermuda","Berry","Bill","Block","Board","Bolt","Bomb","Bond","Boom","Boot","Bottle","Bow","Box","Bridge","Brush","Buck","Buffalo","Bug","Bugle","Button","Calf","Canada","Cap","Capital","Car","Card","Carrot","Casino","Cast","Cat","Cell","Centaur","Center","Chair","Change","Charge","Check","Chest","Chick","China","Chocolate","Church","Circle","Cliff","Cloak","Club","Code","Cold","Comic","Compound","Concert","Conductor","Contract","Cook","Copper","Cotton","Court","Cover","Crane","Crash","Cricket","Cross","Crown","Cycle","Czech","Dance","Date","Day","Death","Deck","Degree","Diamond","Dice","Dinosaur","Disease","Doctor","Dog","Draft","Dragon","Dress","Drill","Drop","Duck","Dwarf","Eagle","Egypt","Embassy","Engine","England","Europe","Eye","Face","Fair","Fall","Fan","Fence","Field","Fighter","Figure","File","Film","Fire","Fish","Flute","Fly","Foot","Force","Forest","Fork","France","Game","Gas","Genius","Germany","Ghost","Giant","Glass","Glove","Gold","Grace","Grass","Greece","Green","Ground","Ham","Hand","Hawk","Head","Heart","Helicopter","Himalayas","Hole","Hollywood","Honey","Hood","Hook","Horn","Horse","Horseshoe","Hospital","Hotel","Ice","Ice cream","India","Iron","Ivory","Jack","Jam","Jet","Jupiter","Kangaroo","Ketchup","Key","Kid","King","Kiwi","Knife","Knight","Lab","Lap","Laser","Lawyer","Lead","Lemon","Leprechaun","Life","Light","Limousine","Line","Link","Lion","Litter","Loch ness","Lock","Log","London","Luck","Mail","Mammoth","Maple","Marble","March","Mass","Match","Mercury","Mexico","Microscope","Millionaire","Mine","Mint","Missile","Model","Mole","Moon","Moscow","Mount","Mouse","Mouth","Mug","Nail","Needle","Net","New york","Night","Ninja","Note","Novel","Nurse","Nut","Octopus","Oil","Olive","Olympus","Opera","Orange","Organ","Palm","Pan","Pants","Paper","Parachute","Park","Part","Pass","Paste","Penguin","Phoenix","Piano","Pie","Pilot","Pin","Pipe","Pirate","Pistol","Pit","Pitch","Plane","Plastic","Plate","Platypus","Play","Plot","Point","Poison","Pole","Police","Pool","Port","Post","Pound","Press","Princess","Pumpkin","Pupil","Pyramid","Queen","Rabbit","Racket","Ray","Revolution","Ring","Robin","Robot","Rock","Rome","Root","Rose","Roulette","Round","Row","Ruler","Satellite","Saturn","Scale","School","Scientist","Scorpion","Screen","Scuba diver","Seal","Server","Shadow","Shakespeare","Shark","Ship","Shoe","Shop","Shot","Sink","Skyscraper","Slip","Slug","Smuggler","Snow","Snowman","Sock","Soldier","Soul","Sound","Space","Spell","Spider","Spike","Spine","Spot","Spring","Spy","Square","Stadium","Staff","Star","State","Stick","Stock","Straw","Stream","Strike","String","Sub","Suit","Superhero","Swing","Switch","Table","Tablet","Tag","Tail","Tap","Teacher","Telescope","Temple","Theater","Thief","Thumb","Tick","Tie","Time","Tokyo","Tooth","Torch","Tower","Track","Train","Triangle","Trip","Trunk","Tube","Turkey","Undertaker","Unicorn","Vacuum","Van","Vet","Wake","Wall","War","Washer","Washington","Watch","Water","Wave","Web","Well","Whale","Whip","Wind","Witch","Worm","Yard"];
const STATE = { NORMAL: 0, SELECTED: 1 };
let gridSize = 3;
let cells = [];
let layout = {};
let ui = {};

// אזורי חלוקה
function gaugeBounds() { return { x: 0, y: 0, w: width * 0.5, h: height }; }
function gridBounds() { return { x: width * 0.5, y: 0, w: width * 0.5, h: height }; }

function setup() {
  createCanvas(windowWidth, windowHeight);
  angleMode(RADIANS);
  textFont("system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif");

  // בקרות שמאל
  button = createButton('Randomize Slice');
  coverButton = createButton('Hide / Show');
  cardButton = createButton('Randomize Word Pairs');

  needleSlider = createSlider(0, 100, needleValue, 1);
  needleSlider.style('accent-color', '#780014');
  needleSlider.input(() => needleValue = needleSlider.value());

  // בקרות ימין לרשת
  ui.sizeLabel = createSpan("Grid: "); ui.sizeLabel.style("color", "#eee");
  ui.sizeSelect = createSelect(); ui.sizeSelect.option("3×3", 3); ui.sizeSelect.option("4×4", 4); ui.sizeSelect.selected("3");
  ui.button = createButton("Generate Grid (Space)");

  // מאזני גוף הדף
  select('body').style('background', '#111');
  select('body').style('margin', '0');
  select('body').style('overflow', 'hidden');

  // אירועים
  button.mousePressed(randomizeSlice);
  coverButton.mousePressed(() => coverActive = !coverActive);
  cardButton.mousePressed(() => { showCard = true; pickRandomPair(); });
  ui.sizeSelect.changed(() => { gridSize = int(ui.sizeSelect.value()); generateGrid(); });
  ui.button.mousePressed(generateGrid);

  randomizeSlice();
  pickRandomPair();
  generateGrid();
}

function draw() {
  background(17);

  const g = gaugeBounds();
  // סקייל רספונסיבי יחסית לאזור המד
  const minSide = Math.min(g.w, g.h);
  const s = constrain(minSide / 500, 0.6, 1.6); // 500px כבסיס
  R = Math.round(260 * s);

  // פריסת UI עליון + חישוב עוגן Y משותף לאלמנטים המרכזיים
  const centerAnchorY = layoutUIAndGetCenterY(s);

  // ===== LEFT: GAUGE (נעוץ לעוגן ה-Y המשותף) =====
  push();
  translate(g.x + g.w/2, centerAnchorY);
  noStroke();

  // clip לחצי העליון
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.arc(0, 0, R/2, PI, 0, false);
  drawingContext.lineTo(0, 0);
  drawingContext.closePath();
  drawingContext.clip();

  // עיגול בז׳
  fill(245, 230, 200);
  ellipse(0, 0, R, R);

  // פלחים
  const colors = [ color(255,255,0), color(255,140,0), color(255,0,0), color(255,140,0), color(255,255,0) ];
  drawWedge(startAngle, colors, 0, 0);
  drawWedge(startAngle + PI, colors, 0, 0);

  // כיסוי אפור עם מסגרת
  if (coverActive) {
    fill(28);
    stroke(70);
    strokeWeight(2 * s);
    arc(0, 0, R, R, PI, 0, CHORD);
    noStroke();
  }
  drawingContext.restore();

  // מחוג
  const a = map(needleValue, 0, 100, PI, 0);
  const rad = R / 2;
  const tipLen = rad - 6 * s, backLen = 8 * s, halfWidth = 3 * s;
  const tipX = tipLen * Math.cos(a);
  const tipY = -tipLen * Math.sin(a);
  const baseCX = -backLen * Math.cos(a);
  const baseCY =  backLen * Math.sin(a);
  const px = Math.sin(a), py = Math.cos(a);
  const baseLx = baseCX + halfWidth * px;
  const baseLy = baseCY + halfWidth * py;
  const baseRx = baseCX - halfWidth * px;
  const baseRy = baseCY - halfWidth * py;
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.arc(0, 0, R/2, PI, 0, false);
  drawingContext.lineTo(0, 0);
  drawingContext.closePath();
  drawingContext.clip();
  noStroke(); fill(120, 0, 20);
  beginShape(); vertex(tipX, tipY); vertex(baseLx, baseLy); vertex(baseRx, baseRy); endShape(CLOSE);
  ellipse(0, 0, 6 * s, 6 * s);
  drawingContext.restore();
  pop();

  // ===== CARD (ממוקמת מתחת למד, עדיין סביב אותו עוגן Y כולל) =====
  const cardW = 220 * s, cardH = 80 * s;
  const cardX = g.x + g.w/2 - cardW/2;
  const cardY = centerAnchorY + (R/4) + 20 * s;
  if (showCard) {
    noStroke(); fill(0,30); rect(cardX+4*s, cardY+6*s, cardW, cardH, 12*s);
    fill(255); stroke(30); strokeWeight(1*s); rect(cardX, cardY, cardW, cardH, 12*s);
    // קו מפריד
    stroke(30);
    const midX = g.x + g.w/2;
    line(midX, cardY+10*s, midX, cardY+cardH-10*s);
    // טקסטים
    noStroke(); fill(30); textSize(16 * s);
    textAlign(RIGHT, CENTER);
    const leftText  = currentPair ? currentPair[0] : '';
    text(leftText, midX - 12 * s, cardY + cardH / 2);
    textAlign(LEFT, CENTER);
    const rightText = currentPair ? currentPair[1] : '';
    text(rightText, midX + 12 * s, cardY + cardH / 2);
  }

  // ===== SLIDER (צמוד לעוגן, מתחת למד) =====
  const sliderW = Math.min(280, Math.max(180, g.w * 0.44));
  const sliderY = centerAnchorY + R/2 + 20 * s;
  needleSlider.size(sliderW);
  needleSlider.position(g.x + g.w/2 - sliderW/2, sliderY);

  // ===== RIGHT: WORD GRID =====
  drawWordGrid();
}

// ------------------------------------------------------------------------------------
// UI layout (responsive): מניח כפתורים בשמאל-עליון, כרטיסיות ניקוד מימין לכפתורים,
// מחשב את גובה ה-"פס העליון" ואז מחזיר עוגן Y למרכז האלמנטים (מד/כרטיסיה/סליידר)
// ------------------------------------------------------------------------------------
function layoutUIAndGetCenterY(s){
  const g = gaugeBounds();

  // --- פרמטרים ---
  const pad = 12 * s;
  const between = 8 * s;

  // --- כפתורים (שמאל) ---
  const btnW = 140 * s;
  const btnH = 26 * s;
  button.size(btnW, btnH);
  coverButton.size(btnW, btnH);
  cardButton.size(btnW, btnH);

  const buttonsX = g.x + pad;
  const buttonsY = g.y + pad;

  button.position(buttonsX, buttonsY);
  coverButton.position(buttonsX, buttonsY + (btnH + between));
  cardButton.position(buttonsX, buttonsY + 2 * (btnH + between));

  const buttonsBlockBottom = buttonsY + 3 * (btnH + between) - between; // תחתית העמודה

  // --- כרטיסיות ניקוד (מימין לכפתורים) ---
  const scoreScale = 0.9;
  const boxW = 140 * s * scoreScale;
  const boxH = 70 * s * scoreScale;
  const scoreGap = 12 * s;

  const scoresX = buttonsX + btnW + scoreGap; // מימין לכפתורים
  const scoresY = buttonsY;                    // מיושרות לגובה הכפתור הראשון

  const rects = [
    { x: scoresX,              y: scoresY,          w: boxW, h: boxH },
    { x: scoresX + boxW + scoreGap, y: scoresY,     w: boxW, h: boxH }
  ];
  scoreRects = rects;

  // ציור כרטיסיות הניקוד (כאן כדי שיתחמו את האזור העליון בפועל)
  for (let i = 0; i < 2; i++) {
    const r = rects[i];
    fill(40); noStroke(); rect(r.x + 3 * s, r.y + 5 * s, r.w, r.h, 12 * s);
    fill(64); stroke(48); strokeWeight(2 * s); rect(r.x, r.y, r.w, r.h, 12 * s);

    noStroke(); fill(220); textAlign(CENTER, TOP); textSize(14 * s * scoreScale); textStyle(NORMAL);
    text(i === 0 ? 'Team1' : 'Team2', r.x + r.w/2, r.y + 8 * s * scoreScale);

    textAlign(CENTER, CENTER); textSize(30 * s * scoreScale); textStyle(BOLD);
    text(teamScores[i], r.x + r.w/2, r.y + r.h/2 + 10 * s * scoreScale);
  }
  textStyle(NORMAL);

  const topStripeBottom = max(buttonsBlockBottom, scoresY + boxH); // תחתית הפס העליון

  // --- בקרות הרשת בצד ימין (פס עליון גלובלי) ---
  ui.sizeLabel.position(width * 0.5 + 12, 12);
  ui.sizeSelect.position(width * 0.5 + 60, 10);
  ui.button.position(width * 0.5 + 130, 10);

  // --- חישוב עוגן Y למרכז האלמנטים (מד/כרטיסיה/סליידר) ---
  // נוודא מרווח קטן בין הפס העליון לאזור המרכז
  const topMarginBelowStripe = 14 * s;
  const availableTop = topStripeBottom + topMarginBelowStripe;

  // הגבול התחתון באזור השמאלי
  const bottomPadding = 18 * s;
  const availableBottom = g.y + g.h - bottomPadding;

  // מרכז אנכי של האזור הזמין
  const centerY = (availableTop + availableBottom) / 2;

  // נשמור לשימוש אפשרי נוסף
  ui._controlsBottom = topStripeBottom;
  ui._centerY = centerY;
  return centerY;
}

// ----- Gauge helpers -----
function drawWedge(baseAngle, colors, ox, oy) {
  for (let i = 0; i < totalSlices; i++) {
    const s = baseAngle + i * sliceAngle;
    const e = s + sliceAngle;
    fill(colors[i]);
    arc(ox, oy, R, R, s, e, PIE);
  }
}
function randomizeSlice() { const wedge = radians(WEDGE_DEG); startAngle = random(0, TWO_PI); sliceAngle = wedge / totalSlices; }
function pickRandomPair() { const idx = floor(random(pairs.length)); currentPair = pairs[idx]; }

// ----- WORD GRID: layout + draw + input -----
function computeLayout() {
  const b = gridBounds();
  const n = gridSize;
  const margin = Math.min(b.w, b.h) * 0.08;
  const gridW = b.w - margin * 2;
  const gridH = b.h - margin * 2;
  const cellW = gridW / n;
  const cellH = gridH / n;
  layout = { x: b.x, y: b.y, margin, gridW, gridH, cellW, cellH };
}
function drawWordGrid() {
  if (cells.length === 0) return;
  computeLayout();
  const n = gridSize;
  const { x, y, margin, cellW, cellH } = layout;
  push();
  translate(x, y);
  textAlign(CENTER, CENTER);
  noStroke();
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const idx = r * n + c;
      const { word, state } = cells[idx];
      const cx = margin + c * cellW;
      const cy = margin + r * cellH;
      if (state === STATE.SELECTED) fill(60,60,120); else fill(28);
      rect(cx+2, cy+2, cellW-4, cellH-4, 14);
      fill(240);
      const base = Math.min(cellW, cellH); let fs = Math.max(12, base * 0.25); textSize(fs);
      const maxWidth = cellW * 0.9; while (textWidth(word) > maxWidth && fs > 10) { fs -= 1; textSize(fs); }
      text(word, cx+cellW/2, cy+cellH/2);
      strokeWeight(2);
      stroke(70);
      noFill(); rect(cx+2, cy+2, cellW-4, cellH-4, 14);
      noStroke();
    }
  }
  pop();
}

// רענון רשת
function generateGrid(){
  const n=gridSize; const needed=n*n;
  const pool=WORDS.slice(); shuffle(pool,true);
  const next=new Array(needed);
  for(let i=0;i<needed;i++) next[i]={word:pool.pop(),state:STATE.NORMAL};
  cells=next; redraw();
}

function cellIndexAt(mx, my) {
  if (!layout || cells.length === 0) return -1;
  const { x, y, margin, cellW, cellH } = layout; const n = gridSize;
  const left = x + margin; const top = y + margin;
  const right = left + n * cellW; const bottom = top + n * cellH;
  if (mx < left || mx > right || my < top || my > bottom) return -1;
  const c = floor((mx - left) / cellW); const r = floor((my - top) / cellH);
  if (c < 0 || c >= n || r < 0 || r >= n) return -1;
  return r * n + c;
}

// ----- INPUT -----
function mousePressed() {
  // 1) ניקוד
  for (let i = 0; i < 2; i++) {
    const r = scoreRects[i];
    if (r && mouseX >= r.x && mouseX <= r.x + r.w && mouseY >= r.y && mouseY <= r.y + r.h) {
      teamScores[i] = (teamScores[i] + 1) % 11; // 0..10 -> 0
      redraw();
      return;
    }
  }
  // 2) רשת מילים (toggle אפור↔כחול)
  const idx = cellIndexAt(mouseX, mouseY);
  if (idx !== -1) {
    cells[idx].state = (cells[idx].state === STATE.SELECTED) ? STATE.NORMAL : STATE.SELECTED;
    redraw();
  }
}

function keyPressed(){ if(key===' '||key==='Spacebar'){ generateGrid(); return false; } }

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  redraw();
}
