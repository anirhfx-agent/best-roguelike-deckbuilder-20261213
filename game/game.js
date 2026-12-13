'use strict';
/* ============================================================
   EMBERFALL — Ashes of the Hollow King
   A roguelike deckbuilder. Climb the ash-choked spire, build a
   deck from the embers of the fallen, and face the Hollow King.
   ============================================================ */

/* ---------------- seeded RNG ---------------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
let rng = mulberry32(1);
const ri = (lo,hi)=> lo + Math.floor(rng()*(hi-lo+1));       // random int inclusive
const pick = arr => arr[Math.floor(rng()*arr.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));

/* ---------------- card art (inline SVG icons) ---------------- */
const ICONS = {
  sword:'<path d="M32 4 L38 10 L20 34 L14 28 Z" fill="#dfe6f2"/><path d="M12 30 L20 38 L16 42 L8 34 Z" fill="#e8b34b"/><rect x="6" y="38" width="6" height="10" rx="2" transform="rotate(45 9 43)" fill="#8a5a2b"/>',
  shield:'<path d="M24 4 L42 10 V24 C42 36 34 43 24 47 C14 43 6 36 6 24 V10 Z" fill="#5aa9e6"/><path d="M24 9 L37 13 V24 C37 33 31 38 24 41 C17 38 11 33 11 24 V13 Z" fill="#2f6fb4"/>',
  flame:'<path d="M24 3 C28 12 38 16 38 28 A14 14 0 1 1 10 28 C10 19 16 15 18 9 C20 13 22 14 23 15 C22 10 22 6 24 3 Z" fill="#ff7a3c"/><path d="M24 20 C27 25 31 27 31 32 A7 7 0 1 1 17 32 C17 27 21 25 24 20 Z" fill="#ffd76a"/>',
  bolt:'<path d="M27 2 L10 28 H21 L17 46 L38 19 H26 Z" fill="#ffd76a"/>',
  heart:'<path d="M24 42 C8 30 5 20 9 12 C13 5 22 6 24 13 C26 6 35 5 39 12 C43 20 40 30 24 42 Z" fill="#e5484d"/>',
  drop:'<path d="M24 3 C24 3 9 22 9 31 A15 15 0 0 0 39 31 C39 22 24 3 24 3 Z" fill="#57c785"/><circle cx="18" cy="30" r="4" fill="#b3ffd0" opacity=".7"/>',
  skull:'<path d="M24 4 a16 15 0 0 1 16 15 c0 7-4 10-7 12 v7 h-6 v-5 h-6 v5 h-6 v-7 c-3-2-7-5-7-12 A16 15 0 0 1 24 4 Z" fill="#e8e2d0"/><circle cx="17" cy="21" r="4.5" fill="#241842"/><circle cx="31" cy="21" r="4.5" fill="#241842"/>',
  eye:'<path d="M3 24 C12 10 36 10 45 24 C36 38 12 38 3 24 Z" fill="#e8e2d0"/><circle cx="24" cy="24" r="8" fill="#a678e8"/><circle cx="24" cy="24" r="3.5" fill="#17102c"/>',
  star:'<path d="M24 3 L29 18 L45 18 L32 28 L37 44 L24 34 L11 44 L16 28 L3 18 L19 18 Z" fill="#e8b34b"/>',
  moon:'<path d="M34 4 A19 19 0 1 0 44 34 A15 15 0 0 1 34 4 Z" fill="#b8c7e8"/>',
  fang:'<path d="M10 6 C12 24 16 36 24 45 C32 36 36 24 38 6 C30 12 18 12 10 6 Z" fill="#f2ead9"/><path d="M24 45 C20 38 17 28 16 16 C21 20 27 20 32 16 C31 28 28 38 24 45 Z" fill="#c0453e" opacity=".55"/>',
  wind:'<path d="M6 16 H30 a7 7 0 1 0-7-7 M4 26 H38 a7 7 0 1 1-7 7 M8 36 H24" stroke="#9fd0ff" stroke-width="4" fill="none" stroke-linecap="round"/>',
  crown:'<path d="M5 38 L8 14 L18 26 L24 8 L30 26 L40 14 L43 38 Z" fill="#e8b34b"/><rect x="5" y="38" width="38" height="5" fill="#b96a1e"/>',
  gem:'<path d="M14 6 H34 L44 18 L24 44 L4 18 Z" fill="#5ad6c8"/><path d="M4 18 H44 M14 6 L24 18 L34 6 M24 18 V44" stroke="#1d7a6e" stroke-width="2" fill="none"/>',
  book:'<path d="M10 6 H36 a4 4 0 0 1 4 4 V42 H14 a4 4 0 0 1-4-4 Z" fill="#7a4a9e"/><path d="M10 38 a4 4 0 0 1 4-4 H40" stroke="#e8b34b" stroke-width="3" fill="none"/>',
  anvil:'<path d="M4 16 H40 L44 22 H30 V30 H36 V40 H12 V30 H18 V22 H8 Z" fill="#9aa4b5"/>',
  bell:'<path d="M24 5 a4 4 0 0 1 4 4 c6 2 9 7 9 15 l3 9 H8 l3-9 c0-8 3-13 9-15 a4 4 0 0 1 4-4 Z" fill="#e8b34b"/><circle cx="24" cy="39" r="4" fill="#b96a1e"/>',
  thorn:'<path d="M24 46 C24 30 24 16 24 4 M24 22 L12 12 M24 30 L37 19 M24 14 L15 6" stroke="#57c785" stroke-width="4" fill="none" stroke-linecap="round"/>',
};
const icon = (name,size=54)=>`<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">${ICONS[name]||ICONS.star}</svg>`;

