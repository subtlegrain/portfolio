// Designed project covers, drawn as inline SVG so they stay crisp at any size.
// COVER(i) returns markup; 0 = Content generation, 1 = Hotel PMS, 2 = Ask, 3 = Cover letters, 4 = RAG support agent.
(function(){
const INK='#171614',PAPER='#fbfaf6',HOT='#ff3b1f',FACE='#efeeea',MUTE='#3a3833';
const D="font-family:'Anybody',sans-serif;font-weight:800;font-variation-settings:'wdth' 70;text-transform:uppercase";
const M="font-family:'Spline Sans Mono',monospace";
const doc=(x,y,r,label,fill=PAPER,ink=INK)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect width="200" height="260" rx="14" fill="${fill}"/>${[40,70,100,130,160].map((yy,i)=>`<rect x="24" y="${yy}" width="${i%2?120:152}" height="10" rx="5" fill="${ink}" opacity=".18"/>`).join('')}<text x="24" y="228" style="${M}" font-size="22" fill="${ink}">${label}</text></g>`;

function cgs(){
  const pts=[[470,560],[610,420],[750,560],[890,420],[1030,560],[1170,420]],names=['Brief','Retrieve','Outline','Write','Review','Publish'];
  const path='M330 500 '+pts.map(p=>'L'+p.join(' ')).join(' ')+' L1300 470';
  return `<rect width="1600" height="1000" fill="${HOT}"/>
  ${doc(70,330,-8,'brief.txt')}${doc(120,380,4,'ref-1.pdf')}${doc(170,430,-2,'ref-2.pdf')}
  <path d="${path}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/>
  ${pts.map((p,i)=>`<g><circle cx="${p[0]}" cy="${p[1]}" r="48" fill="${INK}"/><text x="${p[0]}" y="${p[1]+12}" text-anchor="middle" style="${D}" font-size="36" fill="${PAPER}">0${i+1}</text><text x="${p[0]}" y="${p[1]+(i%2?-70:92)}" text-anchor="middle" style="${M}" font-size="22" fill="${INK}">${names[i]}</text></g>`).join('')}
  <circle r="14" fill="${PAPER}"><animateMotion dur="4.5s" repeatCount="indefinite" path="${path}"/></circle>
  <g transform="translate(1300 300)">${[0,1,2].map(i=>`<g transform="translate(${i*26} ${i*26})"><rect width="230" height="300" rx="16" fill="${i===2?INK:PAPER}"/>${i===2?`<text x="22" y="54" style="${M}" font-size="20" fill="${PAPER}">course · LMS</text>${[90,120,150,180,210,240].map((yy,k)=>`<rect x="22" y="${yy}" width="${[150,120,170,100,140,90][k]}" height="10" rx="5" fill="${PAPER}" opacity=".35" class="cv-line" style="animation-delay:${k*.25}s"/>`).join('')}`:''}</g>`).join('')}</g>
  <text x="70" y="910" style="${D}" font-size="96" fill="${INK}">Brief in, course out</text>
  <text x="1530" y="905" text-anchor="end" style="${M}" font-size="24" fill="${INK}">RRF k = 60 · 768-dim</text>`;
}
function pms(){
  const st='seecs eseec sseec ecsee'.replace(/ /g,'');let tiles='';
  for(let r=0;r<4;r++)for(let c=0;c<5;c++){const k=r*5+c,s=st[k],x=90+c*150,y=210+r*150,n=`${r+1}0${c+1}`;
    const fill=s==='s'?HOT:s==='c'?MUTE:'none',stroke=s==='e'?PAPER:'none';
    tiles+=`<g class="${k===6||k===13?'pms-flip':''}"><rect x="${x}" y="${y}" width="130" height="130" rx="14" fill="${fill}" stroke="${stroke}" stroke-opacity=".5" stroke-width="2"/><text x="${x+16}" y="${y+40}" style="${M}" font-size="24" fill="${PAPER}">${n}</text>${s==='c'?`<path d="M${x+20} ${y+100}l20-20 M${x+40} ${y+100}l20-20 M${x+60} ${y+100}l20-20" stroke="${PAPER}" stroke-width="3" opacity=".5"/>`:''}${s==='s'?`<circle cx="${x+104}" cy="${y+104}" r="8" fill="${PAPER}"/>`:''}</g>`}
  const rows=[['+ 2,800','room 102'],['+ 5,250','room 103'],['+ 10,500','room 101'],['− 450','refund 105'],['+ 2,800','room 204'],['+ 19,250','room 105']];
  return `<rect width="1600" height="1000" fill="#151412"/>
  <g transform="translate(90 120)"><rect width="430" height="54" rx="27" fill="none" stroke="${PAPER}" stroke-opacity=".4"/><path d="M28 34v-8a9 9 0 0 1 18 0v8" stroke="${PAPER}" fill="none" stroke-width="3"/><rect x="24" y="32" width="26" height="16" rx="3" fill="${PAPER}"/><text x="66" y="36" style="${M}" font-size="21" fill="${PAPER}">row-level security · hotel A</text></g>
  ${tiles}
  <g transform="translate(1000 120)"><rect width="480" height="760" rx="8" fill="${PAPER}"/>
   <text x="34" y="62" style="${M}" font-size="22" fill="${INK}">LEDGER · append-only</text><line x1="34" x2="446" y1="86" y2="86" stroke="${INK}" stroke-dasharray="6 6" opacity=".4"/>
   ${rows.map((r,i)=>`<g class="led-row" style="animation-delay:${i*.35}s"><text x="34" y="${140+i*64}" style="${M}" font-size="26" fill="${r[0][0]==='−'?HOT:INK}">${r[0]}</text><text x="446" y="${140+i*64}" text-anchor="end" style="${M}" font-size="22" fill="${INK}" opacity=".6">${r[1]}</text></g>`).join('')}
   <line x1="34" x2="446" y1="560" y2="560" stroke="${INK}" stroke-dasharray="6 6" opacity=".4"/>
   <text x="240" y="660" text-anchor="middle" style="${D}" font-size="84" fill="${INK}">563 tests</text></g>
  <text x="90" y="910" style="${D}" font-size="84" fill="${PAPER}">The database keeps the rules</text>`;
}
function ask(){
  const ps=[['cgs / retrieval',1,'2.55'],['cgs / pipeline',.72,'1.84'],['ask / engine',.55,'1.40'],['pms / ledger',.34,'0.86'],['about / skills',.2,'0.51']];
  return `<rect width="1600" height="1000" fill="${FACE}"/>
  <rect x="90" y="90" width="1420" height="100" rx="50" fill="none" stroke="${INK}" stroke-width="3"/>
  <text x="140" y="152" style="${M}" font-size="34" fill="${INK}">how does cgs combine dense and sparse search?</text><rect x="1250" y="120" width="16" height="40" fill="${HOT}" class="ask-caret"/>
  ${ps.map((p,i)=>`<g transform="translate(90 ${260+i*76})"><text y="34" style="${M}" font-size="24" fill="${INK}" opacity=".7">${p[0]}</text><rect x="300" y="8" width="${p[1]*900}" height="36" rx="18" fill="${i?INK:HOT}" opacity="${i?.85-i*.13:1}" class="ask-bar" style="animation-delay:${i*.12}s"/><text x="${320+p[1]*900}" y="34" style="${M}" font-size="22" fill="${INK}">${p[2]}</text></g>`).join('')}
  <g transform="translate(90 670)"><rect width="900" height="230" rx="20" fill="${INK}"/><text x="40" y="70" style="font-family:'Switzer',sans-serif" font-size="32" fill="${PAPER}">Retrieval runs two paths and fuses them:</text><text x="40" y="114" style="font-family:'Switzer',sans-serif" font-size="32" fill="${PAPER}">dense pgvector search and full-text search.</text><rect x="40" y="152" width="300" height="46" rx="23" fill="none" stroke="${PAPER}" stroke-opacity=".5"/><text x="64" y="183" style="${M}" font-size="20" fill="${PAPER}">↳ CGS case study</text></g>
  <text x="1510" y="840" text-anchor="end" style="${D}" font-size="220" fill="${INK}">53/53</text><text x="1505" y="895" text-anchor="end" style="${M}" font-size="26" fill="${INK}">checks passed · no model</text>`;
}
function letter(){
  return `<rect width="1600" height="1000" fill="#dcd9d1"/>
  ${doc(110,250,-6,'cv.pdf')}${doc(300,300,5,'job.txt',INK,PAPER)}
  <path d="M560 470 H820" stroke="${INK}" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/><path d="M800 450l24 20-24 20" fill="none" stroke="${INK}" stroke-width="4"/>
  <g transform="translate(880 150)"><rect width="560" height="700" rx="14" fill="${PAPER}"/><text x="50" y="96" style="font-family:'Switzer',sans-serif" font-size="34" fill="${INK}">Dear hiring team,</text>
  ${[150,200,250,300,350,420,470,520].map((yy,k)=>`<rect x="50" y="${yy}" width="${[440,400,460,300,420,380,450,240][k]}" height="12" rx="6" fill="${INK}" opacity=".2" class="cv-line" style="animation-delay:${k*.3}s"/>`).join('')}
  <text x="50" y="630" style="${M}" font-size="22" fill="${HOT}">drafted with Gemini</text></g>
  <text x="110" y="910" style="${D}" font-size="84" fill="${INK}">CV + job = a letter</text>`;
}
function rag(){
  const N=[['router',300,500],['retrieve',640,330],['tools',640,670],['verifier',980,500]];
  const E=[[0,1],[0,2],[1,3],[2,3]];
  return `<rect width="1600" height="1000" fill="${INK}"/>
  <g transform="translate(90 110)"><rect width="760" height="84" rx="42" fill="${PAPER}"/><text x="40" y="54" style="${M}" font-size="28" fill="${INK}">Can I bring my dog? What's the fee?</text></g>
  ${E.map(([a,b])=>`<path d="M${N[a][1]} ${N[a][2]} L${N[b][1]} ${N[b][2]}" stroke="${PAPER}" stroke-opacity=".35" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/>`).join('')}
  ${N.map((n,i)=>`<g><rect x="${n[1]-110}" y="${n[2]-44}" width="220" height="88" rx="44" fill="${i===3?HOT:PAPER}"/><text x="${n[1]}" y="${n[2]+10}" text-anchor="middle" style="${M}" font-size="26" fill="${INK}">${n[0]}</text></g>`).join('')}
  <circle r="12" fill="${HOT}"><animateMotion dur="3.6s" repeatCount="indefinite" path="M300 500 L640 330 L980 500"/></circle>
  <g transform="translate(1150 230)"><rect width="370" height="420" rx="18" fill="${PAPER}"/>
   <text x="30" y="58" style="${M}" font-size="20" fill="${INK}" opacity=".6">ANSWER</text>
   ${[90,126,162,198].map((yy,k)=>`<rect x="30" y="${yy}" width="${[300,260,310,200][k]}" height="12" rx="6" fill="${INK}" opacity=".2" class="cv-line" style="animation-delay:${k*.3}s"/>`).join('')}
   <g transform="translate(30 250)"><rect width="310" height="130" rx="12" fill="${FACE}"/><text x="20" y="40" style="${M}" font-size="20" fill="${HOT}">[1] policies PDF</text><text x="20" y="80" style="font-family:'Switzer',sans-serif" font-size="20" fill="${INK}">"Pets are allowed in Deluxe</text><text x="20" y="110" style="font-family:'Switzer',sans-serif" font-size="20" fill="${INK}">Garden Rooms only…"</text></g></g>
  <text x="90" y="910" style="${D}" font-size="84" fill="${PAPER}">Cited, or handed off</text>
  <text x="1520" y="905" text-anchor="end" style="${M}" font-size="26" fill="${PAPER}">10/10 evals · 0 hallucinations</text>`;
}
const F=[cgs,pms,ask,letter,rag];
window.COVER=i=>`<svg class="cover" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of the project">${F[i]()}</svg>`;
const css=document.createElement('style');css.textContent=`
svg.cover{display:block;width:100%;height:100%}
.cv-line{transform-box:fill-box;transform-origin:left;animation:cvl 3.6s var(--ease,ease) infinite}
@keyframes cvl{0%{transform:scaleX(0)}25%,85%{transform:scaleX(1)}100%{transform:scaleX(1);opacity:0}}
.pms-flip rect{animation:pf 3s steps(1) infinite}@keyframes pf{50%{fill:#ff3b1f;stroke:none}}
.led-row{animation:lr 4.2s infinite both}@keyframes lr{0%{opacity:0;transform:translateY(10px)}10%,90%{opacity:1;transform:none}100%{opacity:1}}
.ask-bar{transform-box:fill-box;transform-origin:left;animation:ab 3.5s cubic-bezier(.2,.8,.1,1) infinite}
@keyframes ab{0%{transform:scaleX(0)}30%,100%{transform:scaleX(1)}}
.ask-caret{animation:ac 1s steps(1) infinite}@keyframes ac{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.cv-line,.pms-flip rect,.led-row,.ask-bar,.ask-caret{animation:none}}`;
document.head.append(css);
})();