/* ---------------- enemy / hero sprites (inline SVG) ---------------- */
function sprite(kind, scale=1){
  const S = {
    hero:`<path d="M60 118 L44 60 Q60 44 76 60 L60 118Z" fill="#3a2a63"/>
      <path d="M44 62 Q30 92 36 120 L52 120 Q46 90 50 66Z" fill="#2a1e4c"/>
      <circle cx="60" cy="42" r="17" fill="#e8c39a"/>
      <path d="M43 40 Q46 18 60 16 Q76 18 77 42 Q70 30 60 30 Q50 30 43 40Z" fill="#241842"/>
      <path d="M76 66 L104 30 L110 36 L84 74Z" fill="#dfe6f2"/><rect x="72" y="68" width="14" height="6" rx="2" transform="rotate(-52 79 71)" fill="#e8b34b"/>
      <circle cx="54" cy="42" r="2.4" fill="#241842"/><circle cx="66" cy="42" r="2.4" fill="#241842"/>
      <path d="M52 58 Q60 64 68 58 L66 72 Q60 76 54 72Z" fill="#ff7a3c"/>`,
    slime:`<path d="M18 108 Q10 52 60 44 Q110 52 102 108 Q60 120 18 108Z" fill="#57c785" opacity=".92"/>
      <path d="M30 100 Q26 66 52 56 Q40 78 42 102Z" fill="#b3ffd0" opacity=".55"/>
      <circle cx="46" cy="82" r="5" fill="#123524"/><circle cx="74" cy="82" r="5" fill="#123524"/>
      <path d="M50 96 Q60 90 70 96" stroke="#123524" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    cultist:`<path d="M60 120 L40 46 Q60 28 80 46 L60 120Z" fill="#4a1e3c"/>
      <path d="M42 48 Q60 22 78 48 Q66 38 60 38 Q54 38 42 48Z" fill="#2c1226"/>
      <circle cx="53" cy="52" r="3" fill="#ff5a5a"/><circle cx="67" cy="52" r="3" fill="#ff5a5a"/>
      <path d="M82 70 L102 44 L107 49 L88 78Z" fill="#c9d4e8"/>
      <circle cx="60" cy="82" r="9" fill="none" stroke="#e8b34b" stroke-width="3"/>`,
    jaw:`<path d="M22 70 Q24 30 60 28 Q96 30 98 70 Q96 104 60 106 Q24 104 22 70Z" fill="#8c5a7a"/>
      <path d="M26 68 Q60 84 94 68 Q90 96 60 97 Q30 96 26 68Z" fill="#5c2e44"/>
      ${[34,46,58,70,82].map(x=>`<path d="M${x} 70 l5 14 l5-14Z" fill="#f2ead9"/>`).join('')}
      <circle cx="42" cy="50" r="5" fill="#ffd76a"/><circle cx="78" cy="50" r="5" fill="#ffd76a"/>
      <circle cx="42" cy="50" r="2.2" fill="#241842"/><circle cx="78" cy="50" r="2.2" fill="#241842"/>`,
    knight:`<path d="M38 120 L42 62 H78 L82 120Z" fill="#5a6478"/>
      <path d="M42 62 Q60 50 78 62 L76 78 H44Z" fill="#78849c"/>
      <path d="M44 58 Q44 26 60 24 Q76 26 76 58Z" fill="#9aa4b5"/>
      <rect x="48" y="44" width="24" height="5" rx="2" fill="#17102c"/>
      <path d="M60 24 Q72 8 88 12 Q74 20 68 30Z" fill="#c0453e"/>
      <path d="M84 66 L108 96 L102 102 L78 74Z" fill="#dfe6f2"/>
      <path d="M30 66 L14 84 L30 112 L42 100 L42 72Z" fill="#3e4a63"/>`,
    wraith:`<path d="M60 14 Q92 22 90 62 L84 112 L72 96 L60 114 L48 96 L36 112 L30 62 Q28 22 60 14Z" fill="#7a6fb0" opacity=".94"/>
      <path d="M60 14 Q84 20 88 52 Q70 34 52 40 Q38 44 32 58 Q32 22 60 14Z" fill="#a678e8" opacity=".6"/>
      <ellipse cx="48" cy="56" rx="5" ry="8" fill="#17102c"/><ellipse cx="72" cy="56" rx="5" ry="8" fill="#17102c"/>
      <ellipse cx="60" cy="78" rx="6" ry="10" fill="#17102c"/>`,
    golem:`<path d="M34 120 L30 66 L44 44 H76 L90 66 L86 120Z" fill="#6b5a4a"/>
      <path d="M44 44 L50 24 H72 L76 44Z" fill="#7d6a56"/>
      <circle cx="54" cy="34" r="3.4" fill="#ffb066"/><circle cx="68" cy="34" r="3.4" fill="#ffb066"/>
      <path d="M30 66 L12 96 L26 104 L38 80Z" fill="#5c4c3e"/><path d="M90 66 L108 96 L94 104 L82 80Z" fill="#5c4c3e"/>
      <path d="M50 70 L60 88 L70 70 L64 104 H56Z" fill="#ff7a3c" opacity=".85"/>`,
    imp:`<path d="M60 118 L44 70 Q60 58 76 70Z" fill="#c75b24"/>
      <circle cx="60" cy="50" r="19" fill="#e07b39"/>
      <path d="M44 38 Q30 26 26 10 Q42 16 48 30Z" fill="#7a3c0d"/><path d="M76 38 Q90 26 94 10 Q78 16 72 30Z" fill="#7a3c0d"/>
      <circle cx="52" cy="48" r="3.4" fill="#ffd76a"/><circle cx="68" cy="48" r="3.4" fill="#ffd76a"/>
      <path d="M48 62 Q60 70 72 62 L66 72 L60 64 L54 72Z" fill="#fff3df"/>
      <path d="M76 84 Q98 88 102 70" stroke="#c75b24" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    king:`<path d="M60 122 L36 58 Q60 40 84 58Z" fill="#241842"/>
      <path d="M38 60 Q24 96 30 122 L48 122 Q42 90 46 64Z" fill="#17102c"/>
      <path d="M82 60 Q96 96 90 122 L72 122 Q78 90 74 64Z" fill="#17102c"/>
      <circle cx="60" cy="44" r="18" fill="#d8d2c2"/>
      <path d="M42 34 L46 12 L55 26 L60 8 L65 26 L74 12 L78 34Z" fill="#e8b34b"/>
      <circle cx="53" cy="44" r="3.4" fill="#ff7a3c"/><circle cx="67" cy="44" r="3.4" fill="#ff7a3c"/>
      <path d="M50 58 Q60 54 70 58" stroke="#8a8272" stroke-width="3" fill="none"/>
      <circle cx="60" cy="84" r="10" fill="none" stroke="#ff7a3c" stroke-width="3.5"/>
      <path d="M86 70 L112 34 L117 40 L92 78Z" fill="#9aa4b5"/>`,
    bat:`<path d="M60 66 Q34 34 8 44 Q20 58 14 74 Q32 68 40 84 Q48 74 60 76 Q72 74 80 84 Q88 68 106 74 Q100 58 112 44 Q86 34 60 66Z" fill="#4a3678"/>
      <ellipse cx="60" cy="74" rx="15" ry="19" fill="#5c4696"/>
      <path d="M50 58 L46 44 L56 52Z" fill="#5c4696"/><path d="M70 58 L74 44 L64 52Z" fill="#5c4696"/>
      <circle cx="54" cy="70" r="3" fill="#ff5a5a"/><circle cx="66" cy="70" r="3" fill="#ff5a5a"/>
      <path d="M54 82 l3 7 l3-7 M60 82 l3 7 l3-7" fill="#f2ead9"/>`,
    spider:`<ellipse cx="60" cy="76" rx="27" ry="23" fill="#3c2a4a"/>
      <circle cx="60" cy="52" r="15" fill="#4a3678"/>
      ${[-1,1].map(s=>[0,1,2,3].map(i=>`<path d="M${60+s*22} ${66+i*9} Q${60+s*48} ${44+i*16} ${60+s*54} ${86+i*10}" stroke="#2c1e3c" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')).join('')}
      <circle cx="53" cy="50" r="3.4" fill="#ff5a5a"/><circle cx="67" cy="50" r="3.4" fill="#ff5a5a"/>
      <circle cx="46" cy="44" r="2.2" fill="#ff8a8a"/><circle cx="74" cy="44" r="2.2" fill="#ff8a8a"/>
      <path d="M52 84 Q60 76 68 84 Q60 96 52 84Z" fill="#a678e8" opacity=".7"/>`,
  };
  const w = Math.round(150*scale), h = Math.round(150*scale);
  return `<svg width="${w}" height="${h}" viewBox="0 0 120 130" aria-hidden="true">${S[kind]||S.slime}</svg>`;
}

/* ---------------- cards ----------------
   Fields: cost, type, rarity, icon, target (enemy|all|self),
   dmg, hits, block, draw, energy, str, dex, vuln, weak, poison,
   heal, exhaust, power (status applied to self), special (fn name).
   `up` overrides fields when upgraded. Text uses {dmg} etc.       */
const CARDS = {
  strike:      {name:'Strike',cost:1,type:'attack',rarity:'starter',icon:'sword',target:'enemy',dmg:6,up:{dmg:9}},
  defend:      {name:'Defend',cost:1,type:'skill',rarity:'starter',icon:'shield',target:'self',block:5,up:{block:8}},
  bash:        {name:'Bash',cost:2,type:'attack',rarity:'starter',icon:'anvil',target:'enemy',dmg:8,vuln:2,up:{dmg:10,vuln:3}},
  cleave:      {name:'Cleave',cost:1,type:'attack',rarity:'common',icon:'sword',target:'all',dmg:8,up:{dmg:11}},
  twin_fang:   {name:'Twin Fang',cost:1,type:'attack',rarity:'common',icon:'fang',target:'enemy',dmg:4,hits:2,up:{dmg:5}},
  pommel:      {name:'Pommel Strike',cost:1,type:'attack',rarity:'common',icon:'anvil',target:'enemy',dmg:9,draw:1,up:{dmg:10,draw:2}},
  iron_wave:   {name:'Iron Wave',cost:1,type:'attack',rarity:'common',icon:'shield',target:'enemy',dmg:5,block:5,up:{dmg:7,block:7}},
  quick_slash: {name:'Quick Slash',cost:0,type:'attack',rarity:'common',icon:'wind',target:'enemy',dmg:4,up:{dmg:6}},
  ember_jab:   {name:'Ember Jab',cost:1,type:'attack',rarity:'common',icon:'flame',target:'enemy',dmg:5,poison:2,poisonName:'Burn',up:{dmg:7,poison:3}},
  poison_stab: {name:'Venom Stab',cost:1,type:'attack',rarity:'common',icon:'drop',target:'enemy',dmg:6,poison:3,up:{dmg:8,poison:4}},
  shrug:       {name:'Shrug It Off',cost:1,type:'skill',rarity:'common',icon:'shield',target:'self',block:8,draw:1,up:{block:11}},
  brace:       {name:'Brace',cost:1,type:'skill',rarity:'common',icon:'shield',target:'self',block:9,up:{block:13}},
  flex:        {name:'Flex',cost:0,type:'skill',rarity:'common',icon:'star',target:'self',str:2,up:{str:4}},
  battle_trance:{name:'Battle Trance',cost:0,type:'skill',rarity:'common',icon:'eye',target:'self',draw:3,up:{draw:4}},
  intimidate:  {name:'Intimidate',cost:1,type:'skill',rarity:'common',icon:'skull',target:'all',weak:2,up:{weak:3}},
  deadly_poison:{name:'Deadly Poison',cost:1,type:'skill',rarity:'common',icon:'drop',target:'enemy',poison:5,up:{poison:7}},
  cloak:       {name:'Ashen Cloak',cost:1,type:'skill',rarity:'common',icon:'moon',target:'self',block:6,dex:1,up:{block:9,dex:2}},
  second_wind: {name:'Second Wind',cost:1,type:'skill',rarity:'common',icon:'wind',target:'self',block:5,heal:3,up:{block:7,heal:5}},
  sunder:      {name:'Sunder',cost:2,type:'attack',rarity:'uncommon',icon:'bolt',target:'enemy',dmg:16,up:{dmg:22}},
  uppercut:    {name:'Uppercut',cost:2,type:'attack',rarity:'uncommon',icon:'anvil',target:'enemy',dmg:13,weak:1,vuln:1,up:{dmg:13,weak:2,vuln:2}},
  whirlwind:   {name:'Whirlwind',cost:2,type:'attack',rarity:'uncommon',icon:'wind',target:'all',dmg:5,hits:2,up:{dmg:7}},
  rampage:     {name:'Rampage',cost:1,type:'attack',rarity:'uncommon',icon:'flame',target:'enemy',dmg:8,special:'rampage',up:{dmg:8}},
  searing:     {name:'Searing Blow',cost:2,type:'attack',rarity:'uncommon',icon:'flame',target:'enemy',dmg:16,up:{dmg:24}},
  terror:      {name:'Terror',cost:1,type:'skill',rarity:'uncommon',icon:'skull',target:'enemy',vuln:3,up:{vuln:4}},
  inflame:     {name:'Inflame',cost:1,type:'power',rarity:'uncommon',icon:'flame',target:'self',power:{strength:2},up:{power:{strength:3}}},
  footwork:    {name:'Footwork',cost:1,type:'power',rarity:'uncommon',icon:'wind',target:'self',power:{dexterity:2},up:{power:{dexterity:3}}},
  metallicize: {name:'Metallicize',cost:1,type:'power',rarity:'uncommon',icon:'shield',target:'self',power:{metallicize:3},up:{power:{metallicize:4}}},
  noxious:     {name:'Noxious Fumes',cost:1,type:'power',rarity:'uncommon',icon:'drop',target:'self',power:{noxious:2},up:{power:{noxious:3}}},
  catalyst:    {name:'Catalyst',cost:1,type:'skill',rarity:'uncommon',icon:'gem',target:'enemy',special:'catalyst',exhaust:true,up:{special:'catalyst2'}},
  adrenaline:  {name:'Adrenaline',cost:0,type:'skill',rarity:'uncommon',icon:'bolt',target:'self',energy:1,draw:2,exhaust:true,up:{energy:2}},
  bloodletting:{name:'Bloodletting',cost:0,type:'skill',rarity:'uncommon',icon:'heart',target:'self',special:'bloodletting',up:{special:'bloodletting2'}},
  thorns:      {name:'Caltrops',cost:1,type:'power',rarity:'uncommon',icon:'thorn',target:'self',power:{thorns:3},up:{power:{thorns:5}}},
  regen:       {name:'Ember Heart',cost:1,type:'power',rarity:'uncommon',icon:'heart',target:'self',power:{regen:3},up:{power:{regen:4}}},
  bludgeon:    {name:'Bludgeon',cost:3,type:'attack',rarity:'rare',icon:'anvil',target:'enemy',dmg:32,up:{dmg:42}},
  immolate:    {name:'Immolate',cost:2,type:'attack',rarity:'rare',icon:'flame',target:'all',dmg:21,special:'immolate',up:{dmg:28}},
  demon_form:  {name:'Demon Form',cost:3,type:'power',rarity:'rare',icon:'skull',target:'self',power:{demon:2},up:{power:{demon:3}}},
  barricade:   {name:'Barricade',cost:3,type:'power',rarity:'rare',icon:'shield',target:'self',power:{barricade:1},up:{cost:2}},
  limit_break: {name:'Limit Break',cost:1,type:'skill',rarity:'rare',icon:'star',target:'self',special:'limitbreak',exhaust:true,up:{exhaust:false}},
  reaper:      {name:'Reaper',cost:2,type:'attack',rarity:'rare',icon:'moon',target:'all',dmg:5,special:'reaper',exhaust:true,up:{dmg:7}},
  feed:        {name:'Feed',cost:1,type:'attack',rarity:'rare',icon:'fang',target:'enemy',dmg:10,special:'feed',exhaust:true,up:{dmg:12}},
  offering:    {name:'Offering',cost:0,type:'skill',rarity:'rare',icon:'heart',target:'self',special:'offering',energy:2,draw:3,exhaust:true,up:{draw:5}},
  corruption:  {name:'Pyre Song',cost:2,type:'power',rarity:'rare',icon:'bell',target:'self',power:{pyre:1},up:{cost:1}},
  burn:        {name:'Burn',cost:99,type:'curse',rarity:'curse',icon:'flame',target:'self',special:'burncard'},
  wound:       {name:'Wound',cost:99,type:'curse',rarity:'curse',icon:'heart',target:'self'},
};
function cardDef(inst){ const d=CARDS[inst.id]; return inst.up&&d.up?Object.assign({},d,d.up):d; }
function cardText(inst){
  const d=cardDef(inst), parts=[];
  if(inst.id==='burn') return 'Unplayable. At end of turn, take <b>2</b> damage.';
  if(inst.id==='wound') return 'Unplayable.';
  if(d.dmg) parts.push(`Deal <b>${d.dmg}</b> damage${d.hits>1?` <b>${d.hits}</b> times`:''}${d.target==='all'?' to ALL enemies':''}.`);
  if(d.block) parts.push(`Gain <b>${d.block}</b> Block.`);
  if(d.poison) parts.push(`Apply <b>${d.poison}</b> ${d.poisonName||'Poison'}.`);
  if(d.vuln) parts.push(`Apply <b>${d.vuln}</b> Vulnerable${d.target==='all'?' to ALL':''}.`);
  if(d.weak) parts.push(`Apply <b>${d.weak}</b> Weak${d.target==='all'?' to ALL':''}.`);
  if(d.str) parts.push(`Gain <b>${d.str}</b> Strength.`);
  if(d.dex) parts.push(`Gain <b>${d.dex}</b> Dexterity.`);
  if(d.energy) parts.push(`Gain <b>${d.energy}</b> Energy.`);
  if(d.draw) parts.push(`Draw <b>${d.draw}</b> card${d.draw>1?'s':''}.`);
  if(d.heal) parts.push(`Heal <b>${d.heal}</b> HP.`);
  if(d.power) for(const [k,v] of Object.entries(d.power)) parts.push(POWER_TEXT[k](v));
  if(d.special) parts.push(SPECIAL_TEXT[d.special]||'');
  if(d.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
const POWER_TEXT = {
  strength:v=>`Gain <b>${v}</b> Strength.`,
  dexterity:v=>`Gain <b>${v}</b> Dexterity.`,
  metallicize:v=>`At end of your turn, gain <b>${v}</b> Block.`,
  noxious:v=>`At start of your turn, apply <b>${v}</b> Poison to ALL enemies.`,
  thorns:v=>`When attacked, deal <b>${v}</b> damage back.`,
  regen:v=>`At end of your turn, heal <b>${v}</b> HP.`,
  demon:v=>`At start of your turn, gain <b>${v}</b> Strength.`,
  barricade:()=>`Block is not removed at start of your turn.`,
  pyre:()=>`Your Skills cost <b>0</b>. Whenever you play a Skill, Exhaust it.`,
};
const SPECIAL_TEXT = {
  rampage:'Every time this is played this combat, its damage increases by <b>5</b>.',
  catalyst:'Double the enemy\'s Poison.',
  catalyst2:'<b>Triple</b> the enemy\'s Poison.',
  bloodletting:'Lose <b>3</b> HP. Gain <b>2</b> Energy.',
  bloodletting2:'Lose <b>3</b> HP. Gain <b>3</b> Energy.',
  immolate:'Add a <b>Burn</b> into your discard pile.',
  limitbreak:'Double your Strength.',
  reaper:'Heal HP equal to unblocked damage dealt.',
  feed:'If this kills an enemy, raise your Max HP by <b>3</b>.',
  offering:'Lose <b>6</b> HP.',
  burncard:'',
};
const REWARD_POOL = Object.keys(CARDS).filter(id=>['common','uncommon','rare'].includes(CARDS[id].rarity));

/* ---------------- relics ---------------- */
const RELICS = {
  burning_blood:{name:'Burning Blood',icon:'🩸',text:'At end of combat, heal 6 HP.'},
  anchor:{name:'Anchor',icon:'⚓',text:'Start each combat with 10 Block.'},
  vajra:{name:'Vajra',icon:'⚡',text:'Start each combat with 1 Strength.'},
  smooth_stone:{name:'Oddly Smooth Stone',icon:'🪨',text:'Start each combat with 1 Dexterity.'},
  marbles:{name:'Bag of Marbles',icon:'🔮',text:'At start of combat, apply 1 Vulnerable to ALL enemies.'},
  lantern:{name:'Lantern',icon:'🏮',text:'Gain 1 Energy on your first turn of each combat.'},
  strawberry:{name:'Strawberry',icon:'🍓',text:'Raise Max HP by 7 on pickup.'},
  hourglass:{name:'Mercury Hourglass',icon:'⏳',text:'At start of your turn, deal 3 damage to ALL enemies.'},
  bronze_scales:{name:'Bronze Scales',icon:'🐉',text:'Start each combat with 3 Thorns.'},
  blood_vial:{name:'Blood Vial',icon:'🧪',text:'At start of combat, heal 2 HP.'},
  gremlin_horn:{name:'Gremlin Horn',icon:'📯',text:'Whenever an enemy dies, gain 1 Energy and draw 1 card.'},
  toxic_egg:{name:'Toxic Egg',icon:'🥚',text:'Card rewards are Upgraded.'},
  happy_flower:{name:'Happy Flower',icon:'🌼',text:'Every 3 turns, gain 1 Energy.'},
  horn_cleat:{name:'Horn Cleat',icon:'🛡️',text:'Gain 14 Block on turn 2 of each combat.'},
  pen_nib:{name:'Pen Nib',icon:'🖋️',text:'Every 10th Attack you play deals double damage.'},
  meat:{name:'Meat on the Bone',icon:'🍖',text:'If you end combat at or below half HP, heal 12 HP.'},
};
const RELIC_POOL = Object.keys(RELICS).filter(id=>id!=='burning_blood');

/* ---------------- enemies ----------------
   moves: array cycled (with optional `w` weights + `once`).
   intent kinds: atk (dmg x hits), def (block), buff (str/ritual),
   debuff (weak/vuln/frail on player), summon, heal.            */
const ENEMIES = {
  slime:{name:'Ash Slime',sprite:'slime',hp:[28,34],moves:[
    {kind:'atk',dmg:7},{kind:'debuff',weak:1,label:'Slimy Spit'},{kind:'atk',dmg:10}]},
  cultist:{name:'Ember Cultist',sprite:'cultist',hp:[48,54],moves:[
    {kind:'buff',ritual:3,label:'Incantation',once:true},{kind:'atk',dmg:6}]},
  jaw:{name:'Jaw Worm',sprite:'jaw',hp:[40,46],moves:[
    {kind:'atk',dmg:11},{kind:'buff',str:3,block:5,label:'Bellow'},{kind:'atk',dmg:7,block:5}]},
  bat:{name:'Cinder Bat',sprite:'bat',hp:[22,27],moves:[
    {kind:'atk',dmg:5,hits:2},{kind:'atk',dmg:9}]},
  spider:{name:'Widow of Ash',sprite:'spider',hp:[52,60],moves:[
    {kind:'debuff',weak:2,label:'Webbing'},{kind:'atk',dmg:8,poison:2},{kind:'atk',dmg:13}]},
  imp:{name:'Pyre Imp',sprite:'imp',hp:[36,42],moves:[
    {kind:'atk',dmg:6,burn:1},{kind:'buff',str:2,label:'Stoke'},{kind:'atk',dmg:9}]},
  knight:{name:'Hollow Knight',sprite:'knight',hp:[86,96],elite:true,moves:[
    {kind:'atk',dmg:12},{kind:'def',block:14,label:'Raise Shield'},{kind:'atk',dmg:6,hits:2},{kind:'buff',str:2,label:'Oath'}]},
  wraith:{name:'Pale Wraith',sprite:'wraith',hp:[74,84],elite:true,moves:[
    {kind:'debuff',vuln:2,label:'Grave Chill'},{kind:'atk',dmg:14},{kind:'atk',dmg:5,hits:3}]},
  golem:{name:'Ember Golem',sprite:'golem',hp:[98,110],elite:true,moves:[
    {kind:'atk',dmg:15},{kind:'def',block:18,label:'Harden'},{kind:'atk',dmg:9,burn:2}]},
  king:{name:'The Hollow King',sprite:'king',hp:[210,210],boss:true,moves:[
    {kind:'atk',dmg:14},{kind:'debuff',vuln:2,weak:1,label:'Royal Decree'},
    {kind:'atk',dmg:7,hits:3},{kind:'buff',str:3,block:12,label:'Ashen Crown'},
    {kind:'atk',dmg:20}]},
};
const ENCOUNTERS = {
  easy:[['slime'],['cultist'],['jaw'],['bat','bat'],['imp']],
  mid:[['slime','imp'],['spider'],['jaw','bat'],['cultist','slime'],['imp','imp'],['spider','bat']],
  hard:[['knight'],['wraith'],['golem'],['spider','imp'],['knight','bat']],
  elite:[['knight'],['wraith'],['golem']],
  boss:[['king']],
};

/* ---------------- events ---------------- */
const EVENTS = [
  {title:'The Shrine of Embers',icon:'flame',
   text:'A shrine of black glass breathes warm air. Offerings of teeth and coins ring its base. Something inside is listening.',
   choices:[
     {label:'Pray for strength',sub:'Gain a random Relic. Lose 8 HP.',fn:G=>{G.hp-=8; gainRelic(pickRelic());}},
     {label:'Meditate',sub:'Upgrade a random card in your deck.',fn:G=>{upgradeRandom();}},
     {label:'Leave',sub:'Nothing happens.',fn:()=>{}}]},
  {title:'A Merchant of Teeth',icon:'fang',
   text:'"Teeth for gold, gold for teeth," grins the merchant, whose own smile is mostly gold. "Or perhaps... a card you no longer love?"',
   choices:[
     {label:'Sell a tooth',sub:'Lose 6 HP. Gain 90 Gold.',fn:G=>{G.hp-=6; G.gold+=90;}},
     {label:'Trade a card',sub:'Remove a random card. Gain 50 Gold.',fn:G=>{removeRandom(); G.gold+=50;}},
     {label:'Decline',sub:'Keep your teeth.',fn:()=>{}}]},
  {title:'The Weeping Fountain',icon:'drop',
   text:'Clear water runs uphill here, weeping from a statue of a queen no one remembers. It smells of rain and old promises.',
   choices:[
     {label:'Drink deep',sub:'Heal 25 HP. Add a Wound to your deck.',fn:G=>{heal(25); G.deck.push(mkCard('wound'));}},
     {label:'Fill your flask',sub:'Heal 10 HP.',fn:G=>{heal(10);}},
     {label:'Wash your blade',sub:'Upgrade a random Attack.',fn:G=>{upgradeRandom('attack');}}]},
  {title:'A Game of Bones',icon:'skull',
   text:'Three skeletons sit around a dice cup, frozen mid-laugh. The dice are warm. The pot holds a small fortune in old coins.',
   choices:[
     {label:'Roll the bones',sub:'50%: gain 120 Gold. 50%: lose 10 HP.',fn:G=>{ if(rng()<0.5){G.gold+=120; toast('The bones favor you: +120 Gold');} else {G.hp-=10; toast('Snake eyes. The skeletons laugh. -10 HP');} }},
     {label:'Take a skull',sub:'Gain a random Relic. Add a Burn to your deck.',fn:G=>{gainRelic(pickRelic()); G.deck.push(mkCard('burn'));}},
     {label:'Walk away',sub:'The dead keep their game.',fn:()=>{}}]},
  {title:'The Forge Below',icon:'anvil',
   text:'An anvil the size of a house, still glowing. A hammer waits beside it, sized for hands like yours. The forge asks only for effort.',
   choices:[
     {label:'Forge your deck',sub:'Upgrade 2 random cards. Lose 5 HP.',fn:G=>{G.hp-=5; upgradeRandom(); upgradeRandom();}},
     {label:'Temper your body',sub:'Raise Max HP by 8.',fn:G=>{G.maxHp+=8; heal(8);}},
     {label:'Rest by the warmth',sub:'Heal 12 HP.',fn:G=>{heal(12);}}]},
  {title:'Whispers in the Wall',icon:'eye',
   text:'Behind the bricks, something whispers your name and offers knowledge: the shape of every trap above, the price of every door.',
   choices:[
     {label:'Listen',sub:'Gain 2 random cards. Lose 7 HP.',fn:G=>{G.hp-=7; G.deck.push(mkCard(randomCardId())); G.deck.push(mkCard(randomCardId()));}},
     {label:'Answer back',sub:'Gain 1 Strength permanently? No — gain a Relic, add a Wound.',fn:G=>{gainRelic(pickRelic()); G.deck.push(mkCard('wound'));}},
     {label:'Cover your ears',sub:'Heal 6 HP from the silence.',fn:G=>{heal(6);}}]},
];

/* ---------------- game state ---------------- */
let uidSeq = 1;
const mkCard = id => ({id, up:false, uid:uidSeq++});
let G = null;   // run state
let C = null;   // combat state

function newRun(seed){
  rng = mulberry32(seed);
  G = {
    seed, hp:75, maxHp:75, gold:99, floor:0,
    deck:['strike','strike','strike','strike','strike','defend','defend','defend','defend','bash'].map(mkCard),
    relics:['burning_blood'], map:null, pos:null, // pos = node id
    stats:{kills:0, cardsPlayed:0, dmgDealt:0, floorsClimbed:0},
    screen:'title', over:false,
  };
  G.map = genMap();
  return G;
}
function hasRelic(id){ return G.relics.includes(id); }
function heal(n){ G.hp = clamp(G.hp+n, 0, G.maxHp); }
function gainRelic(id){
  if(!id) return;
  G.relics.push(id);
  if(id==='strawberry'){ G.maxHp+=7; heal(7); }
  toast(`Relic gained: ${RELICS[id].icon} ${RELICS[id].name}`);
}
function pickRelic(){
  const pool = RELIC_POOL.filter(id=>!G.relics.includes(id));
  return pool.length? pick(pool) : null;
}
function randomCardId(rareBoost=0){
  const r = rng();
  const rarity = r < 0.06+rareBoost ? 'rare' : r < 0.38+rareBoost ? 'uncommon' : 'common';
  return pick(REWARD_POOL.filter(id=>CARDS[id].rarity===rarity));
}
function upgradeRandom(type){
  const pool = G.deck.filter(c=>!c.up && CARDS[c.id].type!=='curse' && (!type || CARDS[c.id].type===type));
  if(pool.length){ const c=pick(pool); c.up=true; toast(`Upgraded: ${CARDS[c.id].name}+`); }
}
function removeRandom(){
  const pool = G.deck.filter(c=>CARDS[c.id].type!=='curse');
  if(pool.length>5){ const c=pick(pool); G.deck.splice(G.deck.indexOf(c),1); toast(`Removed: ${CARDS[c.id].name}`); }
}

/* ---------------- map ----------------
   15 floors, branching columns. Floor 14 = boss. Node types:
   battle, elite, rest, shop, event, treasure, boss.          */
function genMap(){
  const FLOORS = 15, nodes = [], byFloor = [];
  for(let f=0; f<FLOORS; f++){
    const count = f===FLOORS-1 ? 1 : f===0 ? 3 : ri(2,4);
    const row = [];
    for(let i=0;i<count;i++){
      let type;
      if(f===FLOORS-1) type='boss';
      else if(f===FLOORS-2) type='rest';
      else if(f===0) type='battle';
      else if(f===7) type = i===0 ? 'treasure' : pick(['battle','event','shop']);
      else {
        const r=rng();
        type = r<0.42?'battle': r<0.56?'event': r<0.68?'elite': r<0.80?'rest': r<0.92?'shop':'treasure';
        if(f<3 && type==='elite') type='battle';
      }
      const node = {id:`${f}-${i}`, floor:f, col:i, cols:count, type, next:[], done:false};
      row.push(node); nodes.push(node);
    }
    byFloor.push(row);
  }
  for(let f=0; f<FLOORS-1; f++){
    const cur=byFloor[f], nxt=byFloor[f+1];
    for(const n of cur){
      const ideal = nxt.length===1 ? 0 : Math.round(n.col*(nxt.length-1)/Math.max(1,cur.length-1));
      const targets = new Set([clamp(ideal,0,nxt.length-1)]);
      if(rng()<0.55) targets.add(clamp(ideal+(rng()<0.5?-1:1),0,nxt.length-1));
      n.next=[...targets].map(i=>nxt[i].id);
    }
    // ensure every next node is reachable
    for(const m of nxt){
      if(!cur.some(n=>n.next.includes(m.id))){
        const from = cur.reduce((a,b)=> Math.abs(b.col/(cur.length)-m.col/(nxt.length)) < Math.abs(a.col/(cur.length)-m.col/(nxt.length)) ? b : a);
        from.next.push(m.id);
      }
    }
  }
  return {nodes, byFloor, floors:FLOORS};
}
const nodeById = id => G.map.nodes.find(n=>n.id===id);
function availableNodes(){
  if(!G.pos) return G.map.byFloor[0];
  return nodeById(G.pos).next.map(nodeById);
}

/* ---------------- combat ---------------- */
function startCombat(kind){
  const floor = G.floor;
  let group;
  if(kind==='boss') group = ENCOUNTERS.boss[0];
  else if(kind==='elite') group = pick(ENCOUNTERS.elite);
  else group = pick(floor<=2 ? ENCOUNTERS.easy : floor<=8 ? ENCOUNTERS.mid : ENCOUNTERS.hard);
  C = {
    kind, turn:0, energy:3, maxEnergy:3, block:0,
    drawPile: shuffle(G.deck.map(c=>({...c}))), hand:[], discard:[], exhaustPile:[],
    pStatus:{}, enemies:[], selected:null, log:[], over:false, attacksPlayed:0,
    rampageBonus:{},
  };
  C.enemies = group.map(id=>{
    const d=ENEMIES[id];
    const hp = ri(d.hp[0], d.hp[1]) + (kind!=='boss' ? Math.floor(floor*0.5) : 0);
    return {id, name:d.name, sprite:d.sprite, hp, maxHp:hp, block:0, status:{},
            moveIdx:0, intent:null, dead:false, elite:!!d.elite, boss:!!d.boss, uid:uidSeq++};
  });
  // relic combat-start hooks
  if(hasRelic('anchor')) C.block += 10;
  if(hasRelic('vajra')) addStatus(C.pStatus,'strength',1);
  if(hasRelic('smooth_stone')) addStatus(C.pStatus,'dexterity',1);
  if(hasRelic('bronze_scales')) addStatus(C.pStatus,'thorns',3);
  if(hasRelic('blood_vial')) heal(2);
  if(hasRelic('marbles')) C.enemies.forEach(e=>addStatus(e.status,'vulnerable',1));
  for(const e of C.enemies) rollIntent(e);
  log(kind==='boss' ? 'The Hollow King rises from his throne of ash.' :
      kind==='elite' ? 'A powerful foe blocks the way!' : 'Enemies approach!');
  G.screen='combat';
  startPlayerTurn(true);
}
function addStatus(st,k,v){ st[k]=(st[k]||0)+v; if(st[k]===0) delete st[k]; }
function log(msg){ C.log.push(msg); if(C.log.length>6) C.log.shift(); }

function rollIntent(e){
  const moves = ENEMIES[e.id].moves;
  let m = moves[e.moveIdx % moves.length];
  e.moveIdx++;
  if(m.once && e.moveIdx>1) m = moves[1 % moves.length];
  e.intent = {...m};
  // boss enrage under half HP
  if(e.boss && e.hp <= e.maxHp/2 && !e.enraged){
    e.enraged=true; addStatus(e.status,'strength',3);
    log('The Hollow King\'s crown ignites! +3 Strength.');
  }
}
function intentText(e){
  const m=e.intent, str=e.status.strength||0;
  if(m.kind==='atk'){
    let d=m.dmg+str; if(C.pStatus.vulnerable) d=Math.floor(d*1.5);
    if(e.status.weak) d=Math.floor(d*0.75);
    return `⚔ ${d}${m.hits>1?`×${m.hits}`:''}`;
  }
  if(m.kind==='def') return `🛡 ${m.block}`;
  if(m.kind==='buff') return '✦ Buff';
  if(m.kind==='debuff') return '☠ Debuff';
  return '?';
}
function intentTitle(e){
  const m=e.intent;
  if(m.kind==='atk') return `Intends to attack for ${m.dmg+(e.status.strength||0)}${m.hits>1?` x ${m.hits}`:''} damage${m.burn?` and add ${m.burn} Burn to your discard`:''}${m.poison?` and apply ${m.poison} Poison`:''}.`;
  if(m.kind==='def') return `Intends to gain ${m.block} Block.`;
  if(m.kind==='buff') return `Intends to buff itself${m.ritual?` (Ritual ${m.ritual}: gains Strength each turn)`:''}${m.str?` (+${m.str} Strength)`:''}${m.block?` and gain ${m.block} Block`:''}.`;
  if(m.kind==='debuff') return `Intends to debuff you${m.weak?` (${m.weak} Weak)`:''}${m.vuln?` (${m.vuln} Vulnerable)`:''}.`;
  return '';
}

function drawCards(n){
  for(let i=0;i<n;i++){
    if(C.drawPile.length===0){
      if(C.discard.length===0) break;
      C.drawPile = shuffle(C.discard); C.discard=[];
      log('Shuffled discard into draw pile.');
    }
    if(C.hand.length>=10) break;
    C.hand.push(C.drawPile.pop());
  }
}
function startPlayerTurn(first=false){
  C.turn++;
  if(!first || C.turn>1){
    if(!C.pStatus.barricade) C.block = 0;
  }
  C.energy = C.maxEnergy;
  if(C.turn===1 && hasRelic('lantern')) C.energy += 1;
  if(C.turn===2 && hasRelic('horn_cleat')) C.block += 14;
  if(hasRelic('happy_flower') && C.turn%3===0) C.energy += 1;
  if(C.pStatus.demon) addStatus(C.pStatus,'strength',C.pStatus.demon);
  if(C.pStatus.noxious) for(const e of aliveEnemies()){ addStatus(e.status,'poison',C.pStatus.noxious); }
  if(hasRelic('hourglass')) for(const e of aliveEnemies()) damageEnemy(e,3,{silent:true});
  if(checkCombatEnd()) return;
  drawCards(5);
  C.selected=null;
  render();
}
const aliveEnemies = ()=> C.enemies.filter(e=>!e.dead);

function damageEnemy(e, amount, opts={}){
  if(e.dead) return 0;
  let dmg = amount;
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg;
  G.stats.dmgDealt += dmg;
  if(!opts.silent) floatText(e, dmg>0?`-${dmg}`:'Blocked', dmg>0?'hurt':'blockn');
  if(e.hp<=0 && !e.dead){
    e.dead=true; e.hp=0; G.stats.kills++;
    log(`${e.name} is destroyed!`);
    if(hasRelic('gremlin_horn') && !C.over){ C.energy+=1; drawCards(1); }
  }
  return dmg;
}
function damagePlayer(amount, source){
  let dmg = amount;
  const blocked = Math.min(C.block, dmg);
  C.block -= blocked; dmg -= blocked;
  if(dmg>0){
    G.hp -= dmg;
    floatText('hero', `-${dmg}`, 'hurt');
    shakeEl('hero');
    if(source && C.pStatus.thorns) damageEnemy(source, C.pStatus.thorns);
  } else if(amount>0){
    floatText('hero','Blocked','blockn');
  }
  return dmg;
}
function attackDamage(base, target){
  let d = base + (C.pStatus.strength||0);
  if(C.pStatus.weak) d = Math.floor(d*0.75);
  if(target && target.status.vulnerable) d = Math.floor(d*1.5);
  return Math.max(0,d);
}

function cardCost(inst){
  const d=cardDef(inst);
  if(C && C.pStatus.pyre && d.type==='skill') return 0;
  return d.cost;
}
function canPlay(inst){
  const d=cardDef(inst);
  return !C.over && d.type!=='curse' && cardCost(inst) <= C.energy;
}
function playCard(inst, target){
  const d=cardDef(inst);
  if(!canPlay(inst)) return false;
  if(d.target==='enemy' && (!target || target.dead)) return false;
  C.energy -= cardCost(inst);
  C.hand = C.hand.filter(c=>c.uid!==inst.uid);
  G.stats.cardsPlayed++;
  const targets = d.target==='all' ? aliveEnemies() : d.target==='enemy' ? [target] : [];
  let totalUnblocked=0, killedAny=false;
  if(d.type==='attack'){
    C.attacksPlayed++;
    const double = hasRelic('pen_nib') && C.attacksPlayed%10===0;
    if(double) log('Pen Nib: double damage!');
    lungeEl('hero');
    for(const t of targets){
      const hits=d.hits||1;
      for(let h=0;h<hits;h++){
        let base=d.dmg + (d.special==='rampage' ? (C.rampageBonus[inst.uid]||0) : 0);
        let dealt=damageEnemy(t, attackDamage(base,t)*(double?2:1));
        totalUnblocked+=dealt;
        if(t.dead) killedAny=true;
        if(t.dead) break;
      }
      if(d.poison) addStatus(t.status,'poison',d.poison);
      if(d.vuln) addStatus(t.status,'vulnerable',d.vuln);
      if(d.weak) addStatus(t.status,'weak',d.weak);
    }
    if(d.special==='rampage') C.rampageBonus[inst.uid]=(C.rampageBonus[inst.uid]||0)+5;
    if(d.special==='reaper' && totalUnblocked>0){ heal(totalUnblocked); floatText('hero',`+${totalUnblocked}`,'heal'); }
    if(d.special==='feed' && killedAny){ G.maxHp+=3; heal(3); toast('Feed: Max HP +3'); }
    if(d.special==='immolate') C.discard.push(mkCard('burn'));
  } else {
    if(d.target==='enemy' && target){
      if(d.poison) addStatus(target.status,'poison',d.poison);
      if(d.vuln) addStatus(target.status,'vulnerable',d.vuln);
      if(d.weak) addStatus(target.status,'weak',d.weak);
      if(d.special==='catalyst' && target.status.poison) target.status.poison*=2;
      if(d.special==='catalyst2' && target.status.poison) target.status.poison*=3;
    }
    if(d.target==='all') for(const t of targets){
      if(d.weak) addStatus(t.status,'weak',d.weak);
      if(d.vuln) addStatus(t.status,'vulnerable',d.vuln);
      if(d.poison) addStatus(t.status,'poison',d.poison);
    }
  }
  if(d.block) C.block += d.block + (C.pStatus.dexterity||0);
  if(d.str) addStatus(C.pStatus,'strength',d.str);
  if(d.dex) addStatus(C.pStatus,'dexterity',d.dex);
  if(d.energy) C.energy += d.energy;
  if(d.heal){ heal(d.heal); floatText('hero',`+${d.heal}`,'heal'); }
  if(d.power) for(const [k,v] of Object.entries(d.power)) addStatus(C.pStatus,k,v);
  if(d.special==='bloodletting'){ G.hp-=3; C.energy+=2; }
  if(d.special==='bloodletting2'){ G.hp-=3; C.energy+=3; }
  if(d.special==='offering'){ G.hp-=6; }
  if(d.special==='limitbreak' && C.pStatus.strength) C.pStatus.strength*=2;
  if(d.draw) drawCards(d.draw);
  const exhausts = d.exhaust || d.type==='power' || (C.pStatus.pyre && d.type==='skill');
  (exhausts ? C.exhaustPile : C.discard).push(inst);
  C.selected=null;
  if(G.hp<=0){ gameOver(false); return true; }
  if(checkCombatEnd()) return true;
  render();
  return true;
}

function endTurn(){
  if(C.over) return;
  // end-of-turn player effects
  if(C.pStatus.metallicize) C.block += C.pStatus.metallicize;
  if(C.pStatus.regen) heal(C.pStatus.regen);
  for(const c of [...C.hand]) if(c.id==='burn'){ G.hp-=2; floatText('hero','-2 🔥','hurt'); }
  C.discard.push(...C.hand); C.hand=[];
  C.selected=null;
  if(G.hp<=0){ gameOver(false); return; }
  render();
  // enemy phase, staggered for readability
  const foes = aliveEnemies();
  let i=0;
  const step=()=>{
    if(G.hp<=0){ gameOver(false); return; }
    if(i>=foes.length){ finishEnemyPhase(); return; }
    const e=foes[i++];
    if(!e.dead) enemyAct(e);
    render();
    if(checkCombatEnd()) return;
    setTimeout(step, 420);
  };
  setTimeout(step, 380);
}
function enemyAct(e){
  // poison ticks at start of enemy turn
  if(e.status.poison){
    e.hp -= e.status.poison;
    floatText(e, `-${e.status.poison} ☠`, 'hurt');
    e.status.poison--; if(e.status.poison<=0) delete e.status.poison;
    if(e.hp<=0){ e.dead=true; e.hp=0; G.stats.kills++; log(`${e.name} succumbs to poison!`); return; }
  }
  if(e.status.ritual) addStatus(e.status,'strength',e.status.ritual);
  e.block = 0;
  const m=e.intent;
  if(m.kind==='atk'){
    lungeEl(e);
    const hits=m.hits||1;
    for(let h=0;h<hits;h++){
      let d=m.dmg+(e.status.strength||0);
      if(e.status.weak) d=Math.floor(d*0.75);
      if(C.pStatus.vulnerable) d=Math.floor(d*1.5);
      damagePlayer(Math.max(0,d), e);
      if(G.hp<=0 || e.dead) break;
    }
    if(m.burn) for(let b=0;b<m.burn;b++) C.discard.push(mkCard('burn'));
    if(m.poison) addStatus(C.pStatus,'poison',m.poison);
    log(`${e.name} attacks!`);
  } else if(m.kind==='def'){
    e.block += m.block; log(`${e.name} raises its guard.`);
  } else if(m.kind==='buff'){
    if(m.str) addStatus(e.status,'strength',m.str);
    if(m.ritual) addStatus(e.status,'ritual',m.ritual);
    if(m.block) e.block += m.block;
    log(`${e.name}: ${m.label||'buffs itself'}.`);
  } else if(m.kind==='debuff'){
    if(m.weak) addStatus(C.pStatus,'weak',m.weak);
    if(m.vuln) addStatus(C.pStatus,'vulnerable',m.vuln);
    log(`${e.name}: ${m.label||'curses you'}!`);
  }
  rollIntent(e);
}
function finishEnemyPhase(){
  // player poison ticks, statuses decay
  if(C.pStatus.poison){
    G.hp -= C.pStatus.poison;
    floatText('hero',`-${C.pStatus.poison} ☠`,'hurt');
    C.pStatus.poison--; if(C.pStatus.poison<=0) delete C.pStatus.poison;
    if(G.hp<=0){ gameOver(false); return; }
  }
  for(const st of [C.pStatus, ...C.enemies.map(e=>e.status)]){
    for(const k of ['vulnerable','weak']){
      if(st[k]){ st[k]--; if(st[k]<=0) delete st[k]; }
    }
  }
  startPlayerTurn();
}
function checkCombatEnd(){
  if(C.over) return true;
  if(G.hp<=0){ gameOver(false); return true; }
  if(aliveEnemies().length===0){
    C.over=true;
    setTimeout(combatVictory, 650);
    render();
    return true;
  }
  return false;
}
function combatVictory(){
  const kind=C.kind;
  if(hasRelic('burning_blood')) heal(6);
  if(hasRelic('meat') && G.hp<=G.maxHp/2) heal(12);
  if(kind==='boss'){ gameOver(true); return; }
  const goldGain = kind==='elite' ? ri(28,42) : ri(12,24);
  G.gold += goldGain;
  const rewards = [0,1,2].map(()=>{ const c=mkCard(randomCardId(kind==='elite'?0.08:0)); if(hasRelic('toxic_egg')) c.up=true; return c; });
  G.pendingReward = {gold:goldGain, cards:rewards, relic: kind==='elite' ? pickRelic() : null};
  if(G.pendingReward.relic) gainRelic(G.pendingReward.relic);
  G.screen='reward';
  render();
}
function gameOver(won){
  G.over=true; G.won=won; G.screen= won?'victory':'defeat';
  render();
}

/* ---------------- rendering helpers ---------------- */
const $ = sel => document.querySelector(sel);
const esc = s => String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let toastTimer=null;
function toast(msg){
  const t=$('#toast'); t.textContent=msg; t.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.add('hidden'), 2600);
}
function floatText(who, text, cls=''){
  const el = who==='hero' ? $('#hero-fig') : document.querySelector(`[data-euid="${who.uid}"]`);
  if(!el) return;
  const s=document.createElement('div');
  s.className='float-num '+cls; s.textContent=text;
  s.style.left=(38+Math.random()*24)+'%';
  el.appendChild(s); setTimeout(()=>s.remove(), 1050);
}
function shakeEl(who){
  const el = who==='hero' ? $('#hero-fig') : document.querySelector(`[data-euid="${who.uid}"]`);
  if(!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
}
function lungeEl(who){
  const el = who==='hero' ? $('#hero-fig') : document.querySelector(`[data-euid="${who.uid}"]`);
  if(!el) return;
  const cls = who==='hero' ? 'lunge' : 'lungeL';
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
}
const STATUS_META = {
  strength:['💪','good','Strength: attacks deal +N damage'],
  dexterity:['🌀','good','Dexterity: Block cards give +N Block'],
  vulnerable:['💔','bad','Vulnerable: takes 50% more attack damage'],
  weak:['😖','bad','Weak: attacks deal 25% less damage'],
  poison:['☠','bad','Poison: loses N HP at start of its turn, then decreases by 1'],
  ritual:['🕯','bad','Ritual: gains N Strength at start of its turn'],
  thorns:['🌵','good','Thorns: attackers take N damage'],
  metallicize:['⚙','good','Metallicize: gain N Block at end of turn'],
  noxious:['🧪','good','Noxious Fumes: apply N Poison to all enemies each turn'],
  regen:['💚','good','Regen: heal N HP at end of turn'],
  demon:['😈','good','Demon Form: gain N Strength each turn'],
  barricade:['🏰','good','Barricade: Block persists between turns'],
  pyre:['🔥','good','Pyre Song: Skills cost 0 and Exhaust'],
};
function statusChips(st){
  return Object.entries(st).filter(([,v])=>v).map(([k,v])=>{
    const m=STATUS_META[k]||['✦','',k];
    return `<span class="status ${m[1]}" title="${esc(m[2].replace('N',v))}">${m[0]} ${v}</span>`;
  }).join('');
}
function cardHTML(inst, opts={}){
  const d=cardDef(inst);
  const playable = opts.inHand ? canPlay(inst) : true;
  const sel = C && C.selected===inst.uid;
  return `<div class="card r-${d.rarity} ${opts.static?'static':''} ${opts.pickable?'pickable':''} ${!playable?'unplayable':''} ${sel?'selected':''}"
      data-card="${inst.uid}" ${opts.onclick?`onclick="${opts.onclick}"`:''}>
    ${d.type!=='curse'?`<div class="cost">${opts.inHand?cardCost(inst):d.cost}</div>`:''}
    <div class="cname">${esc(d.name)}${inst.up?'+':''}</div>
    <div class="art">${icon(d.icon)}</div>
    <div class="ctype">${d.type} · ${d.rarity}</div>
    <div class="ctext">${cardText(inst)}</div>
    ${opts.key?`<div class="key">[${opts.key}]</div>`:''}
  </div>`;
}
function updateTopbar(){
  const inRun = G && G.screen!=='title';
  $('#runstats').classList.toggle('hidden', !inRun);
  $('#btn-restart').classList.toggle('hidden', !inRun);
  if(!inRun) return;
  $('#stat-hp').innerHTML = `❤ <b>${Math.max(0,G.hp)}</b>/${G.maxHp}`;
  $('#stat-gold').innerHTML = `🪙 <b>${G.gold}</b>`;
  $('#stat-floor').innerHTML = `🏔 Floor <b>${G.floor+1}</b>/15`;
  $('#stat-deck').innerHTML = `▦ Deck <b>${G.deck.length}</b>`;
  $('#stat-relics').innerHTML = G.relics.map(id=>
    `<span class="relic-chip" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
}

/* ---------------- screens ---------------- */
function render(){
  updateTopbar();
  const s=$('#screen');
  ({title:renderTitle, map:renderMap, combat:renderCombat, reward:renderReward,
    shop:renderShop, rest:renderRest, event:renderEvent, treasure:renderTreasure,
    victory:()=>renderEnd(true), defeat:()=>renderEnd(false)}[G.screen]||renderTitle)(s);
}
function renderTitle(s){
  let embers='';
  for(let i=0;i<26;i++){
    const sz=3+Math.random()*5;
    embers+=`<div class="ember" style="left:${Math.random()*100}%;bottom:-12px;width:${sz}px;height:${sz}px;animation-duration:${5+Math.random()*7}s;animation-delay:${-Math.random()*8}s"></div>`;
  }
  s.innerHTML=`<div class="title-wrap">${embers}
    <div class="title-kicker">A roguelike deckbuilder</div>
    <h1 class="game-title">EMBERFALL</h1>
    <div class="title-sub">— Ashes of the Hollow King —</div>
    <p class="title-lore">The spire burned a hundred years ago, yet its king still sits the throne,
    dealing death from a deck of cinders. Climb fifteen floors of ash and bone.
    Draft your deck from the fallen, bargain with teeth-merchants, and put the Hollow King down for good.</p>
    <div class="title-feats">
      <div class="feat"><b>40+ cards</b>synergies &amp; upgrades</div>
      <div class="feat"><b>Branching map</b>elites, shops, shrines</div>
      <div class="feat"><b>16 relics</b>run-defining passives</div>
      <div class="feat"><b>Seeded runs</b>every climb is different</div>
    </div>
    <button class="primary" onclick="beginRun()">⚔ &nbsp;Begin the Climb</button>
    <button class="ghost" onclick="showHelp()">How to play</button>
    <div class="hint">Seed ${G.seed} · Keyboard: 1–9 play cards · Enter end turn · D deck · H help</div>
  </div>`;
}
const NODE_META = {
  battle:['⚔','#c0453e','Battle'], elite:['💀','#a678e8','Elite'], rest:['🔥','#57c785','Rest site'],
  shop:['🪙','#e8b34b','Shop'], event:['?','#5aa9e6','Unknown'], treasure:['💎','#5ad6c8','Treasure'],
  boss:['👑','#ff7a3c','The Hollow King'],
};
function renderMap(s){
  const {byFloor,floors}=G.map;
  const W=860, rowH=74, H=floors*rowH+30;
  const pos=n=>({x: W*(n.col+1)/(n.cols+1), y: H-40-n.floor*rowH});
  const avail=new Set(availableNodes().map(n=>n.id));
  let edges='', nodes='';
  for(const n of G.map.nodes) for(const nx of n.next){
    const a=pos(n), b=pos(nodeById(nx));
    const live = G.pos===n.id && avail.has(nx);
    edges+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${live?'#ff7a3c':'#4a3a75'}" stroke-width="${live?3:2}" stroke-dasharray="${live?'':'5 6'}" opacity="${n.done||live?0.95:0.55}"/>`;
  }
  for(const n of G.map.nodes){
    const p=pos(n), [glyph,color,label]=NODE_META[n.type];
    const isAvail=avail.has(n.id), isCur=G.pos===n.id;
    const r=n.type==='boss'?30:22;
    nodes+=`<g class="map-node ${isAvail?'available':''}" ${isAvail?`onclick="enterNode('${n.id}')"` :''}>
      ${isAvail?`<circle class="node-pulse" cx="${p.x}" cy="${p.y}" r="${r+8}" fill="none" stroke="#ff7a3c" stroke-width="2.5"/>`:''}
      <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${n.done?'#241a3e':'#2c2149'}" stroke="${isCur?'#ffd76a':color}" stroke-width="${isCur?4:2.5}" opacity="${n.done&&!isCur?0.45:1}"/>
      <text x="${p.x}" y="${p.y+7}" text-anchor="middle" font-size="${n.type==='boss'?26:19}" fill="${color}" opacity="${n.done&&!isCur?0.5:1}">${n.done&&!isCur?'✓':glyph}</text>
      <title>${label} — floor ${n.floor+1}${isAvail?' (click to travel)':''}</title>
    </g>`;
  }
  s.innerHTML=`<div class="map-wrap">
    <div class="map-head">🏔 The Ashen Spire</div>
    <div class="map-sub">${G.pos? 'Choose your path upward. The Hollow King waits at the summit.' : 'Choose where your climb begins.'}</div>
    <div class="map-scroll" id="map-scroll"><svg class="map-svg" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg></div>
  </div>`;
  const sc=$('#map-scroll');
  if(sc) sc.scrollTop = G.pos ? sc.scrollHeight*(1-(G.floor+2)/floors) : sc.scrollHeight;
}
function fighterHTML(e){
  const d=ENEMIES[e.id];
  const targetable = C.selected && aliveEnemies().includes(e);
  return `<div class="fighter enemy ${targetable?'targetable':''} ${e.dead?'dying':''}" data-euid="${e.uid}"
      ${targetable?`onclick="clickEnemy(${e.uid})"`:''}>
    <div class="intent ${e.intent.kind==='atk'?'atk':e.intent.kind==='def'?'def':'buff'}" title="${esc(intentTitle(e))}">${intentText(e)}</div>
    <div class="sprite bob" style="animation-delay:${(e.uid%7)*0.4}s">${sprite(e.sprite, e.boss?1.55:e.elite?1.34:1.14)}</div>
    ${e.block>0?`<div class="blockchip" title="Block">${e.block}</div>`:''}
    <div class="name">${esc(e.name)}${e.elite?' ★':''}</div>
    <div class="hpbar"><div class="fill" style="width:${clamp(e.hp/e.maxHp*100,0,100)}%"></div>
      <div class="hptext">${Math.max(0,e.hp)} / ${e.maxHp}</div></div>
    <div class="statuses">${statusChips(e.status)}</div>
  </div>`;
}
function renderCombat(s){
  const n=C.hand.length;
  const hand=C.hand.map((c,i)=>{
    const rot=(i-(n-1)/2)*3.2, lift=Math.abs(i-(n-1)/2)*7;
    return `<div class="card-slot" style="transform:rotate(${rot}deg) translateY(${lift}px)">${cardHTML(c,{inHand:true,key:i+1,onclick:`clickCard(${c.uid})`})}</div>`;
  }).join('');
  s.innerHTML=`<div class="combat">
    <div class="combat-log">${C.log.map(l=>`<div>${esc(l)}</div>`).join('')}</div>
    <div class="arena">
      <div class="fighter" id="hero-fig">
        <div class="sprite bob">${sprite('hero',1.32)}</div>
        ${C.block>0?`<div class="blockchip" title="Block">${C.block}</div>`:''}
        <div class="name">The Ashwalker</div>
        <div class="hpbar"><div class="fill" style="width:${clamp(G.hp/G.maxHp*100,0,100)}%"></div>
          <div class="hptext">${Math.max(0,G.hp)} / ${G.maxHp}</div></div>
        <div class="statuses">${statusChips(C.pStatus)}</div>
      </div>
      <div class="enemies">${C.enemies.map(fighterHTML).join('')}</div>
    </div>
    <div class="handbar">
      <div class="energy" title="Energy"><b>${C.energy}</b><span>ENERGY</span></div>
      <div class="pile" title="Draw pile"><b>${C.drawPile.length}</b>draw</div>
      <div class="hand">${hand||'<div class="hint" style="margin-bottom:90px">No cards in hand.</div>'}</div>
      <div class="pile" title="Discard pile"><b>${C.discard.length}</b>discard</div>
      <div class="endturn">
        <button class="primary" onclick="endTurn()" ${C.over?'disabled':''}>End Turn ⏎</button>
        <div class="hint">${C.selected?'Choose a target (Esc to cancel)':'Turn '+C.turn+' · click a card, or press 1–9'}</div>
      </div>
    </div>
  </div>`;
}
function renderReward(s){
  const r=G.pendingReward;
  s.innerHTML=`<div class="panel-wrap">
    <div class="panel-title">✦ Victory ✦</div>
    <div class="panel-sub">The ashes settle. You claim <b style="color:var(--gold)">🪙 ${r.gold} gold</b>${r.relic?` and the relic <b style="color:var(--gold)">${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)}</b>`:''}.
    ${r.relic?`<br><small>${esc(RELICS[r.relic].text)}</small>`:''}<br>Choose a card to add to your deck:</div>
    <div class="pick-row">${r.cards.map((c,i)=>cardHTML(c,{static:true,pickable:true,onclick:`takeReward(${i})`})).join('')}</div>
    <button onclick="takeReward(-1)">Skip — keep the deck lean</button>
  </div>`;
}
function renderShop(s){
  const sh=G.shop;
  s.innerHTML=`<div class="panel-wrap">
    <div class="panel-title">🪙 The Teeth-Merchant</div>
    <div class="panel-sub">"Everything must go. Especially the teeth." &nbsp;·&nbsp; Your gold: <b style="color:var(--gold)">🪙 ${G.gold}</b></div>
    <div class="shop-grid">
      ${sh.cards.map((it,i)=>`<div class="shop-item ${it.sold?'sold':''}">${cardHTML(it.card,{static:true,pickable:true,onclick:`buyCard(${i})`})}
        <div class="price">🪙 ${it.price}</div></div>`).join('')}
      ${sh.relic?`<div class="shop-item ${sh.relic.sold?'sold':''}">
        <div class="card static pickable" onclick="buyRelic()" style="align-items:center;justify-content:center;gap:8px">
          <div class="relic-big">${RELICS[sh.relic.id].icon}</div>
          <div class="cname" style="padding:0">${esc(RELICS[sh.relic.id].name)}</div>
          <div class="ctext">${esc(RELICS[sh.relic.id].text)}</div>
        </div><div class="price">🪙 ${sh.relic.price}</div></div>`:''}
    </div>
    <div style="display:flex;gap:12px">
      <button onclick="shopRemove()" ${G.gold<75||sh.removed?'disabled':''}>🗑 Remove a card — 🪙 75</button>
      <button class="primary" onclick="leaveNode()">Leave shop →</button>
    </div>
  </div>`;
}
function renderRest(s){
  s.innerHTML=`<div class="panel-wrap">
    <div class="panel-title">🔥 Rest Site</div>
    <div class="panel-sub">A fire that burns without fuel, in a room the ash never touches. Breathe. Mend. Sharpen.</div>
    <div class="choice-list">
      <button class="choice" onclick="restHeal()">🛌 Rest<small>Heal ${Math.floor(G.maxHp*0.3)} HP (30% of max). Currently ${Math.max(0,G.hp)}/${G.maxHp}.</small></button>
      <button class="choice" onclick="restSmith()">🔨 Smith<small>Upgrade a card in your deck permanently.</small></button>
      <button class="choice" onclick="leaveNode()">🚶 Move on<small>Save nothing, gain nothing.</small></button>
    </div>
  </div>`;
}
function renderEvent(s){
  const ev=G.event;
  s.innerHTML=`<div class="panel-wrap">
    <div style="font-size:64px">${icon(ev.icon,84)}</div>
    <div class="panel-title">${esc(ev.title)}</div>
    <div class="panel-sub">${esc(ev.text)}</div>
    ${ev.done
      ? `<button class="primary" onclick="leaveNode()">Continue upward →</button>`
      : `<div class="choice-list">${ev.choices.map((c,i)=>
          `<button class="choice" onclick="eventChoice(${i})">${esc(c.label)}<small>${esc(c.sub)}</small></button>`).join('')}</div>`}
  </div>`;
}
function renderTreasure(s){
  const t=G.treasure;
  s.innerHTML=`<div class="panel-wrap">
    <div style="font-size:72px">💎</div>
    <div class="panel-title">Treasure Cache</div>
    <div class="panel-sub">Behind a false wall: a dead climber's pack. They won't be needing
      <b style="color:var(--gold)">🪙 ${t.gold} gold</b>${t.relic?` or the <b style="color:var(--gold)">${RELICS[t.relic].icon} ${esc(RELICS[t.relic].name)}</b> (${esc(RELICS[t.relic].text)})`:''}.</div>
    <button class="primary" onclick="leaveNode()">Take it and climb →</button>
  </div>`;
}
function renderEnd(won){
  const s=$('#screen');
  s.innerHTML=`<div class="panel-wrap">
    <div style="font-size:84px">${won?'👑':'💀'}</div>
    <div class="panel-title" style="font-size:52px">${won?'THE KING IS ASH':'THE ASH CLAIMS YOU'}</div>
    <div class="panel-sub">${won
      ? 'The Hollow King crumbles, crown and all, and for the first time in a century the spire is quiet. Dawn finds you at the summit, deck in hand, alive.'
      : `You fell on floor ${G.floor+1} of the spire. The ash keeps what it catches — but embers remember, and so will you.`}</div>
    <div class="end-stats">
      <div class="feat"><b>${G.stats.floorsClimbed}</b>floors climbed</div>
      <div class="feat"><b>${G.stats.kills}</b>enemies slain</div>
      <div class="feat"><b>${G.stats.cardsPlayed}</b>cards played</div>
      <div class="feat"><b>${G.stats.dmgDealt}</b>damage dealt</div>
      <div class="feat"><b>${G.deck.length}</b>cards in deck</div>
      <div class="feat"><b>${G.relics.length}</b>relics held</div>
    </div>
    <button class="primary" onclick="beginRun()">↻ &nbsp;Climb Again</button>
    <div class="hint">Seed ${G.seed}</div>
  </div>`;
}

/* ---------------- flow ---------------- */
function beginRun(seed){
  newRun(seed ?? Math.floor(Math.random()*1e9));
  G.screen='map';
  render();
}
function enterNode(id){
  const node=nodeById(id);
  if(!availableNodes().includes(node)) return;
  G.pos=id; G.floor=node.floor; node.done=true; G.stats.floorsClimbed++;
  if(node.type==='battle'||node.type==='elite'||node.type==='boss'){
    startCombat(node.type);
  } else if(node.type==='shop'){
    const price={common:ri(45,60),uncommon:ri(70,92),rare:ri(140,175)};
    G.shop={
      cards:[0,1,2,3].map(()=>{ const c=mkCard(randomCardId(0.04)); return {card:c, price:price[CARDS[c.id].rarity], sold:false}; }),
      relic: pickRelic() ? {id:pickRelic(), price:ri(140,165), sold:false} : null,
      removed:false,
    };
    if(G.shop.relic && !RELICS[G.shop.relic.id]) G.shop.relic=null;
    G.screen='shop'; render();
  } else if(node.type==='rest'){ G.screen='rest'; render(); }
  else if(node.type==='event'){ G.event={...pick(EVENTS), done:false}; G.screen='event'; render(); }
  else if(node.type==='treasure'){
    G.treasure={gold:ri(35,70), relic:pickRelic()};
    G.gold+=G.treasure.gold;
    if(G.treasure.relic) gainRelic(G.treasure.relic);
    G.screen='treasure'; render();
  }
}
function leaveNode(){ G.screen='map'; render(); }
function takeReward(i){
  if(i>=0){ const c=G.pendingReward.cards[i]; G.deck.push(c); toast(`Added ${cardDef(c).name}${c.up?'+':''} to your deck`); }
  G.pendingReward=null; leaveNode();
}
function buyCard(i){
  const it=G.shop.cards[i];
  if(it.sold) return;
  if(G.gold<it.price){ toast('Not enough gold'); return; }
  G.gold-=it.price; it.sold=true; G.deck.push(it.card);
  toast(`Bought ${cardDef(it.card).name}`); render();
}
function buyRelic(){
  const r=G.shop.relic;
  if(!r||r.sold) return;
  if(G.gold<r.price){ toast('Not enough gold'); return; }
  G.gold-=r.price; r.sold=true; gainRelic(r.id); render();
}
function shopRemove(){
  if(G.gold<75||G.shop.removed) return;
  chooseCard('Remove which card?', c=>CARDS[c.id].type!=='curse', c=>{
    G.gold-=75; G.shop.removed=true;
    G.deck.splice(G.deck.indexOf(c),1);
    toast(`Removed ${CARDS[c.id].name}`); closeOverlay(); render();
  });
}
function restHeal(){ heal(Math.floor(G.maxHp*0.3)); toast('Rested. HP restored.'); leaveNode(); }
function restSmith(){
  chooseCard('Upgrade which card?', c=>!c.up&&CARDS[c.id].type!=='curse', c=>{
    c.up=true; toast(`Upgraded ${CARDS[c.id].name}+`); closeOverlay(); leaveNode();
  });
}
function eventChoice(i){
  const ev=G.event;
  ev.choices[i].fn(G);
  ev.done=true;
  if(G.hp<=0){ gameOver(false); return; }
  render();
}

/* ---------------- overlays ---------------- */
function openOverlay(html){ const o=$('#overlay'); o.innerHTML=html; o.classList.remove('hidden'); }
function closeOverlay(){ $('#overlay').classList.add('hidden'); $('#overlay').innerHTML=''; }
function chooseCard(title, filter, onPick){
  const pool=G.deck.filter(filter);
  window._choosePool=pool; window._chooseFn=onPick;
  openOverlay(`<div class="sheet"><h2>${esc(title)}</h2>
    <div class="deck-grid">${pool.map((c,i)=>cardHTML(c,{static:true,pickable:true,onclick:`_chooseFn(_choosePool[${i}])`})).join('')||'<p>No eligible cards.</p>'}</div>
    <div class="close-row"><button onclick="closeOverlay()">Cancel</button></div></div>`);
}
function showDeck(){
  const sorted=[...G.deck].sort((a,b)=>CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  openOverlay(`<div class="sheet"><h2>🂠 Your Deck (${G.deck.length})</h2>
    <div class="deck-grid">${sorted.map(c=>cardHTML(c,{static:true})).join('')}</div>
    <div class="close-row"><button class="primary" onclick="closeOverlay()">Close (Esc)</button></div></div>`);
}
function showHelp(){
  openOverlay(`<div class="sheet"><h2>How to Play — Emberfall</h2>
    <p><b>Goal:</b> climb 15 floors of the Ashen Spire and defeat <b>The Hollow King</b>. Your HP and deck persist between fights; death ends the run.</p>
    <ul>
      <li><b>Map:</b> click a glowing node to travel. ⚔ battle · 💀 elite (harder, drops a relic) · 🔥 rest · 🪙 shop · ? unknown event · 💎 treasure · 👑 boss.</li>
      <li><b>Combat:</b> each turn you gain <b>3 Energy</b> and draw <b>5 cards</b>. Click a card to play it; attacks then ask for a target — click an enemy. Unspent cards are discarded.</li>
      <li><b>Intents:</b> the badge above each enemy shows its next move — ⚔ attack (with damage), 🛡 block, ✦ buff, ☠ debuff. Plan around it.</li>
      <li><b>Block</b> absorbs damage and expires at the start of your turn (unless you have Barricade).</li>
      <li><b>Statuses:</b> 💪 Strength adds attack damage · 🌀 Dexterity adds Block · 💔 Vulnerable = +50% damage taken · 😖 Weak = −25% damage dealt · ☠ Poison ticks down each turn. Hover any icon for details.</li>
      <li><b>Deckbuilding:</b> after each victory, draft 1 of 3 cards (or skip — a lean deck is a strong deck). Shops sell cards/relics and card removal. Rest sites heal or upgrade.</li>
      <li><b>Relics</b> are permanent passives; hover the medallions in the top bar.</li>
    </ul>
    <p><span class="kbd">1</span>–<span class="kbd">9</span> play/select card · <span class="kbd">Enter</span> end turn ·
       <span class="kbd">D</span> deck · <span class="kbd">H</span> help · <span class="kbd">Esc</span> cancel/close</p>
    <div class="close-row"><button class="primary" onclick="closeOverlay()">Close (Esc)</button></div></div>`);
}

/* ---------------- input ---------------- */
function clickCard(uid){
  if(!C||C.over) return;
  const inst=C.hand.find(c=>c.uid===uid);
  if(!inst) return;
  const d=cardDef(inst);
  if(!canPlay(inst)){ toast(d.type==='curse'?'That card is unplayable.':'Not enough Energy.'); return; }
  if(d.target==='enemy'){
    if(aliveEnemies().length===1){ playCard(inst, aliveEnemies()[0]); return; }
    C.selected = C.selected===uid ? null : uid;
    render();
  } else {
    playCard(inst, null);
  }
}
function clickEnemy(uid){
  if(!C||!C.selected) return;
  const inst=C.hand.find(c=>c.uid===C.selected);
  const target=C.enemies.find(e=>e.uid===uid);
  if(inst&&target) playCard(inst,target);
}
document.addEventListener('keydown', e=>{
  if(!$('#overlay').classList.contains('hidden')){
    if(e.key==='Escape') closeOverlay();
    return;
  }
  if(e.key==='h'||e.key==='H'){ showHelp(); return; }
  if((e.key==='d'||e.key==='D') && G && G.screen!=='title'){ showDeck(); return; }
  if(!C || G.screen!=='combat') return;
  if(e.key==='Escape' && C.selected){ C.selected=null; render(); return; }
  if(e.key==='Enter'){ e.preventDefault(); endTurn(); return; }
  const n=parseInt(e.key,10);
  if(n>=1 && n<=9 && C.hand[n-1]) clickCard(C.hand[n-1].uid);
});
$('#btn-help').addEventListener('click', showHelp);
$('#btn-restart').addEventListener('click', ()=>beginRun());
$('#stat-deck').addEventListener('click', ()=>{ if(G&&G.screen!=='title') showDeck(); });

/* ---------------- demo states (screenshots / testing) ---------------- */
function demoState(which){
  newRun(20261213);
  if(which==='map'){
    G.pos=G.map.byFloor[0][1].id; G.floor=0; nodeById(G.pos).done=true;
    G.deck.push(mkCard('cleave'),mkCard('inflame')); G.relics.push('anchor','lantern');
    G.gold=164; G.hp=63; G.screen='map'; render();
  } else if(which==='combat'||which==='boss'){
    G.floor = which==='boss'?14:8; G.hp=58; G.gold=132;
    G.relics.push('anchor','vajra','marbles');
    G.deck.push(mkCard('whirlwind'),mkCard('terror'),mkCard('metallicize'));
    startCombat(which==='boss'?'boss':'elite');
    // stage a rich mid-combat tableau
    C.pStatus.strength=2; C.block=11; C.energy=2;
    if(C.enemies[0]){ C.enemies[0].status.poison=4; C.enemies[0].status.vulnerable=2; C.enemies[0].hp=Math.floor(C.enemies[0].maxHp*0.72); }
    C.hand=[mkCard('uppercut'),mkCard('defend'),mkCard('whirlwind'),mkCard('inflame'),mkCard('strike')];
    C.hand[0].up=true;
    log('Turn 3 — the Pale Wraith drifts closer.');
    log('You played Terror. The enemy is Vulnerable!');
    render();
  } else if(which==='reward'){
    G.floor=5; G.hp=61; G.gold=187; G.relics.push('anchor','toxic_egg');
    G.pendingReward={gold:34, relic:'gremlin_horn',
      cards:[Object.assign(mkCard('demon_form'),{up:true}), mkCard('catalyst'), mkCard('bludgeon')]};
    G.screen='reward'; render();
  } else if(which==='shop'){
    G.floor=6; G.gold=243; G.hp=66;
    enterNode(G.map.byFloor[6].find(n=>n.type==='shop')?.id || G.map.byFloor[6][0].id);
    if(G.screen!=='shop'){ G.screen='shop'; G.shop={cards:[{card:mkCard('reaper'),price:158,sold:false},{card:mkCard('adrenaline'),price:84,sold:false},{card:mkCard('footwork'),price:77,sold:false},{card:mkCard('cleave'),price:52,sold:false}],relic:{id:'pen_nib',price:152,sold:false},removed:false}; render(); }
  } else {
    G.screen='title'; render();
  }
}

/* ---------------- init ---------------- */
(function init(){
  const m=location.hash.match(/shot=(\w+)/);
  if(m) demoState(m[1]);
  else { newRun(Math.floor(Math.random()*1e9)); G.screen='title'; render(); }
})();
window.__EMBER={get G(){return G;}, get C(){return C;}, newRun, beginRun, startCombat, playCard, endTurn, enterNode, availableNodes, demoState};
