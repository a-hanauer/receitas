'use strict';
/* =========================================================
   ILUSTRAÇÕES DAS RECEITAS (SVG 64×64, desenhadas à mão)
   ========================================================= */
const ILL = (()=>{
  const r1 = n => Math.round(n*10)/10;
  const sh = (cy=56, rx=20) => `<ellipse cx="32" cy="${cy}" rx="${rx}" ry="2.6" fill="#3B2A1A" opacity=".11"/>`;
  const plate = (cy=46, rx=27) => `${sh(cy+9.5, rx-5)}<ellipse cx="32" cy="${cy+2}" rx="${rx}" ry="${r1(rx*.36)}" fill="#D9D2C4"/><ellipse cx="32" cy="${cy}" rx="${rx}" ry="${r1(rx*.36)}" fill="#FFFFFF"/><ellipse cx="32" cy="${cy}" rx="${r1(rx*.7)}" ry="${r1(rx*.25)}" fill="#F3EFE7"/>`;
  const bowl = (c, c2, inner, foot) => `${sh(56,15)}<rect x="24.5" y="49" width="15" height="5.5" rx="2.6" fill="${foot || c2}"/><ellipse cx="32" cy="31" rx="23" ry="6" fill="${c2}"/>${inner}<path d="M9 31a23 6 0 0 0 46 0a23 19 0 0 1-46 0Z" fill="${c}"/><path d="M14.5 37c1.6 4.6 5 8.2 9.6 10" stroke="#fff" stroke-opacity=".3" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  const liquid = (f) => `<ellipse cx="32" cy="31.6" rx="20.6" ry="4.7" fill="${f}"/>`;
  const mound = (f, h=10) => `<path d="M11 32a21 ${h} 0 0 1 42 0Z" fill="${f}"/>`;
  const pot = (c, c2, surf, items='') => `${sh(56,21)}<rect x="3.5" y="30" width="11" height="5.4" rx="2.7" fill="${c2}"/><rect x="49.5" y="30" width="11" height="5.4" rx="2.7" fill="${c2}"/><ellipse cx="32" cy="27" rx="22" ry="5.6" fill="${c2}"/><ellipse cx="32" cy="27.6" rx="19.6" ry="4.3" fill="${surf}"/>${items}<path d="M10 27a22 5.6 0 0 0 44 0v17a9 9 0 0 1-9 9H19a9 9 0 0 1-9-9Z" fill="${c}"/><path d="M15.5 35v9" stroke="#fff" stroke-opacity=".26" stroke-width="2.8" stroke-linecap="round"/>`;
  const pan = (surf, items='') => `${sh(56,21)}<path d="M47 36.5l13.5-6" stroke="#26241F" stroke-width="5.2" stroke-linecap="round"/><path d="M53 33.8l5-2.2" stroke="#4A4740" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="28" cy="41" rx="23.5" ry="10.5" fill="#26241F"/><ellipse cx="28" cy="39.2" rx="21.5" ry="9" fill="#3A3833"/><ellipse cx="28" cy="39.6" rx="18.6" ry="7.3" fill="${surf}"/>${items}`;
  const dish = (c, c2, food, items='') => `${sh(56,23)}<ellipse cx="32" cy="41" rx="27" ry="12" fill="${c2}"/><ellipse cx="32" cy="38" rx="27" ry="12" fill="${c}"/><ellipse cx="32" cy="37.4" rx="22.5" ry="9" fill="${food}"/>${items}`;
  const tray = (c, c2, food, items='') => `${sh(57,25)}<path d="M5 31h54v14a6.5 6.5 0 0 1-6.5 6.5h-41A6.5 6.5 0 0 1 5 45Z" fill="${c2}"/><rect x="5" y="22" width="54" height="22" rx="6.5" fill="${c}"/><rect x="9" y="25.2" width="46" height="15.6" rx="4" fill="${food}"/>${items}`;
  const dots = (pts, c, r=1) => pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  const herbs = pts => pts.map(([x,y,a])=>`<ellipse cx="${x}" cy="${y}" rx="1.6" ry=".9" transform="rotate(${a||-20} ${x} ${y})" fill="#4E8B2F"/>`).join('');
  const steam = (x=32, y=14, c='#B9B2A6') => `<path d="M${x-7} ${y+4}c-2.6-3 2.6-4.6 0-8M${x} ${y+3}c-2.6-3 2.6-4.6 0-8M${x+7} ${y+4}c-2.6-3 2.6-4.6 0-8" stroke="${c}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".75"/>`;
  const lemonWedge = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0a7 7 0 0 0 14 0Z" fill="#B9D24A"/><path d="M1.4 0a5.6 5.6 0 0 0 11.2 0Z" fill="#EEF4B4"/><path d="M7 0v5.2M7 0l-3.8 3.8M7 0l3.8 3.8" stroke="#D3E27C" stroke-width=".9"/></g>`;

  /* Fatia de bolo em 3/4: faces com camadas */
  const LT = x => 27 + .3*(x-10), RT = x => 33 - (7/24)*(x-30);
  function faces(bands){
    let o = 0, s = '';
    for(const [h, cl, cr] of bands){
      s += `<path d="M10 ${r1(27+o)}L30 ${r1(33+o)}V${r1(33+o+h)}L10 ${r1(27+o+h)}Z" fill="${cl}"/><path d="M30 ${r1(33+o)}L54 ${r1(26+o)}V${r1(26+o+h)}L30 ${r1(33+o+h)}Z" fill="${cr}"/>`;
      o += h;
    }
    return s;
  }
  function drips(c, d=3.2, xsL=[15,24], xsR=[37,47], len=[3.4,2.2,3,2]){
    let s = `<path d="M10 27L30 33V${33+d}L10 ${27+d}Z" fill="${c}"/><path d="M30 33L54 26V${26+d}L30 ${33+d}Z" fill="${c}"/>`;
    xsL.forEach((x,i)=>{ const y = LT(x)+d; s += `<rect x="${x-1.4}" y="${r1(y-1.5)}" width="2.8" height="${r1(len[i%4]+1.5)}" rx="1.4" fill="${c}"/>` });
    xsR.forEach((x,i)=>{ const y = RT(x)+d; s += `<rect x="${x-1.4}" y="${r1(y-1.5)}" width="2.8" height="${r1(len[(i+2)%4]+1.5)}" rx="1.4" fill="${c}"/>` });
    return s;
  }
  const topFace = c => `<path d="M10 27L34 20L54 26L30 33Z" fill="${c}"/>`;
  function cake(o){
    // o: s (esponja lado direito), s2 (lado esquerdo), top (cor do topo), t2 (borda da cobertura), drip, extra (sobre o topo), inc (sobre as faces), badge
    const bands = o.bands || [[16, o.s2, o.s]];
    return `${plate(49,25)}${faces(bands)}${o.inc||''}${topFace(o.top)}${o.drip ? drips(o.t2 || o.top) : ''}${o.drip ? topFace(o.top) : ''}${o.extra||''}${o.badge||''}`;
  }
  const B = (g, x=44, y=40, s=1) => `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  const BADGE = {
    carrot:`<path d="M2.5 17.5L12.6 5.4c1.6-1.4 3.9.6 2.6 2.4L4.6 19c-1.2 1-2.9-.2-2.1-1.5Z" fill="#EF7D24"/><path d="M6.6 13.6l1.6 1.2M9.6 10l1.6 1.2" stroke="#C45E14" stroke-width="1.2" stroke-linecap="round"/><path d="M14.5 6.4l2.2-5M15.4 7l4.6-2.4M15.6 7.6l4.4 1.4" stroke="#4E8B2F" stroke-width="2" stroke-linecap="round"/>`,
    banana:`<path d="M2.2 5.6c1.2 8.6 6.6 12.4 15 11.2 1.6-.2 1.6-1.9.2-2-7-.4-10.4-3.8-12-9.8-.4-1.4-3.4-1.4-3.2.6Z" fill="#F4C93E"/><path d="M5.6 7.2c1.8 4.6 5 7 10.4 7.8" stroke="#D9A82A" stroke-width="1.2" fill="none"/><path d="M2.8 4.4l-.6-2" stroke="#6B4A1E" stroke-width="1.8" stroke-linecap="round"/>`,
    corn:`<path d="M5 17C1.6 13 3.4 5 8 2.2 12.6-.6 16 3 15 8.4 14 13.6 9 19 5 17Z" fill="#F2C230"/>${[[7,6],[10,4.6],[6.4,9.4],[9.6,8.2],[12.6,7],[6.6,12.8],[9.8,11.6],[12.6,10.6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.25" fill="#E0A81E"/>`).join('')}<path d="M4.6 18c3.4-1 8.6-6 9.4-11.4M3.4 16.4C6 13 6.6 8 6 4" stroke="#6FA23A" stroke-width="2.2" stroke-linecap="round" fill="none"/>`,
    orange:`<circle cx="10" cy="10" r="8.6" fill="#F08A24"/><circle cx="10" cy="10" r="6.9" fill="#FFC56B"/><path d="M10 3.6v12.8M3.6 10h12.8M5.5 5.5l9 9M14.5 5.5l-9 9" stroke="#FFE2A8" stroke-width="1"/><circle cx="10" cy="10" r="1.3" fill="#FFE2A8"/>`,
    lemon:`<circle cx="10" cy="10" r="8.6" fill="#A6C93C"/><circle cx="10" cy="10" r="6.9" fill="#EEF4B4"/><path d="M10 3.6v12.8M3.6 10h12.8M5.5 5.5l9 9M14.5 5.5l-9 9" stroke="#D3E27C" stroke-width="1"/>`,
    coconut:`<path d="M1.6 10a8.4 8.4 0 0 0 16.8 0Z" fill="#6B4426"/><path d="M3.2 10a6.8 6.8 0 0 0 13.6 0Z" fill="#FBF8F1"/><ellipse cx="10" cy="10" rx="8.4" ry="2.2" fill="#F1ECE2"/><ellipse cx="10" cy="10" rx="6.8" ry="1.5" fill="#FFFFFF"/>`,
    apple:`<path d="M10 5.4c-3-2.2-8.2-.8-8.2 5 0 4.4 3.2 8.4 5.8 8.4 1 0 1.6-.5 2.4-.5s1.4.5 2.4.5c2.6 0 5.8-4 5.8-8.4 0-5.8-5.2-7.2-8.2-5Z" fill="#C8372B"/><path d="M5 8.4c.6-1.4 1.8-2.2 3-2.4" stroke="#E86A5C" stroke-width="1.4" stroke-linecap="round" fill="none"/><path d="M10 5.6V2" stroke="#6B4426" stroke-width="1.6" stroke-linecap="round"/><path d="M10.6 3.2c1.6-2.4 4.4-2.6 5.4-1.8-1 2-3.6 2.8-5.4 1.8Z" fill="#5E9E3A"/>`,
    coffee:`<ellipse cx="10" cy="17.2" rx="9" ry="2.4" fill="#E9E3D7"/><path d="M3.4 8h12.6v5.4a4.6 4.6 0 0 1-4.6 4.6H8a4.6 4.6 0 0 1-4.6-4.6Z" fill="#FFFFFF"/><ellipse cx="9.7" cy="8" rx="6.3" ry="1.7" fill="#6B3E21"/><path d="M16 9.6h1.4a2.2 2.2 0 0 1 0 4.4H16" stroke="#FFFFFF" stroke-width="1.8" fill="none"/><path d="M7.6 5.4c-1-1.2 1-1.8 0-3M11.4 5.4c-1-1.2 1-1.8 0-3" stroke="#B9B2A6" stroke-width="1.2" stroke-linecap="round" fill="none"/>`,
    peach:`<circle cx="10" cy="11" r="8" fill="#F29A5A"/><path d="M10 3.4c-2.6 2-3 5.6-1.4 8.6" stroke="#E07A3A" stroke-width="1.2" fill="none"/><circle cx="13" cy="9" r="2.6" fill="#F7BE7E" opacity=".8"/><path d="M10 3.4c1.6-2.2 4.4-2.6 6.4-1.6-1.2 2-3.8 2.8-6.4 1.6Z" fill="#5E9E3A"/>`,
    cassava:`<path d="M2.4 15.6C5 9 11 3.6 16.6 2.6c2-.4 2.6 1.6 1.2 2.8C13.6 9 9 14.2 5.4 18c-1.4 1.4-3.8.2-3-2.4Z" fill="#8A5A35"/><path d="M15.4 3.2c1.4-.2 2.4.4 2.2 1.4" stroke="#F4ECDA" stroke-width="2.6" stroke-linecap="round"/><path d="M6.4 12.4l1.6.8M10 8.6l1.4.9" stroke="#6B4426" stroke-width="1.1" stroke-linecap="round"/>`
  };

  const I = {};
  /* ---------- Café da manhã ---------- */
  const puff = (x,y,r,c='#E9B04A',hl='#F8D98C') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><path d="M${r1(x-r*.86)} ${r1(y+r*.3)}a${r} ${r} 0 0 0 ${r1(r*1.72)} 0" fill="#C98A30" opacity=".45"/><ellipse cx="${r1(x-r*.32)}" cy="${r1(y-r*.4)}" rx="${r1(r*.36)}" ry="${r1(r*.22)}" fill="${hl}"/><path d="M${r1(x+r*.05)} ${r1(y-r*.15)}l${r1(r*.3)} ${r1(r*.12)}" stroke="#C98A30" stroke-width="1" stroke-linecap="round"/>`;

  /* ---------- Básicos ---------- */

  /* ---------- Carne ---------- */
  const strog = (sauce, meat, meatHl) => `${plate()}<ellipse cx="22" cy="41" rx="10.6" ry="6.6" fill="#FBF8F1"/><ellipse cx="22" cy="39.4" rx="8.6" ry="5" fill="#FFFFFF"/>${[[17,39],[21,37],[25,39.4],[22,42],[19,41.6]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="1.4" ry=".7" transform="rotate(${i*35} ${x} ${y})" fill="#E3DCCD"/>`).join('')}<ellipse cx="40" cy="42" rx="12.6" ry="7" fill="${sauce}"/>${meat}<path d="M15 47l3-3.6M18.6 48l2-4M44 34l2.6-3M47.6 35.6l1.6-3.4M41 33.4l3.6-1.6" stroke="#F2C230" stroke-width="1.6" stroke-linecap="round"/>`;

  /* ---------- Frango ---------- */

  /* ---------- Peixes ---------- */

  /* ---------- Massas ---------- */
  const nest = c => `<path d="M14 42c1-7 9-11 18-11s17 3 18 10c.6 5-8 7.6-18 7.6S13.4 47 14 42Z" fill="${c}"/>${['M17 41c3-5 9-7 15-6.6s11 2.6 13 6','M18 44c4-3 10-4.6 16-4 5 .6 9 2 10.6 4.4','M21 38c3-3 7-4 11.6-3.6M23 46.4c4-1.6 9-2 14-.6','M26 42c2.6-2 6-2.4 9-1.4'].map(d=>`<path d="${d}" stroke="#E9BF4E" stroke-width="1.5" stroke-linecap="round" fill="none"/>`).join('')}`;

  /* ---------- Forno ---------- */

  /* ---------- Sopas ---------- */

  /* ---------- Lanches ---------- */
  const tri = (x, y, s, rot, crust, bread, fill) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0L22 0L0 18Z" fill="${crust}"/><path d="M2.4 2.2L17.4 2.2L2.4 14.4Z" fill="${bread}"/>${fill||''}</g>`;
  const half = (pts, inset) => `<path d="${pts}" fill="#B8742E" stroke="#B8742E" stroke-width="3" stroke-linejoin="round"/><path d="${inset}" fill="#E4AA55"/>`;

  /* ---------- Sobremesas ---------- */
  const brig = (x, y) => `<path d="M${x-8} ${y+1}h16l-2 8h-12Z" fill="#6B4426"/><path d="M${x-6} ${y+1.4}l.6 7.4M${x-3} ${y+1.4}l.3 7.4M${x} ${y+1.4}v7.4M${x+3} ${y+1.4}l-.3 7.4M${x+6} ${y+1.4}l-.6 7.4" stroke="#57361E" stroke-width=".8"/><circle cx="${x}" cy="${y-2}" r="7" fill="#4A2A1A"/>${[[-3,-5,20],[2,-6,-30],[4,-2,60],[-4,-1,0],[0,-3,80],[-1,1,40],[3,1.6,-10],[-5,-3.4,110],[5,-4.4,30]].map(([dx,dy,a])=>`<rect x="${x+dx-1.1}" y="${y+dy-2-.4}" width="2.2" height=".8" rx=".4" transform="rotate(${a} ${x+dx} ${y+dy-2})" fill="#2A160C"/>`).join('')}<ellipse cx="${x-2.6}" cy="${y-5}" rx="2" ry="1.2" fill="#6E4430"/>`;

  /* ---------- v5: novas receitas ---------- */
  const floret = (x, y, s=1, c='#3F7D2B', hl='#5E9E3A') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1.4 1.5h2.8l.6 5.5h-4Z" fill="#9CC15A"/><circle cx="-3" cy="0" r="3.2" fill="${c}"/><circle cx="3" cy="0" r="3.2" fill="${c}"/><circle cx="0" cy="-2.6" r="3.6" fill="${hl}"/>${dots([[-3.4,-.6],[2.4,-.4],[-.6,-3.4],[1.2,-1.6]],'#2E6420',.7)}</g>`;
  const cfFloret = (x, y, s=1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-3" cy="0" r="3.2" fill="#EFE6CC"/><circle cx="3" cy="0" r="3.2" fill="#EFE6CC"/><circle cx="0" cy="-2.6" r="3.6" fill="#FBF6E6"/>${dots([[-3,-.4],[2.6,-.2],[-.4,-3],[1.4,-1.4]],'#E3D7B4',.8)}</g>`;
  const eggHalf = (x, y, s=1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="5" ry="3.6" fill="#FFFFFF" stroke="#E6DFD2" stroke-width=".6"/><circle cx="0" cy="-.1" r="2.1" fill="#F5B92E"/><circle cx="-.6" cy="-.7" r=".7" fill="#FAD36A"/></g>`;
  const tomWedge = (x, y, a=0) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-4.4 0a4.4 3.4 0 0 0 8.8 0Z" fill="#D9412B"/><path d="M-3 .2a3 2.2 0 0 0 6 0Z" fill="#F0705A"/>${dots([[-1.4,1],[1.4,1]],'#FBD9C6',.45)}</g>`;
  const cuke = (x, y, r=3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5E9E3A"/><circle cx="${x}" cy="${y}" r="${r1(r*.72)}" fill="#E4F0C8"/>${dots([[x-r*.3,y],[x+r*.3,y],[x,y-r*.3]],'#C9DCA0',.35)}`;
  const zucRing = (x, y, r=3.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4E8B2F"/><circle cx="${x}" cy="${y}" r="${r1(r*.78)}" fill="#E9F0C8"/>`;
  const lemonSlice = (x, y, r=4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#F2CF3A"/><circle cx="${x}" cy="${y}" r="${r1(r*.78)}" fill="#FBEFA6"/><path d="M${x} ${r1(y-r*.7)}v${r1(r*1.4)}M${r1(x-r*.7)} ${y}h${r1(r*1.4)}M${r1(x-r*.5)} ${r1(y-r*.5)}l${r1(r)} ${r1(r)}M${r1(x+r*.5)} ${r1(y-r*.5)}l${r1(-r)} ${r1(r)}" stroke="#F2DA6A" stroke-width=".6"/>`;
  const garlic = (x, y, a=0) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="1.3" transform="rotate(${a} ${x} ${y})" fill="#FBF3DC" stroke="#E6CF9A" stroke-width=".6"/>`;
  const chickpea = (x, y, r=1.9, c='#E3C27E', hl='#F1DAA4') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${r1(x-r*.35)}" cy="${r1(y-r*.35)}" r="${r1(r*.42)}" fill="${hl}"/>`;
  const shrimp = (x, y, a=0) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-4.6 1.4c-.4-4 2.4-6.4 5.4-6 3 .4 4.6 3.2 3.6 5.8" stroke="#F08A5D" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M-3.4 .4c.2-2.6 2-3.8 3.8-3.6M.4-3.2v1.6M2.4-2.6l-.6 1.4" stroke="#F7B58E" stroke-width="1" stroke-linecap="round" fill="none"/><path d="M4.4 1.6l1.8 1.8M4.4 1.6l.2 2.4" stroke="#E0603C" stroke-width="1.4" stroke-linecap="round"/></g>`;
  const rosemary = (x, y, a=0, l=9) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0h${l}" stroke="#5B6B3A" stroke-width=".8"/>${[...Array(Math.floor(l/1.6))].map((_,i)=>`<path d="M${r1(1+i*1.6)} 0l.9-1.8M${r1(1+i*1.6)} 0l.9 1.8" stroke="#4E7A3A" stroke-width=".9" stroke-linecap="round"/>`).join('')}</g>`;
  const sage = (x, y, a=0) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="1.6" transform="rotate(${a} ${x} ${y})" fill="#8FA580"/><path d="M${x-2.4} ${y}h4.8" transform="rotate(${a} ${x} ${y})" stroke="#B5C6A8" stroke-width=".5"/>`;

  /* Frango */
  I['galeto'] = `${plate()}${[-1,1].map(d=>{ const x = 32 + d*8.6, lx = 32 + d*14.6;
    return `<g><ellipse cx="${lx}" cy="42.6" rx="6" ry="3.6" transform="rotate(${d*28} ${lx} 42.6)" fill="#A85A1A"/><ellipse cx="${lx}" cy="42" rx="5" ry="2.8" transform="rotate(${d*28} ${lx} 42)" fill="#D18A36"/><path d="M${lx+d*4} ${44.6}l${d*2.6} 1.8" stroke="#F4ECDC" stroke-width="2" stroke-linecap="round"/><circle cx="${lx+d*7.2}" cy="47" r="1.5" fill="#F4ECDC"/><circle cx="${lx+d*6.4}" cy="47.8" r="1.4" fill="#F4ECDC"/>
    <ellipse cx="${x}" cy="37" rx="9.6" ry="7.6" transform="rotate(${-d*10} ${x} 37)" fill="#A85A1A"/><ellipse cx="${x}" cy="36.4" rx="8.4" ry="6.4" transform="rotate(${-d*10} ${x} 36.4)" fill="#D9933E"/><path d="M${x-4.6} ${33.6}l3.4 6M${x-.6} ${31.6}l3.6 7M${x+3.6} ${32.6}l2.4 4.6" transform="${d<0 ? `matrix(-1 0 0 1 ${2*x} 0)` : ''}" stroke="#9E5216" stroke-width="1.4" stroke-linecap="round" opacity=".7"/><path d="M${x-d*5} ${32.4}c${d*1.6}-1.6 ${d*3.6}-2.4 ${d*5.6}-2.4" stroke="#F2C27A" stroke-width="1.6" stroke-linecap="round" fill="none"/></g>` }).join('')}${sage(25,46.4,-10)}${sage(39,46.6,15)}${rosemary(27.4,48,-3,9)}`;

  /* Carne */

  /* Forno */

  /* Peixes */

  /* Sopas */

  /* Saladas e leguminosas */
  const leafPile = (pts, c='#4E8B2F', c2='#7FB04A') => pts.map(([x,y,a,s])=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s||1})"><path d="M-7 0c2-4 9-5 14-1-4 4-11 4-14 1Z" fill="${c}"/><path d="M-5.6 -.2c3-1.4 7-1.6 10.6-.4" stroke="${c2}" stroke-width=".9" fill="none"/></g>`).join('');

  /* Básicos */

  /* Café */

  /* Sobremesa */

  /* ---------- leva 3 ---------- */
  const toast = (x, y, s=1, a=0, top='') => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-10 6V-3c0-4.4 2.6-7 6-7 1.6 0 2.8.6 4 1.6 1.2-1 2.4-1.6 4-1.6 3.4 0 6 2.6 6 7v9a2 2 0 0 1-2 2h-16a2 2 0 0 1-2-2Z" fill="#B8742E"/><path d="M-8.2 5.6V-2.6c0-3.4 1.8-5.4 4.4-5.4 1.4 0 2.6.6 3.8 1.8 1.2-1.2 2.4-1.8 3.8-1.8 2.6 0 4.4 2 4.4 5.4v8.2Z" fill="#EBCB8E"/>${dots([[-4,-2],[3,0],[-1,3],[5,-4]],'#D9AE6A',.6)}${top}</g>`;
  const poached = (x, y, s=1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6.4 .4c-.6-3.4 2.4-5.4 5.4-5.2 2.4-1.6 6.6-.6 7.2 2.6 1.6 1.6.6 4.4-1.6 4.8-1.6 1.6-5.6 1.8-7.6.4-2-.2-3.4-1.2-3.4-2.6Z" fill="#FFFFFF" stroke="#EDE6DA" stroke-width=".6"/><circle cx=".4" cy="-1.2" r="2.6" fill="#F5B92E"/><circle cx="-.4" cy="-2" r=".8" fill="#FAD36A"/></g>`;
  const avoSlice = (x, y, a=0, s=1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-5 0c0-2 2.4-3 5-3s5 1 5 3-2.4 2.4-5 2.4-5-.4-5-2.4Z" fill="#4E7A2A"/><path d="M-4.2 .1c0-1.5 2-2.3 4.2-2.3s4.2.8 4.2 2.3-2 1.7-4.2 1.7-4.2-.2-4.2-1.7Z" fill="#C9DB7A"/></g>`;
  const salmonCube = (x, y, a=0) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x-3.2}" y="${y-2.4}" width="6.4" height="4.8" rx="1.2" fill="#F08A5D"/><path d="M${x-1.6} ${y-2.4}l1 4.8M${x+1} ${y-2.4}l1 4.8" stroke="#FBC2A2" stroke-width=".8"/><rect x="${x-3.2}" y="${y+1.6}" width="6.4" height=".9" rx=".45" fill="#B8642E"/></g>`;
  const mushroom = (x, y, a=0) => `<g transform="rotate(${a} ${x} ${y})"><path d="M${x-3.6} ${y}a3.6 2.8 0 0 1 7.2 0Z" fill="#B88A5E"/><rect x="${x-1}" y="${y-.2}" width="2" height="2.8" rx=".8" fill="#E9D7B8"/><path d="M${x-3.6} ${y}h7.2" stroke="#E9D7B8" stroke-width=".8"/></g>`;
  const meatCube = (x, y, a=0, c='#7A3A1F', hl='#A8582E') => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x-2.6}" y="${y-2.2}" width="5.2" height="4.4" rx="1.2" fill="${c}"/><rect x="${x-2.6}" y="${y-2.2}" width="5.2" height="1.4" rx=".7" fill="${hl}"/></g>`;
  const chickCube = (x, y, a=0) => meatCube(x, y, a, '#E3B26A', '#F3D49A');
  const cutRoll = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#D9B470"/><circle cx="${x}" cy="${y}" r="${r1(r-1.2)}" fill="#F1DDAE"/><circle cx="${x}" cy="${y}" r="${r1(r-2.2)}" fill="${fill[0]}"/>${fill.slice(1).map(([dx,dy,c,rr])=>`<circle cx="${r1(x+dx)}" cy="${r1(y+dy)}" r="${rr}" fill="${c}"/>`).join('')}`;
  const berry = (x, y, c='#B8243A') => `<circle cx="${x}" cy="${y}" r="1.7" fill="${c}"/><circle cx="${x-.5}" cy="${y-.5}" r=".5" fill="#F2A2B0"/>`;

  /* Café */

  /* Pratos */

  /* Lanches */

  /* ---------- leva 4 ---------- */
  const peachHalf = (x, y, s=1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="6" ry="4.4" fill="#E9783A"/><ellipse cx="0" cy="-.4" rx="5" ry="3.6" fill="#F6B44E"/><ellipse cx=".2" cy="-.6" rx="2" ry="1.5" fill="#C9541E"/><path d="M-3.4 -1.4c.8-1.2 2-1.8 3.4-1.8" stroke="#FBD58A" stroke-width=".9" stroke-linecap="round" fill="none"/></g>`;
  const okra = (x, y, a=0) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-3 0a3 2.6 0 1 0 6 0a3 2.6 0 1 0 -6 0Z" fill="#6FA046"/><path d="M0 -2.6L0 2.6M-2.3 -1.3L2.3 1.3M2.3 -1.3L-2.3 1.3" stroke="#9CC15A" stroke-width=".7"/>${dots([[-1,-.6],[1,.6],[1,-.8],[-1,.8]],'#E4F0C8',.45)}</g>`;
  const ballF = (x, y, r=4.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8E6A2E"/><circle cx="${x}" cy="${y-.4}" r="${r1(r-.9)}" fill="#B88A3E"/>${dots([[x-1.4,y-1],[x+1.2,y-1.6],[x+.6,y+.8]],'#5E8A2A',.55)}`;

  /* ---------- Ovos: lanches ---------- */
  const devil = (x, y, a=0) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="0" cy=".8" rx="6.6" ry="4" fill="#E6DFD2"/><ellipse cx="0" cy="0" rx="6.6" ry="4" fill="#FFFFFF"/><path d="M-3.6 .4c0-2.4 1.6-3.9 3.6-3.9s3.6 1.5 3.6 3.9c0 .9-1.6 1.3-3.6 1.3s-3.6-.4-3.6-1.3Z" fill="#F7C948"/><path d="M-2.2 -.6c1.2-1 3.2-1 4.4 0M-1.2 -2.2c.8-.5 1.8-.5 2.4 0" stroke="#E2A626" stroke-width=".7" stroke-linecap="round" fill="none"/>${dots([[-1.4,.2],[1.2,-.8],[.4,.9]],'#C8402A',.42)}</g>`;
  const sand = (x, y, s=1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="10" width="22" height="5" rx="1.8" fill="#B8742E"/><rect x=".9" y="10.3" width="20.2" height="3.8" rx="1.3" fill="#EBCB8E"/><path d="M-1 10.6c1.6-1.9 2.9-1.9 4.4 0s2.9-1.9 4.4 0 2.9-1.9 4.4 0 2.9-1.9 4.4 0 2.9-1.9 4.4 0 2.4-1.6 3.4-.4v1.2h-24Z" fill="#6FA53A"/><rect x=".2" y="4.2" width="21.6" height="6" rx="2.6" fill="#F8EBB4"/>${dots([[3,6.4],[8,7.6],[12.6,6],[17.4,7.4],[5.6,8.6],[15,8.8]],'#F2BE2E',.85)}${dots([[10,8.4],[19.6,6]],'#FFFFFF',.8)}${dots([[6.6,6],[14.6,7.2],[19,8.6]],'#4E8B2F',.4)}<path d="M0 4.6V2.2A2.2 2.2 0 0 1 2.2 0h17.6A2.2 2.2 0 0 1 22 2.2v2.4Z" fill="#B8742E"/><rect x=".9" y=".9" width="20.2" height="3.4" rx="1.1" fill="#EBCB8E"/>${dots([[4,2.4],[10,2],[16,2.8]],'#D9AE6A',.5)}</g>`;
  const cloud = (x, y, s=1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 3c-2.6-.4-3.4-4-1-5.4-.6-3.4 3-5.6 5.6-4 1.4-2.6 5.4-3 7.2-.6 2.6-1.2 5.6 1 5 3.8 2.4 1 2.2 4.6-.2 5.6.2 2.6-2.4 4-4.6 3.2-1.6 2-5.4 2.2-7 .4-2.6.8-5-1-5-3Z" fill="#E9DCC0"/><path d="M-9 1.8c-2.6-.4-3.4-4-1-5.4-.6-3.4 3-5.6 5.6-4 1.4-2.6 5.4-3 7.2-.6 2.6-1.2 5.6 1 5 3.8 2.4 1 2.2 4.6-.2 5.6.2 2.6-2.4 4-4.6 3.2-1.6 2-5.4 2.2-7 .4-2.6.8-5-1-5-3Z" fill="#FFFCF4"/>${dots([[-8.6,-3.6],[-3.4,-6.6],[3,-6],[7.4,-1.6],[-6,3.4]],'#EBC77E',.9)}<circle cx="0" cy="-1" r="3.6" fill="#F3A21E"/><circle cx="-.9" cy="-1.9" r="1.1" fill="#F9C866"/></g>`;
  const avoEgg = (x, y, a=0) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-11 0c0-4.4 4-7 9.4-7 4 0 8 2 11 4.4 1.4 1.2 1.4 4 0 5.2-3 2.4-7 4.4-11 4.4C-7 7-11 4.4-11 0Z" fill="#35561E"/><path d="M-11 0c0-4.4 4-7 9.4-7 4 0 8 2 11 4.4 1.4 1.2 1.4 4 0 5.2-3 2.4-7 4.4-11 4.4C-7 7-11 4.4-11 0Z" transform="scale(.87)" fill="#C7D96E"/><path d="M-11 0c0-4.4 4-7 9.4-7 4 0 8 2 11 4.4 1.4 1.2 1.4 4 0 5.2-3 2.4-7 4.4-11 4.4C-7 7-11 4.4-11 0Z" transform="translate(-1 0) scale(.66)" fill="#E2EBA6"/><ellipse cx="-2.2" cy="0" rx="5.4" ry="3.7" fill="#FFFFFF"/><circle cx="-2.2" cy="-.2" r="2.3" fill="#F5B92E"/><circle cx="-2.9" cy="-.9" r=".75" fill="#FAD36A"/></g>`;
  /* ---------- Bolos (cobertura muda com a escolha) ---------- */
  const TOPC = {casquinha:['#4A2C1E','#3B2216'], brigadeiro:['#3E2418','#2E1A10'], ganache:['#2E1A12','#1F110A'], 'calda-laranja':['#F7B34A','#E89A2E'], 'glace-limao':['#F8F6EE','#E6E2D6'], 'calda-coco':['#F6F1E4','#E4DCC8'], 'acucar-canela':['#C78A4E','#A86B3C'], goiabada:['#9E2A2B','#7E1E20']};
  const CK = {
    cenoura:{s:'#EF8A3A', s2:'#D9732A', nat:'#E9A050', badge:B(BADGE.carrot)},
    banana:{s:'#E9C277', s2:'#D7AC5C', nat:'#D9A85C', badge:B(BADGE.banana)},
    milho:{s:'#F5D45C', s2:'#E6BF3E', nat:'#E8AE3A', badge:B(BADGE.corn)},
    fuba:{s:'#EDC965', s2:'#DDB34C', nat:'#D99E3A', badge:B(BADGE.coffee), extra:dots([[24,25],[34,23.4],[40,26.6]],'#7E5A2E',.6)},
    chocolate:{s:'#6A3A26', s2:'#56301E', nat:'#4A2C1E', badge:''},
    laranja:{s:'#F5B74E', s2:'#E5A03A', nat:'#E9A050', badge:B(BADGE.orange)},
    limao:{s:'#F4E3A0', s2:'#E6D186', nat:'#E3C770', badge:B(BADGE.lemon)},
    coco:{s:'#F7EDD8', s2:'#E9DCC0', nat:'#E8D2A6', badge:B(BADGE.coconut,42,38,1.15)},
    aipim:{s:'#F0D48A', s2:'#E0C070', nat:'#C98A3A', badge:B(BADGE.cassava), short:true},
    formigueiro:{s:'#F6E6C2', s2:'#E9D5A8', nat:'#E3C98E', badge:'', inc:dots([[14,33],[19,37],[24,36],[27,41],[16,40],[22,43],[35,36],[40,38],[46,33],[50,36],[43,42],[37,43],[48,40],[33,41]],'#3B2216',.85)},
    maca:{s:'#D9A86A', s2:'#C69252', nat:'#C78A4E', badge:B(BADGE.apple), inc:[[16,35],[24,40],[37,38],[46,34],[42,42]].map(([x,y])=>`<rect x="${x-1.6}" y="${y-1.4}" width="3.2" height="2.8" rx=".6" fill="#F4E3B8"/>`).join('')},
    cuca:{s:'#F1D488', s2:'#E3C16E', nat:'#E8C27A', badge:B(BADGE.banana), crumb:true},
    'cuca-pessego':{s:'#F1D488', s2:'#E3C16E', nat:'#E8C27A', badge:B(BADGE.peach), crumb:true}
  };
  function cakeIcon(id, topId){
    const k = CK[id] || {s:'#E9C277', s2:'#D7AC5C', nat:'#D9A85C'};
    const t = topId && topId!=='nenhuma' ? TOPC[topId] : null;
    let extra = k.extra || '';
    if(t && topId==='brigadeiro') extra += dots([[22,25],[28,23.4],[35,24.4],[41,26.6],[30,28],[37,28.4],[25,27.6]],'#1F110A',.75);
    if(t && topId==='calda-coco') extra += dots([[22,25],[29,23.6],[36,24.6],[42,26.6],[31,28.4],[26,27]],'#FFFFFF',.9);
    if(t && topId==='acucar-canela') extra += dots([[22,25],[29,23.6],[36,24.6],[42,26.6],[31,28.4]],'#F6E7C8',.7);
    if(k.crumb) extra += [[18,26.6],[23,24.4],[28,22.6],[34,22],[40,23.6],[45,26],[25,28.6],[32,27.6],[38,28.6],[29,25],[36,25.6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.7" fill="#F4DFA6"/><circle cx="${x-.4}" cy="${y-.4}" r=".7" fill="#FBEFC8"/>`).join('');
    const bands = k.short ? [[11, k.s2, k.s]] : [[16, k.s2, k.s]];
    const drip = !!t && topId!=='acucar-canela';
    const top = t ? t[0] : k.nat;
    let svg = `${plate(49,25)}${faces(bands)}${k.inc||''}${topFace(top)}${drip ? drips(t[1]) + topFace(top) : ''}${extra}${k.badge||''}`;
    if(k.short) svg = svg.replace(/<path d="M10 27L34 20L54 26L30 33Z"/g, '<path d="M10 27L34 20L54 26L30 33Z"');
    return svg;
  }
  const GENERIC = c => `${plate()}<path d="M16 42c0-6 7-10 16-10s16 4 16 10c0 4-7 6-16 6s-16-2-16-6Z" fill="${c}"/><path d="M21 37c3-2 7-3 11-3" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
  return {I, cakeIcon, GENERIC, CK};
})();

/* =========================================================
   ILUSTRAÇÕES v2 (11/11/2026): comida ocupando o quadro, luz de cima-esquerda,
   base + sombra + brilho. Substitui as entradas de ILL.I e o gerador de bolos.
   ========================================================= */
(()=>{ const N = ILL.I;
/* ---------- kit v2: luz de cima-esquerda, comida ocupando o quadro, base + sombra + brilho ---------- */
const gsh = (rx=23, cy=57.6) => `<ellipse cx="32" cy="${cy}" rx="${rx}" ry="3" fill="#1D1A14" opacity=".13"/>`;
const plate = (cy=42, rx=28, c='#FFFFFF', well='#F2EDE3', under='#CFC7B8') => { const ry = +(rx*.42).toFixed(1);
  return `${gsh(rx-5, cy+ry+3.4)}<ellipse cx="32" cy="${cy+2.4}" rx="${rx}" ry="${ry}" fill="${under}"/><ellipse cx="32" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="32" cy="${cy+.7}" rx="${+(rx*.76).toFixed(1)}" ry="${+(ry*.72).toFixed(1)}" fill="${well}"/><path d="M${32-rx+3} ${cy-2}a${rx-3} ${+(ry-1.6).toFixed(1)} 0 0 1 ${rx-6}-${+(ry-2.6).toFixed(1)}" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="1.4" stroke-linecap="round" fill="none"/>`; };
const dots = (pts, c, r=1) => pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const seeds = (pts, c, rx=1.05, ry=.55) => pts.map(([x,y,a])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a||0} ${x} ${y})" fill="${c}"/>`).join('');
const G = (x, y, a, s, inner) => `<g transform="translate(${x} ${y})${a ? ` rotate(${a})` : ''}${s && s!==1 ? ` scale(${s})` : ''}">${inner}</g>`;
const leaf = (x, y, a=0, s=1, c='#4E8B2F', c2='#7FB04A') => G(x,y,a,s,`<path d="M-3.4 0C-2-2.4 2-2.6 3.6 0 2 2.2-2 2.4-3.4 0Z" fill="${c}"/><path d="M-2.4 0h4.8" stroke="${c2}" stroke-width=".5"/>`);
const herbs = (pts, c='#4E8B2F') => pts.map(([x,y,a])=>`<ellipse cx="${x}" cy="${y}" rx="1.5" ry=".8" transform="rotate(${a||-20} ${x} ${y})" fill="${c}"/>`).join('');
const sprig = (x, y, a=0, s=1, c='#3F7D2B') => G(x,y,a,s,`<g stroke="${c}" stroke-width=".9" stroke-linecap="round" fill="none"><path d="M0 3.4c.8-2.4.6-4.6-.4-6.800M-.1 1.200l-2.200-1.400M0 0l2.300-1.500M-.3-1.500l-2.100-1M-.4-2.400l2.100-1.200"/></g>`);
const steam = (x, y) => `<g stroke="#A9A295" stroke-linecap="round" fill="none" opacity=".7"><path d="M${x-7} ${y+7}c-3-3.4 3-5.4 0-9.4" stroke-width="2"/><path d="M${x} ${y+6}c-3.4-3.800 3.400-6 0-10.600" stroke-width="2.300"/><path d="M${x+7} ${y+7}c-3-3.400 3-5.400 0-9.400" stroke-width="2"/></g>`;
const rnd = seed => { let r = seed; return () => { r = (r*9301 + 49297) % 233280; return r/233280 } };
/* ovos */
const egg = (x, y, s=1, a=0) => G(x,y,a,s,`<path d="M-9.4 1.2c-.8-4.6 3.4-7.600 8-7.200 3.800-2 9.600-.4 10.400 4 2 2.400.6 6-2.600 6.600-2.600 2.400-8.600 2.600-11.600.6-2.600-.2-4.200-1.800-4.200-4Z" fill="#E9E2D4"/><path d="M-9.4 .2c-.8-4.600 3.400-7.600 8-7.200 3.800-2 9.600-.4 10.400 4 2 2.400.6 6-2.600 6.600-2.600 2.400-8.600 2.600-11.600.6-2.600-.2-4.200-1.800-4.200-4Z" fill="#FFFFFF"/><circle cx=".6" cy="-1.2" r="4.1" fill="#F29F18"/><path d="M-2.7-2.3a3.600 3.600 0 0 1 5.200-1.900" stroke="#FBCB55" stroke-width="1.300" stroke-linecap="round" fill="none"/><circle cx="-1.2" cy="-2.7" r=".7" fill="#FFF3C9"/>`);
const eggH = (x, y, s=1, a=0, yolk='#F4A81C') => G(x,y,a,s,`<ellipse cx="0" cy=".9" rx="5.4" ry="4" fill="#DDD5C5"/><ellipse cx="0" cy="0" rx="5.4" ry="4" fill="#FFFFFF"/><ellipse cx="0" cy=".1" rx="2.700" ry="2.200" fill="${yolk}"/><path d="M-1.700-.6a2 1.600 0 0 1 2.600-.9" stroke="#FBD05E" stroke-width=".8" stroke-linecap="round" fill="none"/>`);
/* grãos, montes e pedaços */
const rice = (x, y, w=22, h=14, c='#FFFFFF', c2='#E6DECE', c3='#E9E1D0') => { const a = w/2, k = +(h*1.3).toFixed(1), R = rnd(Math.round(x*7+y*13+w));
  let g = ''; for(let i=0;i<Math.round(w/2.2);i++){ const px = x + (R()-.5)*w*.7, py = y - 1.5 - R()*h*.62; g += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="1.05" ry=".5" transform="rotate(${Math.round(R()*180)} ${px.toFixed(1)} ${py.toFixed(1)})" fill="${c3}"/>` }
  return `<path d="M${x-a} ${y+1.2}C${x-a} ${y+1.2-k} ${x+a} ${y+1.2-k} ${x+a} ${y+1.2}c0 ${+(w*.16).toFixed(1)}-${w} ${+(w*.16).toFixed(1)}-${w} 0Z" fill="${c2}"/><path d="M${x-a+.8} ${y}C${x-a+.8} ${y-k} ${x+a-.8} ${y-k} ${x+a-.8} ${y}c0 ${+(w*.13).toFixed(1)}-${w-1.6} ${+(w*.13).toFixed(1)}-${w-1.6} 0Z" fill="${c}"/>${g}`; };
const mound = (x, y, w, h, c, c2, hi) => { const a = w/2, k = +(h*1.3).toFixed(1);
  return `<path d="M${x-a} ${y+1.2}C${x-a} ${y+1.2-k} ${x+a} ${y+1.2-k} ${x+a} ${y+1.2}c0 ${+(w*.16).toFixed(1)}-${w} ${+(w*.16).toFixed(1)}-${w} 0Z" fill="${c2}"/><path d="M${x-a+.8} ${y}C${x-a+.8} ${y-k} ${x+a-.8} ${y-k} ${x+a-.8} ${y}c0 ${+(w*.13).toFixed(1)}-${w-1.6} ${+(w*.13).toFixed(1)}-${w-1.6} 0Z" fill="${c}"/>${hi ? `<path d="M${+(x-a*.55).toFixed(1)} ${+(y-h*.45).toFixed(1)}c${+(a*.2).toFixed(1)}-${+(h*.3).toFixed(1)} ${+(a*.5).toFixed(1)}-${+(h*.42).toFixed(1)} ${+(a*.8).toFixed(1)}-${+(h*.42).toFixed(1)}" stroke="${hi}" stroke-width="1.5" stroke-linecap="round" fill="none"/>` : ''}`; };
const sticks = (cx, cy, n, seed, w=15, h=7.5, cols=['#D99A16','#F5C83A','#FBE08A']) => { let o = ''; const R = rnd(seed);
  for(let i=0;i<n;i++){ const x = cx+(R()-.5)*w, y = cy+(R()-.5)*h, a = R()*180, l = 3.6+R()*2.4; o += `<rect x="${(x-l/2).toFixed(1)}" y="${(y-.5).toFixed(1)}" width="${l.toFixed(1)}" height="1.05" rx=".5" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${cols[i%cols.length]}"/>` } return o };
const cube = (x, y, s=1, c='#7C3F1F', c2='#4E2310', a=0) => G(x,y,a,s,`<path d="M-4.6 -.6l4.600-2 4.800 1.400v3.600l-4.800 1.800-4.600-1.600Z" fill="${c2}"/><path d="M-4.6-.6l4.600-2 4.800 1.400-4.800 1.900Z" fill="${c}"/>`);
const strip = (x, y, a, w=6.4, c='#84462A', c2='#5F2D17') => G(x,y,a,1,`<rect x="${-w/2}" y="-1.7" width="${w}" height="3.6" rx="1.5" fill="${c2}"/><rect x="${-w/2}" y="-1.7" width="${w}" height="2.3" rx="1.15" fill="${c}"/>`);
const coin = (x, y, s=1, c='#F08A24', c2='#D2701A', c3='#F7B25A') => G(x,y,0,s,`<ellipse cx="0" cy=".6" rx="3.2" ry="1.9" fill="${c2}"/><ellipse cx="0" cy="0" rx="3.200" ry="1.900" fill="${c}"/><ellipse cx="0" cy="0" rx="1.500" ry=".8" fill="${c3}"/>`);
const chunk = (x, y, s=1, c='#F4DC92', c2='#E3BF63', hi='#FFF2C4', a=0) => G(x,y,a,s,`<path d="M-4.2 .6c-1.400-1.200-1.200-3 .2-4 1.900-1.600 5.400-1.600 7.400 0 1.400 1.200 1 3.400-.6 4.200-2 1-4.800 1-6.600-.2-.1 0-.3-.1-.4 0Z" fill="${c2}"/><path d="M-4.2 0c-1.400-1.100-1.200-2.800.2-3.800 1.900-1.600 5.400-1.600 7.400 0 1.400 1.200 1 3-.6 3.800-2 1-4.800 1-6.600-.2-.1 0-.3 0-.4.2Z" fill="${c}"/><path d="M-2.600-2.600c1-.8 2.400-1 3.600-.8" stroke="${hi}" stroke-width=".9" stroke-linecap="round" fill="none"/>`);
const mush = (x, y, a=0, s=1) => G(x,y,a,s,`<path d="M-3.4 0a3.400 2.800 0 0 1 6.800 0c0 .9-1.400.9-2.200.9v1.700a1.200 1.200 0 0 1-2.400 0V.9C-2 .9-3.400.9-3.400 0Z" fill="#EFE0C4"/><path d="M-2.300-.5a2.300 1.800 0 0 1 3-1.300" stroke="#FFF6E4" stroke-width=".7" stroke-linecap="round" fill="none"/>`);
const floret = (x, y, s=1, a=0) => G(x,y,a,s,`<path d="M-1.300 1.500h2.600l.9 4.300h-4.400Z" fill="#8DB85A"/><circle cx="-3" cy="0" r="3" fill="#3F7D2B"/><circle cx="3" cy="0" r="3" fill="#3F7D2B"/><circle cx="0" cy="-2.600" r="3.500" fill="#4E9234"/><circle cx="-1.200" cy="-3.600" r="1.300" fill="#6FB049"/><circle cx="-3.600" cy="-.8" r=".9" fill="#5FA03E"/>`);
const cuke = (x, y, s=1) => G(x,y,0,s,`<ellipse cx="0" cy=".9" rx="5" ry="3.3" fill="#3F7D2B"/><ellipse cx="0" cy="0" rx="5" ry="3.300" fill="#5E9B3B"/><ellipse cx="0" cy="0" rx="4" ry="2.500" fill="#DDEFBB"/><ellipse cx="0" cy="0" rx="2.200" ry="1.300" fill="#C6E39A"/>${dots([[-1.2,-.2],[.2,.5],[1.3,-.3]],'#F4FAE3',.38)}`);
const tomS = (x, y, s=1) => G(x,y,0,s,`<ellipse cx="0" cy=".8" rx="4.6" ry="3" fill="#B52E19"/><ellipse cx="0" cy="0" rx="4.600" ry="3" fill="#E4553A"/><ellipse cx="0" cy="0" rx="3.300" ry="2" fill="#F07A5E"/>${dots([[-1.5,-.3],[0,.7],[1.5,-.3]],'#FBD9C6',.45)}`);
const tomC = (x, y, s=1, c='#DF4A2E') => G(x,y,0,s,`<circle cx="0" cy="0" r="3" fill="${c}"/><path d="M-1.800-1a2.200 2.200 0 0 1 2.200-1.200" stroke="#F7A08A" stroke-width=".9" stroke-linecap="round" fill="none"/><path d="M0-3l-.9-.9M0-3l.9-.9" stroke="#3F7D2B" stroke-width=".8" stroke-linecap="round"/>`);
const lemon = (x, y, a=0, s=1, c='#E4C534', c2='#FBF3B4') => G(x,y,a,s,`<path d="M-7 0a7 7 0 0 0 14 0Z" fill="${c}"/><path d="M-5.6 0a5.600 5.600 0 0 0 11.200 0Z" fill="${c2}"/><path d="M0 0v5.200M0 0l-3.800 3.800M0 0l3.800 3.800" stroke="${c}" stroke-opacity=".7" stroke-width=".9"/><path d="M-7 0h14" stroke="${c}" stroke-width="1"/>`);
const shrimp = (x, y, a=0, s=1) => G(x,y,a,s,`<path d="M-4.800 2.200c-1.800-3.800 1-7.600 5-7.400 3.400.2 5.600 3 5 6l-2.600-.4c.2-1.600-.8-3-2.600-3.200-2.200-.2-3.600 1.800-2.600 4Z" fill="#F0764A"/><path d="M-4.800 2.200c-1.800-3.800 1-7.600 5-7.400 1.200.1 2.300.5 3.100 1.100-3.400-.9-6.700 1.500-5.900 5.300Z" fill="#F9A17C"/><path d="M-2.400-3.600l1 1.900M.4-4.600l.2 2.100M3-3.600l-.8 1.900" stroke="#D95A32" stroke-width=".6" stroke-linecap="round"/><path d="M-4.800 2.200l-2.400 1.400 1-2.600M-4.800 2.200l-1 2.600" stroke="#E0623A" stroke-width="1.100" stroke-linecap="round"/>`);
const chick = (x, y, s=1, a=0, c='#D99240', c2='#B46E26', hi='#EFB868') => G(x,y,a,s,`<path d="M-8 1c-.8-3.600 2.600-6.400 7.200-6.600 4.600-.2 8.400 2 8.800 5.400.4 3.600-3.200 5.800-8 5.800-4.400 0-7.400-1.600-8-4.600Z" fill="${c2}"/><path d="M-8 0c-.8-3.600 2.600-6.400 7.200-6.600 4.600-.2 8.400 2 8.800 5.400.4 3.600-3.200 5.800-8 5.800-4.400 0-7.400-1.600-8-4.600Z" fill="${c}"/><path d="M-5.200-2.400c1.400-1.600 3.600-2.400 6-2.400" stroke="${hi}" stroke-width="1.400" stroke-linecap="round" fill="none"/><path d="M-3.600 1.600l2-3.600M0 2.600l2-4M3.600 2l1.600-3" stroke="${c2}" stroke-width="1" stroke-linecap="round" opacity=".8"/>`);
const drum = (x, y, a=0, s=1) => G(x,y,a,s,`<rect x="6" y="-1.300" width="8" height="2.600" rx="1.300" fill="#F3EAD8"/><circle cx="14.200" cy="-1.300" r="1.700" fill="#F3EAD8"/><circle cx="14.200" cy="1.300" r="1.700" fill="#F3EAD8"/><path d="M-9 .8c0-4.400 3.600-7.200 8-6.800 4 .4 7.400 3.200 8.400 5.400.5 1 .4 2.200-.4 3-1.800 1.800-5.200 3.600-9 3.600-4 0-7-2-7-5.200Z" fill="#B46E26"/><path d="M-9-.2c0-4.400 3.600-7.200 8-6.800 4 .4 7.400 3.200 8.400 5.400.5 1 .4 2.200-.4 3-1.800 1.800-5.200 3.600-9 3.600-4 0-7-2-7-5.200Z" fill="#D99240"/><path d="M-6-2.800c1.400-1.800 3.400-2.600 5.600-2.400" stroke="#EFB868" stroke-width="1.500" stroke-linecap="round" fill="none"/>`);
const toast = (x, y, s=1, a=0, c='#EBCB8E', crust='#B8742E') => G(x,y,a,s,`<path d="M-10 4.500l14-3.700 6.500 5.200v2.400l-14 3.800-6.500-5.300Z" fill="${crust}"/><path d="M-10 4.500l14-3.700 6.500 5.200-14 3.800Z" fill="${c}" stroke="${crust}" stroke-width="1.200" stroke-linejoin="round"/>`);
const beans = (pts, c, c2) => pts.map(([x,y,a])=>`<ellipse cx="${x}" cy="${y}" rx="1.9" ry="1.25" transform="rotate(${a||0} ${x} ${y})" fill="${c}"/>${c2 ? `<ellipse cx="${x-.4}" cy="${y-.3}" rx=".7" ry=".35" transform="rotate(${a||0} ${x} ${y})" fill="${c2}"/>` : ''}`).join('');
/* recipientes */
const bowl = ({c='#F7F3EA', c2='#E4DCCB', rim='#FFFFFF', rim2='#DAD2C2', band, band2, soup='#EFD27A', soup2} = {}) => `${gsh(17,58)}<rect x="23.5" y="52" width="17" height="4.6" rx="2.2" fill="${c2}"/><rect x="23.5" y="51.2" width="17" height="3.6" rx="1.8" fill="${c}"/><path d="M5 29.5c0 13.500 11.500 23.500 27 23.500s27-10 27-23.500Z" fill="${c}"/><path d="M59 29.500C59 43 47.500 53 32 53c-1.600 0-3.200-.1-4.700-.3C40 51 50 42 51.500 29.500Z" fill="${c2}"/>${band ? `<path d="M6.300 35.500c.5 1.800 1.200 3.500 2.100 5h47.200c.9-1.500 1.600-3.200 2.100-5Z" fill="${band}"/><path d="M51.200 35.500c-.6 1.800-1.400 3.500-2.400 5h6.800c.9-1.500 1.600-3.200 2.100-5Z" fill="${band2 || band}"/>` : ''}<path d="M10.500 34c1.500 7 6 12.500 12.500 15.500" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="2.200" stroke-linecap="round" fill="none"/><ellipse cx="32" cy="29.800" rx="27" ry="8.200" fill="${rim2}"/><ellipse cx="32" cy="29" rx="27" ry="8.200" fill="${rim}"/><ellipse cx="32" cy="29.600" rx="23.600" ry="6.400" fill="${soup}"/>${soup2 ? `<ellipse cx="31" cy="29.200" rx="19" ry="4.600" fill="${soup2}"/>` : ''}`;
const spoon = () => `<path d="M51 12.500c1-.9 2.500-.7 3.200.4.6 1 .3 2.200-.6 2.900L41 26.500l-2-2.800Z" fill="#B9BEC6"/><path d="M51.500 13.400l-11.300 10" stroke="#E4E7EB" stroke-width="1" stroke-linecap="round"/>`;
const pot = ({c='#B5352A', c2='#972920', hi='#DB6A5C', hd='#7A1E18', hd2='#A5382D', rim='#C4463A', rim2='#801F19', inner='#6B3317', inner2='#8F4B22'} = {}) => `${gsh(23,58)}<rect x="3.5" y="31.5" width="10" height="5.2" rx="2.6" fill="${hd}"/><rect x="50.500" y="31.500" width="10" height="5.200" rx="2.600" fill="${hd}"/><path d="M5.500 33h5M52.500 33h5" stroke="${hd2}" stroke-width="1" stroke-linecap="round"/><path d="M10.500 28h43v17.500A9.500 9.500 0 0 1 44 55H20a9.500 9.500 0 0 1-9.500-9.500Z" fill="${c}"/><path d="M46.500 28h7v17.500A9.500 9.500 0 0 1 44 55h-2.500c3.400-2 5-5.500 5-10Z" fill="${c2}"/><rect x="14" y="35" width="3.200" height="13" rx="1.600" fill="${hi}"/><rect x="19" y="35" width="1.600" height="7" rx=".8" fill="${hi}" opacity=".7"/><ellipse cx="32" cy="28" rx="21.500" ry="6.800" fill="${rim2}"/><ellipse cx="32" cy="27.600" rx="21.500" ry="6.800" fill="${rim}"/><ellipse cx="32" cy="28.200" rx="19" ry="5.400" fill="${inner}"/><path d="M14.500 27.200c3-2.600 9.500-4.200 17.500-4.200" stroke="${inner2}" stroke-width="1.600" stroke-linecap="round" fill="none"/>`;
const pan = (surf='#3A3833', surf2) => `${gsh(22,57.6)}<path d="M49 37.500l12-7.500" stroke="#211F1C" stroke-width="5.800" stroke-linecap="round"/><path d="M52.500 34.300l6.500-4" stroke="#4A4740" stroke-width="1.600" stroke-linecap="round"/><ellipse cx="29" cy="43.200" rx="26" ry="12.400" fill="#1C1A17"/><ellipse cx="29" cy="40.600" rx="26" ry="12.400" fill="#35332E"/><path d="M6 38.500c2.500-5.500 11-9.300 21-9.800" stroke="#5C5952" stroke-width="1.300" stroke-linecap="round" fill="none"/><ellipse cx="29" cy="41.200" rx="22.400" ry="10" fill="${surf}"/>${surf2 ? `<ellipse cx="28" cy="40.400" rx="17" ry="6.800" fill="${surf2}"/>` : ''}`;
const dishR = ({c='#F4EFE6', c2='#D5CCBB', food='#E9B85A'} = {}) => `${gsh(25,58.4)}<path d="M4 33h56v13a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8Z" fill="${c2}"/><rect x="4" y="21" width="56" height="27" rx="8" fill="${c}"/><path d="M8.500 31c.5-3.500 3-5.800 7-5.800h14" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="1.400" stroke-linecap="round" fill="none"/><rect x="9" y="25" width="46" height="19" rx="5" fill="${food}"/>`;
const tray = (paper='#EFE6D2') => `${gsh(26,58.4)}<path d="M3 32h58v12.500a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7Z" fill="#33373D"/><rect x="3" y="19" width="58" height="28" rx="7" fill="#555B63"/><path d="M7 28c.6-3 2.800-5 6.400-5h12" stroke="#7C838C" stroke-width="1.300" stroke-linecap="round" fill="none"/><rect x="7.500" y="22.500" width="49" height="21" rx="4" fill="${paper}"/>`;
const board = (c='#C9935A', c2='#A8743E') => `${gsh(25,58.2)}<rect x="4" y="39.500" width="56" height="15" rx="5.500" fill="${c2}"/><rect x="4" y="37" width="56" height="14" rx="5.500" fill="${c}"/><path d="M10 41.500h20M36 41.500h14M14 46h10M30 46.300h22" stroke="${c2}" stroke-width=".8" stroke-linecap="round" opacity=".6"/>`;
/* sanduíche em corte lateral: pão, recheio (mid, coords locais x 0..24, y 4..10), pão */
const lett = (y=10.4, c='#6FA53A', c2='#4E8B2F') => `<path d="M-1.200 ${y+.6}c1.600-2.100 3-2.100 4.500 0s3-2.100 4.500 0 3-2.100 4.500 0 3-2.100 4.500 0 3-2.100 4.500 0 2.600-1.800 3.600-.4v1.400h-26Z" fill="${c2}"/><path d="M-1.200 ${y}c1.600-2.100 3-2.100 4.500 0s3-2.100 4.500 0 3-2.100 4.500 0 3-2.100 4.500 0 3-2.100 4.500 0 2.600-1.800 3.600-.4v1h-26Z" fill="${c}"/>`;
const sandw = (x, y, s, mid, bread='#EBCB8E', crust='#B8742E') => G(x,y,0,s,`<path d="M0 10.500h24v3.300a2.200 2.200 0 0 1-2.200 2.200H2.200A2.200 2.200 0 0 1 0 13.800Z" fill="${crust}"/><rect x="1" y="10.800" width="22" height="3.900" rx="1.300" fill="${bread}"/>${mid}<path d="M0 4.800V2.400A2.400 2.400 0 0 1 2.400 0h19.200A2.400 2.400 0 0 1 24 2.400v2.400Z" fill="${crust}"/><rect x="1" y="1" width="22" height="3.600" rx="1.200" fill="${bread}"/>${dots([[5,2.600],[11,2.200],[17.500,3]],'#DDB06E',.5)}<path d="M2.500 1.800h9" stroke="#F8E4BA" stroke-width=".8" stroke-linecap="round"/>`);
/* fatia em bloco 3D (tortas, lasanhas, bolos): faces com camadas [deslocamento, altura, cor] */
const blk = ({front='#F29C3A', side='#D87E26', top='#E9B24A', fl=[], sl=[], h=14, extra='', topExtra=''} = {}) => `<path d="M13 31.500l25 6.300v${h}l-25-6.300Z" fill="${front}"/><path d="M38 37.800l15-7.300v${h}L38 ${37.8+h}Z" fill="${side}"/>${fl.map(([o,hh,c])=>`<path d="M13 ${31.5+o}l25 6.300v${hh}l-25-6.300Z" fill="${c}"/>`).join('')}${sl.map(([o,hh,c])=>`<path d="M38 ${37.8+o}l15-7.300v${hh}l-15 7.300Z" fill="${c}"/>`).join('')}${extra}<path d="M13 31.500l15-7.300 25 6.300-15 7.300Z" fill="${top}" stroke="${top}" stroke-width="1" stroke-linejoin="round"/>${topExtra}`;
const jar = (layers, top='') => `${gsh(15,58)}<rect x="16.500" y="15.500" width="31" height="40" rx="7.500" fill="#FFFFFF" fill-opacity=".6" stroke="#C3CDD6" stroke-width="1.200"/>${layers.map(([y,c])=>`<path d="M19.500 ${y}H44.500V47.500a5 5 0 0 1-5 5H24.500a5 5 0 0 1-5-5Z" fill="${c}"/>`).join('')}${top}<path d="M21.500 21v26" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/><ellipse cx="32" cy="16" rx="15.500" ry="3" fill="none" stroke="#C3CDD6" stroke-width="1.200"/>`;
const stack = (n, cTop='#E9B24A', cEdge='#C98A2E', hi='#F6D27E', y0=47, rx=17, step=4.2) => { let o=''; for(let i=0;i<n;i++){ const y = y0 - i*step, dx = (i%2 ? 1.2 : -1); o += `<ellipse cx="${32+dx}" cy="${y+2}" rx="${rx}" ry="6.200" fill="${cEdge}"/><ellipse cx="${32+dx}" cy="${y}" rx="${rx}" ry="6.200" fill="${cTop}"/>` } return o + `<path d="M${32-rx+5} ${y0-(n-1)*step-1}c2.500-2.600 6.500-3.800 11-3.800" stroke="${hi}" stroke-width="1.400" stroke-linecap="round" fill="none"/>` };

/* Ovos turcos */
N['ovos-turcos'] = `${gsh(24,58)}<ellipse cx="32" cy="43.6" rx="29" ry="13.4" fill="#CFC7B8"/><ellipse cx="32" cy="40.6" rx="29" ry="13.4" fill="#FFFFFF"/><ellipse cx="32" cy="41" rx="25.4" ry="11.2" fill="#F7F3EA"/>
<path d="M10 41c2-5.6 11-9 22-9s20 3.4 22 9" stroke="#EAE2D2" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M14.5 44.5c4 3.8 10.5 5.8 17.5 5.8 7.4 0 14-2.2 17.8-6.2" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" fill="none"/>
<path d="M10.6 40.4c2.4 4.6 7 7 12 7.4 2 .2 3-1 2.4-2.4-.8-1.8-4-1.4-7-2.4-3-1-4.6-3.4-6.2-3.8-.8-.2-1.5.5-1.2 1.2Z" fill="#E4572B"/><path d="M13 41.8c2 2.4 5 3.6 8 4" stroke="#F59A4C" stroke-width="1.1" stroke-linecap="round" fill="none"/>
<path d="M37 49.4c5.6-.4 11.6-2.6 15.4-6.8.8-.9 0-2.2-1.2-1.8-3.2 1-5.2 3.6-9.2 4.8-2.6.8-5.4.4-6.4 1.8-.7 1 .2 2.1 1.4 2Z" fill="#E4572B"/><path d="M40 47.6c4-.6 7.6-2.2 10.4-4.6" stroke="#F59A4C" stroke-width="1.1" stroke-linecap="round" fill="none"/>
<path d="M27 31.6c3.4-1.4 9.4-1.4 13 .2 1 .5.7 1.8-.4 1.9-3.6.3-8.4.5-12 .1-1.2-.1-1.6-1.7-.6-2.2Z" fill="#E4572B"/>
${egg(23.5,39.2,1.02,-8)}${egg(41,40.2,.98,12)}
${dots([[31,45.6],[34.5,35],[16,37],[48.5,38.5],[29.5,48.4]],'#A82A17',.62)}${dots([[33,46.4],[19.5,34.8],[46,35.6]],'#2E2A24',.4)}
<g stroke="#3F7D2B" stroke-width=".9" stroke-linecap="round" fill="none"><path d="M31.5 37.5c.8 2.4.6 4.6-.4 6.6M31.6 39.6l-2.2-1.4M31.7 40.8l2.3-1.5M31.4 42.3l-2.1-1M31.3 43.2l2.1-1.2"/><path d="M47 45.4c1.6-1.2 3.2-1.6 5-1.4M48.6 44.5l.2-1.8M50.2 44.1l1-1.5"/><path d="M14 36.4c1.4-1.4 3-2 4.8-1.8M15.6 35.3l-.4-1.7M17.2 34.7l.8-1.5"/></g>`;

/* Salmão com crosta de gergelim */
N['salmao-gergelim'] = `${plate(43,29)}
${cuke(13.5,40.5)}${cuke(19,36.2)}${cuke(15.5,45.6,.92)}
<path d="M26 47.4l25.5-7v-7.8L26 39.6Z" fill="#F0835C"/><path d="M26 47.4l-7.5-9.8v-7.4l7.5 9.4Z" fill="#D2623F"/>
<path d="M26 44.2l25.5-7" stroke="#D96F4A" stroke-width="1" opacity=".55"/>
<g stroke="#FBD3BC" stroke-width="1.1" stroke-linecap="round" fill="none"><path d="M31.5 38.5c-1 2.4-1 4.6-.2 7.2M37.5 36.8c-1 2.4-1 4.6-.2 7.2M43.5 35.2c-1 2.4-1 4.6-.2 7.2M48.6 33.8c-.8 2.2-.8 4.2-.2 6.6"/></g>
<path d="M18.5 30.2L44 23.4l7.5 9.2L26 39.6Z" fill="#E9D5A6" stroke="#E9D5A6" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M26 39.6l25.5-7" stroke="#C59B58" stroke-width="1.3" stroke-linecap="round"/><path d="M18.5 30.2l7.5 9.4" stroke="#B88A4A" stroke-width="1.3" stroke-linecap="round"/>
<path d="M22 30.4l20-5.3" stroke="#F6E9C6" stroke-width="1.6" stroke-linecap="round"/>
${seeds([[25,32.5,-20],[30,34.8,30],[34,30.2,-40],[39,33,10],[43,28.4,-25],[37,27.6,40],[29,30,15],[45,31.8,-10],[32.5,36.6,-30],[41,35.4,25]],'#2B2620')}${seeds([[27.5,34.4,40],[32,32.2,-15],[36.5,31.8,20],[40.5,29.6,-35],[46.5,30,30],[35,35.2,-5],[24.5,30.6,10],[43.5,33.8,-40]],'#FFF8E2')}
<g transform="translate(50 45.5) rotate(-18)"><path d="M-7 0a7 7 0 0 0 14 0Z" fill="#E4C534"/><path d="M-5.6 0a5.6 5.6 0 0 0 11.2 0Z" fill="#FBF3B4"/><path d="M0 0v5.2M0 0l-3.8 3.8M0 0l3.8 3.8" stroke="#EADB6E" stroke-width=".9"/><path d="M-7 0h14" stroke="#F3DE5A" stroke-width="1"/></g>
${seeds([[36,49.6,20],[41,48,-30],[22.5,49.4,10]],'#2B2620')}${leaf(31,50.2,-12,.8)}`;

/* Strogonoff de carne */

N['strogonoff-carne'] = `${plate(43,29)}
<path d="M25 47.5c-1-8.5 5-16 16-16.5 9-.4 15.5 4.5 15.5 10.5 0 6-7 9.5-17 9.5-7 0-13.8-.5-14.5-3.5Z" fill="#C97435"/>
<path d="M27 46.5c-.5-7.5 5-13.5 14.5-13.9 7.6-.3 13 3.7 13 8.9 0 5-6 8-15 8-6 0-12-.4-12.5-3Z" fill="#E09552"/>
<path d="M31 40c3-3.4 8-5 13-4.6M33 45.6c5 1 11 .6 15.6-1.6" stroke="#F0B479" stroke-width="1.3" stroke-linecap="round" fill="none"/>
${strip(35,43.2,-18)}${strip(43.5,45.6,12,6)}${strip(48.5,40.6,-35,5.6)}${strip(31.5,47,25,5)}
${mush(40,40.6,-15,1.05)}${mush(50,45.4,20,.9)}${mush(30.5,42,10,.8)}
<path d="M8.5 44.5c-.8-8 4.5-15.5 12-15.5s12.3 6.5 11.5 15c-.2 2.6-5.5 4-11.8 4s-11.4-1.2-11.7-3.5Z" fill="#E6DECE"/>
<path d="M9.5 43.3c-.5-7.3 4.2-13.8 11-13.8s11 5.8 10.5 13.3c-.2 2.3-5 3.6-10.8 3.6s-10.5-1-10.7-3.1Z" fill="#FFFFFF"/>
${seeds([[14,38,30],[18,34.5,-20],[22.5,37.5,60],[26,41,-40],[16.5,42.5,10],[21,42,-60],[24.5,33.5,25],[13,42.5,-30],[27.5,37,80],[19,39,45]],'#E9E1D0')}
${sticks(42,34.5,26,7)}
${leaf(24,31.8,-30,.7)}${dots([[36.5,47.6],[46,42.6],[39.5,44.8]],'#4E8B2F',.6)}`;

/* Carne de panela */
N['carne-panela'] = `${gsh(23,58)}${steam(32,8)}
<rect x="3.5" y="31.5" width="10" height="5.2" rx="2.6" fill="#7A1E18"/><rect x="50.5" y="31.5" width="10" height="5.2" rx="2.6" fill="#7A1E18"/><path d="M5.5 33h5M52.5 33h5" stroke="#A5382D" stroke-width="1" stroke-linecap="round"/>
<path d="M10.5 28h43v17.5A9.5 9.5 0 0 1 44 55H20a9.5 9.5 0 0 1-9.5-9.5Z" fill="#B5352A"/>
<path d="M46.5 28h7v17.5A9.5 9.5 0 0 1 44 55h-2.5c3.4-2 5-5.5 5-10Z" fill="#972920"/>
<rect x="14" y="35" width="3.2" height="13" rx="1.6" fill="#DB6A5C"/><rect x="19" y="35" width="1.6" height="7" rx=".8" fill="#DB6A5C" opacity=".7"/>
<ellipse cx="32" cy="28" rx="21.5" ry="6.8" fill="#801F19"/><ellipse cx="32" cy="27.6" rx="21.5" ry="6.8" fill="#C4463A"/>
<ellipse cx="32" cy="28.2" rx="19" ry="5.4" fill="#6B3317"/><path d="M14.5 27.2c3-2.6 9.5-4.2 17.5-4.2" stroke="#8F4B22" stroke-width="1.6" stroke-linecap="round" fill="none"/>
<g><path d="M17.5 27.5l5-2 5 1.5v3.5l-5 1.6-5-1.6Z" fill="#4E2310"/><path d="M17.5 27.5l5-2 5 1.5-5 1.7Z" fill="#7C3F1F"/></g>
<g><path d="M35.5 28.2l4.6-2.2 5.2 1.3v3.4l-5 1.8-4.8-1.5Z" fill="#4E2310"/><path d="M35.5 28.2l4.6-2.2 5.2 1.3-5 2Z" fill="#7C3F1F"/></g>
<path d="M27.5 24.2c2-1.6 5.5-1.6 7.4 0 1.4 1.2 1 3.4-.6 4.2-2 1-4.8 1-6.6-.2-1.4-1-1.6-2.8-.2-4Z" fill="#E3BF63"/><path d="M27.5 23.6c2-1.6 5.5-1.6 7.4 0 1.4 1.2 1 3-.6 3.8-2 1-4.8 1-6.6-.2-1.4-.9-1.6-2.5-.2-3.6Z" fill="#F4DC92"/><path d="M29 24.6c1-.8 2.4-1 3.6-.8" stroke="#FFF2C4" stroke-width=".9" stroke-linecap="round" fill="none"/>
<ellipse cx="45.5" cy="25.4" rx="3.2" ry="1.9" fill="#D2701A"/><ellipse cx="45.5" cy="24.8" rx="3.2" ry="1.9" fill="#F08A24"/><ellipse cx="45.5" cy="24.8" rx="1.5" ry=".8" fill="#F7B25A"/>
<ellipse cx="22" cy="23.9" rx="2.9" ry="1.7" fill="#D2701A"/><ellipse cx="22" cy="23.4" rx="2.9" ry="1.7" fill="#F08A24"/><ellipse cx="22" cy="23.4" rx="1.3" ry=".7" fill="#F7B25A"/>
<path d="M36 23.2c2.6-2 6-1.8 7.6-.2-2.2 1.8-5.4 2-7.6.2Z" fill="#4E7A2A"/><path d="M36.6 23.1c2.2-.6 4.4-.6 6.4 0" stroke="#86B04E" stroke-width=".5" fill="none"/>`;

/* Bolo de cenoura (fatia) */
N['cenoura'] = `${plate(46.5,27)}
<path d="M13 31.5l25 6.3v14l-25-6.3Z" fill="#F29C3A"/><path d="M38 37.8l15-7.3v14L38 51.8Z" fill="#D87E26"/>
${dots([[17,37.5],[22,42.4],[27.5,39.2],[31.5,45.5],[34.5,41],[19.5,45],[25.5,46.6]],'#DE8526',.75)}${dots([[20,40.2],[29.5,43],[24,36.8],[33,48.2],[15.5,42.6]],'#F9BC6C',.6)}
${dots([[42,43.5],[46.5,39.5],[49.5,44.5],[44,48]],'#C06C1C',.75)}${dots([[41,39.6],[48,42],[51,37.5]],'#E99842',.55)}
<path d="M13 31.5l15-7.3 25 6.3-15 7.3Z" fill="#3E2216"/>
<path d="M11.8 30.6c0-.8.5-1.3 1.2-1.6l15-7.2 25 6.3c.9.3 1.3.9 1.3 1.7v3.2c0 1.5-1.3 2-2.1.9-.6-.9-1.5-.8-2 .2l-1.5 3.1c-.7 1.4-2.3 1.2-2.5-.4l-.2-1.1c-.2-1.1-1.3-1.3-2-.5l-1.8 2.1c-.9 1.1-2.3.5-2.3-.8v6c0 1.7-1.9 2.1-2.5.5l-1.1-2.9c-.4-1-1.4-1.1-1.9-.2l-1.2 2.3c-.8 1.5-2.6 1-2.6-.6v-3.3c0-1-.9-1.4-1.6-.8l-1.5 1.3c-1 .9-2.4.2-2.4-1.1v-2.4c0-1-.9-1.4-1.6-.8l-1.3 1.2c-1 .9-2.5.2-2.5-1.1v-.8c0-.9-.8-1.3-1.5-.8-.9.7-2.1.1-2.1-1Z" fill="#4A2A1C"/>
<path d="M13 30.2l15-7.3 25 6.3-15 7.3Z" fill="#5B3424"/>
<path d="M18.5 29.2l9.5-4.6 8 2" stroke="#8A5A40" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M40 28.2l5 1.3" stroke="#8A5A40" stroke-width="1.5" stroke-linecap="round"/>
<g transform="translate(50 50.6) rotate(-38)"><path d="M-9.5 0c0-2 2-3 5-3.2 4-.3 9 .8 13 3.2-4 2.4-9 3.5-13 3.2-3-.2-5-1.2-5-3.2Z" fill="#F08A24"/><path d="M-9.5 0c0-2 2-3 5-3.2 4-.3 9 .8 13 3.2Z" fill="#F7A545"/><path d="M-5-2.6v2.2M-1-3v2.4M3-2.2v1.8" stroke="#D2701A" stroke-width=".7" stroke-linecap="round"/><path d="M-9.3-.2c-2.4-1.8-4.4-1.6-5.8-.4M-9.3 0c-2.8.2-4.2 1.4-4.8 3M-9.3-.4c-1.6-2.6-3.4-3.2-5-3" stroke="#4E8B2F" stroke-width="1.5" stroke-linecap="round" fill="none"/></g>`;

/* Canja de galinha */
N['canja'] = `${gsh(17,58)}${steam(22,8)}
<path d="M51 12.5c1-.9 2.5-.7 3.2.4.6 1 .3 2.2-.6 2.9L41 26.5l-2-2.8Z" fill="#B9BEC6"/><path d="M51.5 13.4l-11.3 10" stroke="#E4E7EB" stroke-width="1" stroke-linecap="round"/>
<rect x="23.5" y="52" width="17" height="4.6" rx="2.2" fill="#D5CCBB"/><rect x="23.5" y="51.2" width="17" height="3.6" rx="1.8" fill="#EDE6D8"/>
<path d="M5 29.5c0 13.5 11.5 23.5 27 23.5s27-10 27-23.5Z" fill="#F7F3EA"/>
<path d="M59 29.5C59 43 47.5 53 32 53c-1.6 0-3.2-.1-4.7-.3C40 51 50 42 51.5 29.5Z" fill="#E4DCCB"/>
<path d="M6.3 35.5c.5 1.8 1.2 3.5 2.1 5h47.2c.9-1.5 1.6-3.2 2.1-5Z" fill="#5E86C9"/><path d="M51.2 35.5c-.6 1.8-1.4 3.5-2.4 5h6.8c.9-1.5 1.6-3.2 2.1-5Z" fill="#4A6FAE"/>
<path d="M8.2 37.2h47.6M9 39h46" stroke="#8FAEE0" stroke-width=".7" opacity=".8"/>
<path d="M10.5 34c1.5 7 6 12.5 12.5 15.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" fill="none"/>
<ellipse cx="32" cy="29.8" rx="27" ry="8.2" fill="#DAD2C2"/><ellipse cx="32" cy="29" rx="27" ry="8.2" fill="#FFFFFF"/>
<ellipse cx="32" cy="29.6" rx="23.6" ry="6.4" fill="#EFD27A"/><ellipse cx="31" cy="29.2" rx="19" ry="4.6" fill="#F6E3A0"/>
<g fill="#FBF1D6" stroke="#E3CB9C" stroke-width=".5"><path d="M14.5 29c2-1.8 5.5-2.3 8-1.2.9.4.9 1.5 0 1.9-2.5 1.2-5.6 1.4-7.8.7-.8-.3-.9-.9-.2-1.4Z"/><path d="M36 31.6c2.2-1.5 5.8-1.7 8.2-.5.9.5.8 1.5-.1 1.9-2.6 1-5.6 1-7.8.2-.8-.3-1-1.1-.3-1.6Z"/><path d="M27 25.8c1.8-1.3 4.8-1.5 6.8-.5.8.4.7 1.3 0 1.7-2.1.9-4.6.9-6.5.2-.7-.3-.9-1-.3-1.4Z"/></g>
<g><rect x="23.5" y="29.8" width="3.6" height="3.2" rx=".8" fill="#D2701A"/><rect x="23.5" y="29.3" width="3.6" height="2.6" rx=".8" fill="#F08A24"/><rect x="45" y="27" width="3.4" height="3" rx=".8" fill="#D2701A"/><rect x="45" y="26.5" width="3.4" height="2.4" rx=".8" fill="#F08A24"/><rect x="33.5" y="28.4" width="3.2" height="2.8" rx=".7" fill="#D2701A"/><rect x="33.5" y="27.9" width="3.2" height="2.2" rx=".7" fill="#F08A24"/></g>
${seeds([[19,32.5,20],[30,32.8,-30],[39.5,27,40],[21.5,26.5,-10],[42,29.2,15],[29,30,60],[49,30.5,-25],[16,27.5,35]],'#FFFFFF')}
${leaf(31,34,20,.62)}${leaf(40,25.8,-30,.6)}${leaf(18.5,30.8,50,.55)}${leaf(47.5,32.4,10,.55)}${leaf(25.5,27.4,-60,.5)}`;

/* Hambúrguer */
N['hamburguer'] = `${gsh(21,58.2)}
<path d="M11 49.5h42v2.5a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5Z" fill="#C98232"/><path d="M11 49.5h42v2.2H11Z" fill="#E3A04A"/><path d="M45 49.5h8v2.5a5 5 0 0 1-5 5h-3c2.5-1.5 3-4 0-7.5Z" fill="#B57228"/>
<rect x="9" y="41.5" width="46" height="8.6" rx="4.3" fill="#4A2414"/><rect x="9" y="41.5" width="46" height="5.6" rx="2.8" fill="#6B3720"/>
${dots([[15,44],[22,45.6],[30,43.8],[38,45.4],[46,44],[51,46]],'#8A4A2C',.8)}${dots([[18.5,46.8],[34,47.2],[42.5,47]],'#3A1B0E',.7)}
<path d="M8 40.5c0-1 .8-1.8 1.8-1.8h44.4c1 0 1.8.8 1.8 1.8 0 .9-.6 1.6-1.5 1.8l-4.5.9-3.5 4.3-3-3.9-6 .6-3.5 5-3.5-5.2-6 .2-3 3.6-3.5-4.2-6.5-1.3c-.9-.2-1.5-.9-1.5-1.8Z" fill="#F7C531"/>
<path d="M10 40h44" stroke="#FBE07A" stroke-width="1.1" stroke-linecap="round"/>
<rect x="10" y="35.2" width="44" height="4.6" rx="2.3" fill="#C8371F"/><rect x="10" y="35.2" width="44" height="2.5" rx="1.25" fill="#E4553A"/>${dots([[18,37.9],[27,38.2],[37,37.9],[46,38.2]],'#F7C9A8',.5)}
<path d="M8.8 35.4c.5-2.2 1.8-1.8 2.9-3.2 1.6-1.5 3.6-1.5 5.2 0 1.7 1.6 3.6 1.6 5.2 0 1.7-1.6 3.7-1.6 5.3 0 1.6 1.6 3.6 1.6 5.2 0 1.7-1.6 3.7-1.6 5.3 0 1.6 1.6 3.6 1.6 5.2 0 1.7-1.6 3.7-1.6 5.3 0 1.7 1.6 4.2-.2 5.1 2.8.5 1.7-1 2.7-2.6 2.2-1.8-.6-3.2.8-5 .8s-3.3-1.2-5.2-1.2-3.4 1.2-5.3 1.2-3.3-1.2-5.2-1.2-3.4 1.2-5.3 1.2-3.3-1.2-5.2-1.2-3.3 1.4-5.2.8c-1.7-.5-3.5-.6-3-2.6Z" fill="#4E8B2F"/>
<path d="M9.2 34c.5-1.9 1.6-1.5 3-2.8 1.6-1.5 3.6-1.5 5.2 0 1.7 1.6 3.6 1.6 5.2 0 1.7-1.6 3.7-1.6 5.3 0 1.6 1.6 3.6 1.6 5.2 0 1.7-1.6 3.7-1.6 5.3 0 1.6 1.6 3.6 1.6 5.2 0 1.7-1.6 3.7-1.6 5.3 0 1.7 1.6 4-.1 4.9 2.6.4 1.4-.9 2.2-2.4 1.8-1.8-.5-3.2.6-5 .6s-3.3-1-5.2-1-3.4 1-5.3 1-3.3-1-5.2-1-3.4 1-5.3 1-3.3-1-5.2-1-3.3 1.1-5.2.6c-1.6-.4-3.3-.4-2.8-2Z" fill="#7DB843"/>
<path d="M10 32c0-12 9.5-21 22-21s22 9 22 21c0 1-.8 1.6-1.8 1.6H11.8c-1 0-1.8-.6-1.8-1.6Z" fill="#DE9A44"/>
<path d="M44.5 15.5C50.3 19.3 54 25.2 54 32c0 1-.8 1.6-1.8 1.6h-6c2.6-5.6 2-12.6-1.7-18.1Z" fill="#C5822F"/>
<path d="M14.5 26c1.5-6.5 7-11 14-11.8" stroke="#F3C27A" stroke-width="2.6" stroke-linecap="round" fill="none"/>
${seeds([[24,17.5,-30],[32,15.5,10],[40,18.5,35],[27.5,22.5,20],[36,22,-20],[44,25,40],[20,24.5,-45],[31,27.5,5],[40.5,28.5,-15],[23,29.5,30],[47,30,-35]],'#FFF1CF')}`;

/* Pudim de leite */
N['pudim'] = `${plate(46.5,28)}
<ellipse cx="32" cy="47.2" rx="20.5" ry="7.2" fill="#A9591C"/><ellipse cx="32" cy="46.6" rx="19" ry="6.2" fill="#C87424"/><path d="M15.5 45.5c2-3 8-5 16.5-5" stroke="#E79A45" stroke-width="1.2" stroke-linecap="round" fill="none"/>
<path d="M15.5 44.5c0 4 7.4 6 16.5 6s16.5-2 16.5-6L45 25.5H19Z" fill="#EDB957"/>
<path d="M48.5 44.5c0 4-7.4 6-16.5 6-1 0-2 0-3-.1 7.5-.6 12.5-2.5 12.5-5.9L39 25.5h6Z" fill="#D99A3C"/>
<path d="M20.5 28l-2.2 15.5" stroke="#F8DC97" stroke-width="2.6" stroke-linecap="round"/><path d="M25 30l-.9 12" stroke="#F8DC97" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>
<path d="M30 30.5v15.5M35.5 30.5l.6 15.2M41 29.5l1.8 14.5" stroke="#DFA545" stroke-width=".8" stroke-linecap="round" opacity=".7"/>
<ellipse cx="32" cy="25.5" rx="13" ry="4.4" fill="#7E3A10"/>
<path d="M19 25.5c0-.5.2-1 .5-1.4v6.6c0 1.3 1 2.3 2.2 2.3s2.1-1 2.1-2.3v-2.5c0-.9.7-1.6 1.5-1.6s1.5.7 1.5 1.6v7.3c0 1.3 1 2.4 2.3 2.4s2.3-1.1 2.3-2.4v-6.3c0-.9.7-1.6 1.6-1.6s1.6.7 1.6 1.6v3c0 1.2.9 2.2 2.1 2.2s2.1-1 2.1-2.2v-3.6c0-.8.6-1.5 1.4-1.5s1.4.7 1.4 1.5v6.3c0 1.2.9 2.1 2 2.1s1.9-.9 1.9-2.1V24.2c.3.4.5.8.5 1.3 0 2.4-5.8 4.4-13 4.4s-13-2-13-4.4Z" fill="#8F4614"/>
<ellipse cx="32" cy="24.8" rx="13" ry="4.4" fill="#A7561A"/>
<ellipse cx="32" cy="25" rx="4.2" ry="1.5" fill="#5E2A0B"/><path d="M28.2 25.3a4 1.3 0 0 0 7.6 0" stroke="#7E3A10" stroke-width=".6" fill="none"/>
<path d="M21.5 23.6c2-1.5 5.5-2.3 9-2.4" stroke="#D98A3C" stroke-width="1.3" stroke-linecap="round" fill="none"/><ellipse cx="40.5" cy="23.3" rx="2.2" ry=".7" fill="#C97A30" opacity=".8"/>`;

/* ===== Ovos ===== */
const eggS = (x, y, s=1, a=0) => G(x,y,a,s,`<ellipse cx="0" cy=".9" rx="5.6" ry="4.1" fill="#9A6230"/><ellipse cx="0" cy="0" rx="5.6" ry="4.1" fill="#C98A4E"/><ellipse cx="0" cy="0" rx="4.700" ry="3.300" fill="#F3DDB4"/><ellipse cx="0" cy=".1" rx="2.600" ry="2.100" fill="#F08A24"/><path d="M-1.600-.6a2 1.500 0 0 1 2.500-.8" stroke="#FBC05E" stroke-width=".8" stroke-linecap="round" fill="none"/>`);
const avoH = (x, y, a=0, s=1, fill='') => G(x,y,a,s,`<path d="M-12.500 .800c0-5 4.600-8 10.600-8 4.600 0 9.200 2.300 12.600 5 1.600 1.400 1.600 4.600 0 6-3.400 2.700-8 5-12.600 5-6 0-10.600-3-10.600-8Z" fill="#2E4C1A"/><path d="M-12.500 0c0-5 4.600-8 10.600-8 4.600 0 9.200 2.300 12.600 5 1.600 1.400 1.600 4.600 0 6-3.400 2.700-8 5-12.600 5-6 0-10.600-3-10.600-8Z" fill="#3F6A24"/><path d="M-11 0c0-4.200 4-6.600 9.200-6.600 4 0 8 2 11 4.300 1.300 1.100 1.300 3.500 0 4.600-3 2.300-7 4.300-11 4.300-5.200 0-9.200-2.400-9.200-6.600Z" fill="#C3D76A"/><path d="M-8.600 0c0-3 3-4.800 6.800-4.800 3 0 6 1.400 8.200 3.200.9.800.9 2.400 0 3.200-2.200 1.800-5.200 3.200-8.200 3.200-3.800 0-6.800-1.800-6.800-4.800Z" fill="#E4EEA8"/>${fill}`);
const slab = (x, y, a=0, s=1, top='') => G(x,y,a,s,`<path d="M-15 -8.500c0-2.800 2.200-5 5-5h20c2.800 0 5 2.200 5 5v20c0 1.900-1.600 3.500-3.500 3.500h-23c-1.900 0-3.500-1.600-3.500-3.500Z" fill="#A9682A"/><path d="M-15-10.500c0-2.800 2.200-5 5-5h20c2.800 0 5 2.200 5 5v20c0 1.900-1.600 3.500-3.500 3.500h-23c-1.900 0-3.500-1.600-3.500-3.500Z" fill="#C98A3E"/><rect x="-12.500" y="-13" width="25" height="24" rx="3.200" fill="#EBCB8E"/>${dots([[-8,-8],[6,-9],[9,3],[-7,6],[1,8],[-10,0]],'#DDB06E',.8)}${top}`);

N['ovos-tomate'] = `${pan('#C8371F','#DE5438')}<path d="M13 40c3-4 9-6.200 16-6.200" stroke="#EE7A58" stroke-width="1.400" stroke-linecap="round" fill="none"/>${egg(18.500,40.500,.86,-10)}${egg(33,45,.86,8)}${egg(37.500,36.500,.82,20)}${dots([[26,36.500],[25,47.500],[44.500,43.500],[10.500,43]],'#A82A17',.9)}${leaf(27.500,41.200,30,.7)}${leaf(43,40,-20,.65)}${leaf(12.500,38.500,60,.6)}${leaf(22.500,48,10,.6)}${dots([[30,39],[41,47],[15,45.500]],'#2E2A24',.4)}`;

N['omelete-forno'] = `${dishR({food:'#F2C54A'})}<rect x="9" y="25" width="46" height="19" rx="5" fill="none" stroke="#D99A2E" stroke-width="1.600"/>
<path d="M12 29.500c2-2 6-2.800 10-2.800" stroke="#FBE08A" stroke-width="1.500" stroke-linecap="round" fill="none"/>
${dots([[16,38],[27,40.500],[39,39],[48,37],[33,30],[21,31.500],[45,29.500]],'#E0A22E',1.500)}
<g fill="#D9412B"><rect x="18" y="34" width="3.600" height="3" rx=".8" transform="rotate(-15 20 35.500)"/><rect x="35.500" y="34.500" width="3.600" height="3" rx=".8" transform="rotate(20 37 36)"/><rect x="47" y="39.500" width="3.200" height="2.800" rx=".8"/><rect x="26.500" y="28" width="3.200" height="2.800" rx=".8" transform="rotate(30 28 29.500)"/></g>
<g fill="none" stroke="#4E8B2F" stroke-width="1.500" stroke-linecap="round"><path d="M12.500 34a2.200 2.200 0 0 1 4 1.200M29 36a2.200 2.200 0 0 1 4.200.4M41.500 31a2.200 2.200 0 0 1 4 1.400M22.500 41a2.200 2.200 0 0 1 4-.6M50 33.500a2 2 0 0 1 2.600 2.200"/></g>
${dots([[14.500,41],[31.500,41.500],[43.500,41.800],[38,27.500],[51,29]],'#FFF3C9',.7)}
<path d="M32 25v19M9 34.500h46" stroke="#C98A26" stroke-width=".7" opacity=".55"/>`;

N['tosta-abacate'] = `${plate(44,28)}${slab(31,37.500,-10,1.150,`<path d="M-11.500-6c1-4.500 6-6.500 11.500-6.200 5.500.3 10.500 2.200 11.500 6.700.8 4.200-1.500 9-4.500 11.500-4 3-12 3-15.500.2-3-2.500-4-8-3-12.200Z" fill="#8FB84E"/><path d="M-10.500-6.500c1-3.800 5.500-5.500 10.500-5.300 5 .3 9.500 1.900 10.500 5.800.7 3.700-1.300 8-4 10.200-3.700 2.700-11 2.700-14.200.2-2.800-2.200-3.700-7.200-2.800-10.900Z" fill="#A9CC62"/>${dots([[-6,-7],[-2,-9.500],[4,-8],[7,-3],[-7,-1],[-3,5],[5,4.500],[0,-3]],'#86AF48',1)}${dots([[-4,-5],[2,-6],[6,1],[-5,3]],'#C6E083',.7)}`)}
${eggH(27,36.500,1.050,-15)}${eggH(37.500,37.500,1.050,10)}
${dots([[22,43],[32,31],[41,42.500],[30.500,43.500],[24,31.500]],'#B5311C',.55)}${dots([[34.500,44],[20,37.500],[42.500,33]],'#2E2A24',.4)}${leaf(44,46.500,-20,.7)}`;

const roll = (x, y, a, s=1) => G(x,y,a,s,`<path d="M-13 5.400c-2.600 0-4.600-2.600-4.600-5.800s2-5.800 4.600-5.800H8v11.600Z" fill="#DDA51E"/><path d="M-13 4.400c-2.600 0-4.600-2.400-4.600-5.400s2-5.400 4.600-5.400H8V4.400Z" fill="#F5C842"/><path d="M-12-4h18" stroke="#FCE08A" stroke-width="1.500" stroke-linecap="round"/>${dots([[-8,-.5],[-2,1.500],[3,-1.500]],'#E4AE28',.9)}<ellipse cx="8" cy="-.5" rx="4.200" ry="5.800" fill="#E9B526"/><ellipse cx="8" cy="-.5" rx="3.300" ry="4.700" fill="#FBF3DA"/><path d="M8-3.800c1.600 0 2.400 1.600 2.400 3.300s-1 3.400-2.400 3.400c-1.200 0-1.800-1.400-1.800-2.800" stroke="#3F7D2B" stroke-width="1.300" stroke-linecap="round" fill="none"/><circle cx="8.200" cy="-.4" r=".9" fill="#D9412B"/>`);
N['wrap-ovo'] = `${plate(44,28)}${roll(27,36.500,-14,1.050)}${roll(31,45,-6,1)}${leaf(49,39.500,30,.9)}${leaf(52,44,-10,.7)}${tomC(50,48.500,.8)}`;

N['ovos-shoyu'] = `${gsh(23,58)}<ellipse cx="32" cy="44.500" rx="28" ry="12.500" fill="#3C4654"/><ellipse cx="32" cy="41.800" rx="28" ry="12.500" fill="#566273"/><path d="M7 39c2.500-5.500 11.500-9 22-9.300" stroke="#7E8A9B" stroke-width="1.300" stroke-linecap="round" fill="none"/><ellipse cx="32" cy="42.400" rx="24" ry="10" fill="#2E1C10"/><ellipse cx="30" cy="41.500" rx="18" ry="6.500" fill="#452A16"/>
${eggS(20,40,1.250,-12)}${eggS(33.500,37,1.250,6)}${eggS(44.500,43,1.200,18)}${eggS(29,46.500,1.150,-4)}
${seeds([[14,45,20],[25,35,-30],[39.500,47.800,10],[49.500,37.500,40],[36,42.500,-10],[23,44.500,60]],'#F6E7C1')}
<g stroke="#5FA03E" stroke-width="1.400" stroke-linecap="round"><path d="M12.500 41.500l2.400-.8M40.500 33.500l2.300.6M48 47.500l1.800-1.500M24 49.800l2.400.4"/></g>`;

const muffinHerbs = `${dots([[-4,-2],[2.500,-5.500],[5.500,-1.500],[-1,-.5]],'#3F7D2B',1.100)}${dots([[0,-3.500],[-6,-.5],[6.800,-4]],'#D9412B',.8)}${dots([[3,-1],[-2.500,-6]],'#FFF1C9',.7)}`;
const muffin = (x, y, s=1, top=muffinHerbs) => G(x,y,0,s,`<path d="M-7.500 0h15l-2 9a1.800 1.800 0 0 1-1.800 1.400h-7.400A1.800 1.800 0 0 1-5.500 9Z" fill="#E6D8BC"/><path d="M-5 .5l1.200 9.500M-1.700 .5l.4 9.900M1.700 .5l-.4 9.900M5 .5l-1.200 9.500" stroke="#CDBB98" stroke-width=".8"/><path d="M-9.300-.2c-.6-5.500 3.800-9.300 9.300-9.300s9.900 3.800 9.300 9.300c-.2 1.600-4.200 2.500-9.300 2.500s-9.100-.9-9.300-2.500Z" fill="#C98A2E"/><path d="M-9.300-1.200c-.6-5.200 3.800-8.800 9.300-8.800s9.900 3.600 9.300 8.800c-.2 1.500-4.200 2.300-9.300 2.300s-9.100-.8-9.300-2.300Z" fill="#E3A93F"/><path d="M-6.500-4c1.200-2.600 3.600-4 6.300-4" stroke="#F5CF76" stroke-width="1.500" stroke-linecap="round" fill="none"/>${top}`);
N['muffin-espinafre'] = `${plate(46,28)}${muffin(19,35.500,1.050)}${muffin(45,35.500,1.050)}${muffin(32,39.500,1.250)}`;

const devil = (x, y, a=0, s=1) => G(x,y,a,s,`<ellipse cx="0" cy="1" rx="6.800" ry="4.400" fill="#DDD5C5"/><ellipse cx="0" cy="0" rx="6.800" ry="4.400" fill="#FFFFFF"/><path d="M-4 .600c0-2.800 1.800-4.600 4-4.600s4 1.800 4 4.600c0 1.100-1.800 1.600-4 1.600s-4-.5-4-1.600Z" fill="#E9B526"/><path d="M-3.600-.2c0-2.600 1.600-4.200 3.600-4.200s3.600 1.600 3.600 4.200c0 1-1.600 1.400-3.600 1.400s-3.600-.4-3.600-1.400Z" fill="#F8CE4C"/><path d="M-2.300-1c1.200-1 3.400-1 4.600 0M-1.300-2.600c.8-.6 1.800-.6 2.600 0" stroke="#E2A626" stroke-width=".7" stroke-linecap="round" fill="none"/>${dots([[-1.500,.1],[1.300,-.9],[.3,.9]],'#B5311C',.45)}`);
N['ovos-recheados'] = `${plate(43,29)}${devil(17,39.500,-12,1.150)}${devil(32,35.800,4,1.150)}${devil(47,39.800,14,1.150)}${devil(24.500,47,6,1.150)}${devil(40,47.200,-8,1.150)}${sprig(32,43,20,.8)}${sprig(12.500,46,-40,.7)}${sprig(52,46,50,.7)}`;

N['tortilla-espanhola'] = `${plate(45,29)}
<path d="M9 34.500v6.500c0 5.500 9.600 9.500 21 9.500 4 0 7.700-.5 10.800-1.400L30 41Z" fill="#C98A2E"/><path d="M51 34.500v6.500c0 3.300-3.500 6.100-8.800 7.800L39 41Z" fill="#B87A26"/>
<path d="M30 41l10.800 8.100" stroke="#A9682A" stroke-width="1"/>
<path d="M30 34.500l12.200 14.300c5.300-1.700 8.800-4.500 8.800-7.800v-6.500Z" fill="#F7E3A6"/><path d="M33 38.500l11 2M35 42l11.500 1M38.500 46l8.500-.5M32 36l15 1" stroke="#E9C778" stroke-width="1.100" stroke-linecap="round"/>
<ellipse cx="30" cy="34.500" rx="21" ry="9.500" fill="#E9B24A"/><path d="M30 34.500L51 34.500A21 9.500 0 0 1 42.200 42.300Z" fill="#F7E3A6"/>
<path d="M30 34.500L51 34.500A21 9.500 0 0 1 42.200 42.300Z" fill="none"/>
${dots([[17,33],[24,29.500],[33,28.500],[40,31],[21,38.500],[28,36.500],[14,36.500]],'#D5942E',1.500)}${dots([[20,30.500],[29,32],[37,29.500],[24,41]],'#F5CD72',1)}
<path d="M12 31.500c2.500-3 8.500-5 16-5.300" stroke="#F8D98C" stroke-width="1.400" stroke-linecap="round" fill="none"/>
${leaf(51,50,-20,.8)}${leaf(47,52.500,20,.65)}`;

const eggSalad = `${lett(10.2)}<rect x=".2" y="4.200" width="23.600" height="6.200" rx="2.800" fill="#F8EBB4"/>${dots([[3,6.400],[8,7.800],[13,6],[18,7.600],[5.500,8.800],[15.500,9],[21,6.200]],'#F2BE2E',.95)}${dots([[10.500,8.600],[20,8.600],[6.500,5.800]],'#FFFFFF',.8)}${dots([[7,7],[15,7.300],[19.500,9]],'#4E8B2F',.42)}`;
N['sanduiche-ovo'] = `${plate(46,28)}${sandw(7,24.500,1.150,eggSalad)}${sandw(26,31.500,1.250,eggSalad)}${leaf(17,50,10,.8)}`;

N['ovo-no-pao'] = `${plate(44,28)}${slab(29,37,-8,1.150,`<path d="M-12.500-7c3 1 4 3.500 6.500 3M3.500 10.500c2-.8 5 .2 7.500-1.400M6.500-12.200c1 2.400 3.400 3.200 5.200 2.600" stroke="#F6D25E" stroke-width="3" stroke-linecap="round" fill="none"/><ellipse cx="0" cy="-1.500" rx="8.800" ry="7.800" fill="#E9E2D4"/><ellipse cx="0" cy="-2.200" rx="8.800" ry="7.800" fill="#FFFFFF"/><circle cx=".5" cy="-2.500" r="4" fill="#F29F18"/><path d="M-2.300-3.600a3.200 3.200 0 0 1 4.800-1.600" stroke="#FBCB55" stroke-width="1.200" stroke-linecap="round" fill="none"/><circle cx="-.8" cy="-3.800" r=".7" fill="#FFF3C9"/>${dots([[-4.500,-.5],[4,1.500],[1.500,3.500]],'#2E2A24',.4)}`)}
<ellipse cx="51.500" cy="46.500" rx="6" ry="4.600" fill="#A9682A"/><ellipse cx="51.500" cy="45.300" rx="6" ry="4.600" fill="#C98A3E"/><ellipse cx="51.500" cy="45.300" rx="4.600" ry="3.400" fill="#EBCB8E"/>${dots([[50,44.500],[53,46]],'#DDB06E',.6)}`;

const cloud = (x, y, s=1) => G(x,y,0,s,`<path d="M-10 4c-3-.4-4-4.400-1.200-6-.6-3.800 3.400-6.400 6.400-4.600 1.600-3 6.200-3.400 8.200-.6 3-1.400 6.400 1.200 5.800 4.400 2.800 1.200 2.600 5.400-.2 6.400.2 3-2.800 4.600-5.400 3.600-1.800 2.400-6.200 2.600-8 .4-3 1-5.800-1.200-5.600-3.600Z" fill="#E4D8BD"/><path d="M-10 2.600c-3-.4-4-4.400-1.200-6-.6-3.800 3.400-6.400 6.400-4.600 1.600-3 6.200-3.400 8.200-.6 3-1.400 6.400 1.200 5.800 4.400 2.800 1.200 2.600 5.400-.2 6.400.2 3-2.800 4.600-5.400 3.600-1.800 2.400-6.200 2.600-8 .4-3 1-5.800-1.200-5.600-3.600Z" fill="#FFFDF6"/>${dots([[-9.800,-4],[-4,-7.600],[3.400,-7],[8.400,-2],[-7,3.800],[5,5]],'#EBC77E',1)}<circle cx="0" cy="-1.200" r="4" fill="#F29F18"/><path d="M-2.800-2.300a3.200 3.200 0 0 1 4.800-1.600" stroke="#FBCB55" stroke-width="1.200" stroke-linecap="round" fill="none"/><circle cx="-1.200" cy="-2.600" r=".7" fill="#FFF3C9"/>`);
N['ovos-nuvem'] = `${tray()}${cloud(20,32.500,1.100)}${cloud(44,34,1.100)}${herbs([[31,38,20],[12,40,-30],[53,40.500,10],[33,28,40]])}${dots([[30,33],[36,40.500],[26,41]],'#2E2A24',.4)}`;

const avoEgg = `<path d="M-8.200 .2c-.2-2.800 2.400-4.400 6-4.400s6.400 1.600 6.200 4.200-2.800 4-6.200 4-5.800-1.200-6-3.800Z" fill="#FFFFFF"/><circle cx="-2" cy="-.2" r="2.700" fill="#F29F18"/><path d="M-3.800-1a2.200 2.200 0 0 1 3.200-1.200" stroke="#FBCB55" stroke-width=".9" stroke-linecap="round" fill="none"/>${dots([[-5.800,1.400],[1.800,1.400],[1,-2.600]],'#F1E3BE',.6)}`;
N['abacate-ovo-forno'] = `${plate(44,29)}${avoH(21,39,-14,1.150,avoEgg)}${avoH(42.500,43,170,1.150,avoEgg)}${dots([[31,34],[33,49],[12,46.500],[51,35.500]],'#B5311C',.55)}${leaf(31.500,41,30,.7)}${leaf(52,49,-20,.65)}${leaf(11,35,60,.6)}`;

N['ovos-rancheiros'] = `${plate(44,29)}<ellipse cx="32" cy="43.700" rx="23.500" ry="9.800" fill="#D9B462"/><ellipse cx="32" cy="42.800" rx="23.500" ry="9.800" fill="#EDD08A"/>${dots([[12,42],[18,49],[46,49.500],[53,41],[30,51.200],[42,34.500],[20,35.500]],'#C99A4A',.9)}
<path d="M14.500 43c-.6-4.600 7.600-8 17.500-8s17.900 3.200 17.500 7.600c-.4 4.200-8.200 6.800-17.500 6.800s-16.900-2.200-17.500-6.400Z" fill="#C8371F"/><path d="M17 42.500c1-3.400 7-5.600 15-5.600" stroke="#E86A4A" stroke-width="1.300" stroke-linecap="round" fill="none"/>
${egg(24,41.500,.92,-8)}${egg(40,42.500,.92,10)}
<g fill="#FAF6EC"><rect x="30.500" y="46.200" width="3.200" height="2.600" rx=".5"/><rect x="15.500" y="39.500" width="2.800" height="2.400" rx=".5"/><rect x="47" y="45.500" width="2.800" height="2.400" rx=".5"/><rect x="31" y="35.800" width="2.800" height="2.200" rx=".5"/></g>
${G(50,37.500,24,1,`<path d="M-5.500 0c0-2.200 2.600-3.300 5.500-3.300s5.500 1.100 5.500 3.300-2.600 2.700-5.500 2.700-5.500-.5-5.500-2.700Z" fill="#3F6A24"/><path d="M-4.500 .1c0-1.700 2.100-2.500 4.500-2.500s4.500.8 4.500 2.500-2.100 1.900-4.500 1.900-4.500-.2-4.500-1.900Z" fill="#C3D76A"/>`)}${G(12,46.500,-30,.9,`<path d="M-5.500 0c0-2.200 2.600-3.300 5.500-3.300s5.500 1.100 5.500 3.300-2.600 2.700-5.500 2.700-5.500-.5-5.500-2.700Z" fill="#3F6A24"/><path d="M-4.500 .1c0-1.700 2.100-2.500 4.500-2.500s4.500.8 4.500 2.500-2.100 1.900-4.500 1.900-4.500-.2-4.500-1.900Z" fill="#C3D76A"/>`)}
${leaf(33,41,30,.65)}${leaf(20.500,47.500,-20,.6)}${leaf(44,37,10,.6)}${leaf(36.500,48.500,50,.55)}`;

N['cuscuz-ovo-coalho'] = `${plate(44,29)}${rice(20,44,24,17,'#F4C84E','#DDA732','#E3AE30')}${dots([[15,38],[22,34],[26,40],[18,42]],'#FBE08A',.7)}
${[[40,47.500,-12],[46,50,-8]].map(([x,y,a])=>G(x,y,a,1,`<rect x="-9" y="-2.200" width="18" height="6.200" rx="1.600" fill="#DCC79C"/><rect x="-9" y="-3.200" width="18" height="5.800" rx="1.600" fill="#F6E7C4"/><path d="M-5.500-3.200v5.800M-1.500-3.200v5.800M2.500-3.200v5.800M6.500-3.200v5.800" stroke="#C0803A" stroke-width="1.300"/>`)).join('')}
${egg(42.500,37,1.050,10)}${leaf(22,29,-30,.7)}${herbs([[33,41,20],[52,42,-10]])}`;

N['shakshuka-verde'] = `${pan('#4E8B2F','#6FA53A')}<path d="M12 40c3-4 9-6.300 16-6.300" stroke="#9CC96A" stroke-width="1.400" stroke-linecap="round" fill="none"/>
<g fill="#3F7D2B"><ellipse cx="14" cy="44" rx="3.500" ry="1.600" transform="rotate(-20 14 44)"/><ellipse cx="44" cy="45.500" rx="3.500" ry="1.600" transform="rotate(20 44 45.500)"/><ellipse cx="28" cy="35" rx="3.200" ry="1.400" transform="rotate(10 28 35)"/><ellipse cx="25.500" cy="48.500" rx="3" ry="1.400" transform="rotate(-10 25.500 48.500)"/></g>
<g fill="#C6DF8E"><ellipse cx="46" cy="38" rx="2.600" ry="1.500"/><ellipse cx="11.500" cy="39.500" rx="2.200" ry="1.300"/></g>
${egg(19.500,40.500,.86,-10)}${egg(34,44.500,.86,8)}${egg(38,36.500,.82,20)}
<g fill="#FAF6EC"><rect x="26" y="40" width="3" height="2.500" rx=".5"/><rect x="43" y="41.500" width="2.800" height="2.400" rx=".5"/><rect x="12.500" y="46.500" width="2.600" height="2.200" rx=".5"/><rect x="29" y="30.800" width="2.600" height="2.100" rx=".5"/></g>
${dots([[30,38],[24,45],[41,48]],'#B5311C',.55)}`;

const ramekin = (x, y, s=1) => G(x,y,0,s,`<path d="M-11 -2h22l-1.500 11.500a3 3 0 0 1-3 2.500h-13a3 3 0 0 1-3-2.500Z" fill="#E4DCCB"/><path d="M-11-2h22l-1.500 11.500a3 3 0 0 1-3 2.500h-9.500Z" fill="#F7F3EA"/><path d="M-8 1l1 9.500M-4 1l.5 10.500M0 1v10.500M4 1l-.5 10.500M8 1l-1 9.500" stroke="#DAD2C2" stroke-width="1"/><ellipse cx="0" cy="-1.600" rx="11.500" ry="4.400" fill="#DAD2C2"/><ellipse cx="0" cy="-2.200" rx="11.500" ry="4.400" fill="#FFFFFF"/><ellipse cx="0" cy="-1.800" rx="9.400" ry="3.200" fill="#FBF3DC"/><path d="M-8.500-2c1.500-1.800 4-2.200 6-1.500M3.500-.2c2 .8 4.500.2 5.500-1.200" stroke="#3F7D2B" stroke-width="1.700" stroke-linecap="round" fill="none"/><ellipse cx=".5" cy="-2" rx="5" ry="2.200" fill="#FFFFFF"/><ellipse cx=".8" cy="-2.300" rx="2.600" ry="1.500" fill="#F29F18"/><path d="M-.6-2.800a2 1 0 0 1 2.400-.5" stroke="#FBCB55" stroke-width=".7" stroke-linecap="round" fill="none"/>${dots([[-5.500,-.6],[5.800,-2.800],[-2,.4]],'#D99A2E',.6)}`);
N['ovos-cocotte'] = `${gsh(24,58.200)}${ramekin(20,38,1.200)}${ramekin(43,42,1.250)}${sprig(31.500,52.500,80,.7)}`;

/* ===== Peixes e frutos do mar ===== */
const fillet = (x, y, a=0, s=1, c='#F6EBD2', c2='#D9C59A', hi='#FFFAEC', line='#E3D2A8') => G(x,y,a,s,`<path d="M-12 1.500c0-4 4.500-6.500 11-6.500 6 0 11 2 12.500 5 .8 1.600-.2 3.400-2 4.200-3 1.400-7 2.300-11 2.300-6 0-10.500-1.500-10.500-5Z" fill="${c2}"/><path d="M-12 .300c0-4 4.500-6.500 11-6.500 6 0 11 2 12.500 5 .8 1.600-.2 3.400-2 4.200-3 1.400-7 2.300-11 2.300-6 0-10.500-1.500-10.500-5Z" fill="${c}"/><path d="M-8.500-2.500c2-1.600 5-2.400 8-2.400" stroke="${hi}" stroke-width="1.400" stroke-linecap="round" fill="none"/><path d="M-5 3.200c-.8-2 -.6-4 .4-5.800M-.5 4c-.8-2.300-.6-4.800.4-7M4 3.600c-.8-2-.6-4.200.4-6.200" stroke="${line}" stroke-width=".8" stroke-linecap="round" fill="none"/>`);
const lemS = (x, y, s=1) => G(x,y,0,s,`<ellipse cx="0" cy=".7" rx="4.400" ry="2.900" fill="#CFAE22"/><ellipse cx="0" cy="0" rx="4.400" ry="2.900" fill="#EBCB3A"/><ellipse cx="0" cy="0" rx="3.400" ry="2.100" fill="#FBF3B4"/><path d="M-3.400 0h6.800M-2.400-1.500l4.800 3M-2.400 1.500l4.800-3" stroke="#EBCB3A" stroke-width=".6"/>`);
const potR = (x, y, s=1) => G(x,y,0,s,`<ellipse cx="0" cy=".8" rx="4.600" ry="2.900" fill="#D9B45A"/><ellipse cx="0" cy="0" rx="4.600" ry="2.900" fill="#F3DC96"/><path d="M-2.600-1c1.200-.8 2.800-1 4.200-.6" stroke="#FFF2C4" stroke-width=".8" stroke-linecap="round" fill="none"/>`);
const onionR = (x, y, s=1) => G(x,y,0,s,`<ellipse cx="0" cy="0" rx="3.800" ry="2.300" fill="none" stroke="#F3E3EE" stroke-width="1.300"/><ellipse cx="0" cy="0" rx="2" ry="1.100" fill="none" stroke="#E7C9DE" stroke-width=".8"/>`);

N['peixe-assado'] = `${dishR({c:'#D9825A',c2:'#B5653F',food:'#F1DCA4'})}${potR(15,30)}${potR(49,30.500)}${potR(15.500,39.500)}${potR(49.500,40)}${potR(32,28.500,.9)}
${tomS(22.500,34.500,.95)}${tomS(42.500,40.500,.95)}${tomS(41,29.500,.85)}
${fillet(27,38.500,-8,1.050,'#FFF8E8','#D9B46A','#FFFFFF','#E6CF9C')}${fillet(37.500,34.500,-8,1,'#FFF8E8','#D9B46A','#FFFFFF','#E6CF9C')}
${onionR(20,41.500)}${onionR(45.500,35)}${lemS(33.500,41.200,.8)}
${herbs([[25,31,20],[36,39.500,-30],[46,43,10],[12,35,50],[30,35,0]])}`;

const crumb = (x, y, a=0, s=1) => G(x,y,a,s,`<path d="M-13 1.800c0-4.400 5-7 12-7 6.500 0 12 2.200 13.500 5.400.9 1.800-.2 3.700-2.200 4.600-3.200 1.500-7.500 2.500-11.800 2.500-6.500 0-11.500-1.700-11.500-5.500Z" fill="#B87A26"/><path d="M-13 .400c0-4.400 5-7 12-7 6.500 0 12 2.200 13.500 5.400.9 1.800-.2 3.700-2.200 4.600-3.200 1.500-7.500 2.500-11.800 2.500-6.500 0-11.500-1.700-11.500-5.500Z" fill="#E0A440"/><path d="M-9.500-2.600c2.200-1.800 5.500-2.600 9-2.600" stroke="#F6CE7A" stroke-width="1.500" stroke-linecap="round" fill="none"/>${dots([[-7,1],[-3,-1.500],[1,2],[5,-.5],[9,1.500],[-1,-3.500],[6,-3],[-10,0]],'#C98A2E',.8)}${dots([[-5,3],[3,-2.500],[8,-1.500],[0,.500]],'#F8DC96',.6)}`);
N['peixe-empanado'] = `${plate(44,29)}${G(15,38,0,1,`<path d="M-8 2c1-5 5-8 9-7.500 3 .5 4 3.500 3 6.500-1 3.500-5 5.500-8.500 5-2.500-.4-4-2-3.500-4Z" fill="#5E9B3B"/><path d="M-6 1.500c1-3.500 4-5.800 7-5.500" stroke="#8DC25C" stroke-width="1.200" stroke-linecap="round" fill="none"/><path d="M-4 3c2.500-.5 4.500-2.500 5.500-5" stroke="#3F7D2B" stroke-width=".8" stroke-linecap="round" fill="none"/>`)}
${tomC(13.500,45,.95)}${crumb(32,36,-10,1.050)}${crumb(38.500,43.500,-6,1.050)}${lemon(50,35,-20,.95)}${herbs([[22,48.500,20],[27,31,-20]])}`;

N['tainha-assada'] = `${tray()}
<path d="M50 33.500l8-5.500c.8 3.500.8 7.500 0 11Z" fill="#8FA3B5"/><path d="M50 33.500l8-5.500c.3 1.500.5 3 .6 4.500Z" fill="#B4C4D2"/>
<path d="M8 33.500c2-5.500 9.500-9 19-9 9.500 0 18 3.500 24 9-6 5.500-14.500 9-24 9-9.500 0-17-3.500-19-9Z" fill="#8FA3B5"/>
<path d="M8 33.500c2-5.500 9.500-9 19-9 9.500 0 18 3.500 24 9-7 2-15 3-24 3-8 0-15-1-19-3Z" fill="#C7D3DD"/>
<path d="M8 33.500c2-5.500 9.500-9 19-9 4 0 7.500.6 11 1.700-9-.2-20 1.800-27 6.600Z" fill="#E0E8EE"/>
<path d="M19 26c-1.500 2.300-2.200 5-2 7.800.2 2.600 1 5.200 2.600 7.400C13.500 40 9.300 37 8 33.500 9.400 30 13.300 27.300 19 26Z" fill="#A9B9C8"/>
<circle cx="13.500" cy="31.800" r="1.700" fill="#FFFFFF"/><circle cx="13.800" cy="31.900" r=".9" fill="#26323E"/><path d="M9.500 35.500c1.500.6 3 .6 4.500 0" stroke="#6F8496" stroke-width=".8" stroke-linecap="round" fill="none"/>
<path d="M25 28l-2.500 10M32 27.500l-2.500 11.500M39 28.500l-2.200 9.500" stroke="#8A6A3A" stroke-width="1.500" stroke-linecap="round" opacity=".75"/>
<path d="M22 31c3-1.200 6-1.800 9.500-1.800M22 37.500c5 1 10 1 15 0" stroke="#D9A85A" stroke-width="1.600" stroke-linecap="round" fill="none" opacity=".7"/>
${lemS(27,33.500,.85)}${lemS(35,33.800,.85)}${lemS(46,41,.9)}${lemS(13,41.500,.8)}
${sprig(43,27.500,60,.9)}${sprig(22,41.800,100,.8)}${herbs([[52,25.500,20],[9,26,-20]])}`;

N['peixe-ensopado'] = `${steam(32,8)}${pot({c:'#3F6FA8',c2:'#31598A',hi:'#7FA6D6',hd:'#27456B',hd2:'#5E86C9',rim:'#5584BE',rim2:'#27456B',inner:'#D9622B',inner2:'#F08A4C'})}
${chunk(22,27.500,1,'#FFFAF0','#E6DCC6','#FFFFFF')}${chunk(38,29.500,1.050,'#FFFAF0','#E6DCC6','#FFFFFF')}${chunk(31,25,.9,'#FFFAF0','#E6DCC6','#FFFFFF')}
<g fill="none" stroke-linecap="round" stroke-width="1.500"><path d="M15 28.500a2.600 1.600 0 0 1 5-.6" stroke="#D9412B"/><path d="M43 26a2.600 1.600 0 0 1 5 .6" stroke="#F2C230"/><path d="M27 31a2.600 1.600 0 0 0 5 .3" stroke="#4E8B2F"/></g>
${tomC(46,30,.6)}${leaf(26,27.200,30,.65)}${leaf(35.500,25.500,-20,.6)}${leaf(42.500,31.500,10,.6)}${leaf(18,26,60,.55)}`;

N['tilapia-parmesao'] = `${plate(44,29)}${fillet(30,38.500,-8,1.450,'#F1C766','#C99636','#FBE29C','#D9A840')}
${dots([[20,36],[26,33],[32,37],[38,33.500],[42,38],[30,41.500],[23,40.500],[36,40]],'#D9A038',1.100)}${dots([[24,36.500],[34,34.500],[40,36],[28,39]],'#FCEBB4',.8)}
${herbs([[27,35,20],[35,38.500,-20],[41,34.500,10],[21,38.500,60]])}
${lemon(50.500,45,-25,.9)}${floret(12.500,44,.85)}${floret(18,48,.75)}${tomC(46,33,.8)}`;

const salmonF = (x, y, a=0, s=1) => G(x,y,a,s,`<path d="M-11 6l19-4.500v-5.500L-11 .5Z" fill="#E9744C"/><path d="M-11 6l-5-6.500v-5l5 6Z" fill="#CC5B38"/><path d="M-16-5.500L3-10l5 6L-11 .500Z" fill="#F7A07E" stroke="#F7A07E" stroke-width="1.200" stroke-linejoin="round"/><g stroke="#FCD3BE" stroke-width="1" stroke-linecap="round" fill="none"><path d="M-12-4.500l14-3.300M-9.500-1.800l14-3.300"/><path d="M-6.500 0c-.6 1.500-.6 3 0 4.500M-1.500-1.200c-.6 1.500-.6 3 0 4.500M3.500-2.400c-.6 1.500-.6 3 0 4.500"/></g>`);
N['salmao-brocolis'] = `${tray()}${floret(13,29.500,1.050)}${floret(20,37.500,1)}${floret(12,40,.9)}${floret(49.500,28.500,1)}${floret(52,38,.95)}${floret(44,40.500,.85)}
${salmonF(31,31.500,0,1.100)}${salmonF(37,39.500,0,1.050)}${lemS(26,40,.8)}${lemS(43,31,.75)}
${dots([[30,36.500],[24,30],[47,35]],'#2E2A24',.4)}${herbs([[35,34,20],[28,26.500,-20]])}`;

N['camarao-alho'] = `${pan('#E9C05A','#F4D988')}
${shrimp(17,39,-20,1.350)}${shrimp(29.500,35.500,40,1.300)}${shrimp(41,40,170,1.300)}${shrimp(27,46,-150,1.250)}${shrimp(39.500,47,80,1.150)}${shrimp(14.500,45.500,120,1.050)}
<g fill="#FBF3DA" stroke="#E6D3A0" stroke-width=".4"><ellipse cx="23" cy="41.500" rx="1.600" ry="1"/><ellipse cx="35" cy="42" rx="1.600" ry="1" transform="rotate(30 35 42)"/><ellipse cx="45.500" cy="35.500" rx="1.500" ry=".9"/><ellipse cx="20.500" cy="34.500" rx="1.500" ry=".9" transform="rotate(-30 20.500 34.500)"/><ellipse cx="33" cy="49" rx="1.500" ry=".9"/></g>
${herbs([[25,37,20],[36,38.500,-30],[44,44.500,10],[19,48,50],[31,41.500,0],[12,41.500,-20],[46,39.500,60]])}${dots([[22,45],[38,35],[30,31.500]],'#B5311C',.5)}`;

const salmC = (x, y, s=1, a=0) => cube(x,y,s,'#F9A583','#E06F48',a);
N['bowl-salmao'] = `${bowl({c:'#3E4A5C',c2:'#2F394A',rim:'#55637A',rim2:'#2A3342',soup:'#F7F3EA'})}
${rice(22,31.500,24,11)}
${G(44,29,0,1,`<path d="M-9 1.500c0-3 4-5 9-5s9 2 9 5-4 3.500-9 3.500-9-.5-9-3.500Z" fill="#3F6A24"/><path d="M-7.500 1.200c0-2.300 3.300-3.800 7.500-3.800s7.500 1.500 7.500 3.800-3.300 2.600-7.500 2.600-7.500-.3-7.500-2.600Z" fill="#C3D76A"/><path d="M-4.500 1c0-1.300 2-2.100 4.500-2.100s4.500.8 4.500 2.100" stroke="#E4EEA8" stroke-width="1.200" fill="none"/>`)}
${salmC(27,22.500,1.150)}${salmC(35.500,24.500,1.150)}${salmC(31,28.500,1.100)}${salmC(21,26,1)}
${cuke(14.500,31,.85)}${cuke(19.500,34,.8)}${cuke(46,34.500,.8)}
${seeds([[28,25,20],[33,22,-30],[36,28.500,40],[24,30.500,10]],'#2B2620')}${seeds([[30,31.500,30],[38,27,-10],[22,23.500,60]],'#FFF6DC')}
<path d="M38 32.500c2 1.500 5 1.500 7 .5" stroke="#3F7D2B" stroke-width="1.300" stroke-linecap="round" fill="none"/>`;

N['moqueca'] = `${steam(32,8)}${pot({c:'#3A3632',c2:'#292623',hi:'#6A655E',hd:'#23201D',hd2:'#57524B',rim:'#4A4540',rim2:'#1F1C1A',inner:'#E8862B',inner2:'#F6B04C'})}
${chunk(21,27.500,1.050,'#FFFAF0','#E6DCC6','#FFFFFF')}${chunk(41.500,28.500,1.050,'#FFFAF0','#E6DCC6','#FFFFFF')}
${shrimp(31.500,26,-10,1.050)}${shrimp(36,31.500,150,.9)}
<g fill="none" stroke-linecap="round" stroke-width="1.600"><ellipse cx="26.500" cy="31.200" rx="2.800" ry="1.500" stroke="#D9412B"/><ellipse cx="46" cy="25.500" rx="2.600" ry="1.400" stroke="#F2D230"/><ellipse cx="17" cy="30" rx="2.400" ry="1.300" stroke="#4E8B2F"/></g>
${tomS(38,24.200,.6)}${leaf(24.500,24.800,30,.65)}${leaf(44.500,31.200,-20,.6)}${leaf(31,31.200,10,.55)}${leaf(15,26.500,50,.5)}`;

N['peixe-papelote'] = `${plate(45,29)}
<path d="M6 44c0-6 5-12 12-13.500l24-3c7 1 12.500 6 13 12 .4 5-4 8.500-11 9.500l-24 2C12 51 6 49 6 44Z" fill="#D9CBAE"/>
<path d="M7.500 43c0-5.500 4.500-10.500 11-12l23-2.800c6.500 1 11.500 5.300 12 10.800.4 4.500-3.800 7.600-10.300 8.500l-23 2C13 50 7.500 48 7.500 43Z" fill="#F4EBD6"/>
<path d="M11 41c1-4.500 5-7.500 10-8.500M50 37c-1-2.500-3.500-4.500-7-5.500" stroke="#FFFDF5" stroke-width="1.400" stroke-linecap="round" fill="none"/>
<path d="M7.500 43l-3-4.500 5 .5M53.500 39l4-3.500-1 5" stroke="#D9CBAE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
${G(20,44,0,1,`<ellipse cx="0" cy=".7" rx="4" ry="2.500" fill="#5E9B3B"/><ellipse cx="0" cy="0" rx="4" ry="2.500" fill="#DDEFBB"/><ellipse cx="0" cy="0" rx="2.600" ry="1.400" fill="#EEF7D6"/>`)}${G(44,43.500,0,.95,`<ellipse cx="0" cy=".7" rx="4" ry="2.500" fill="#5E9B3B"/><ellipse cx="0" cy="0" rx="4" ry="2.500" fill="#DDEFBB"/><ellipse cx="0" cy="0" rx="2.600" ry="1.400" fill="#EEF7D6"/>`)}${G(37,47,0,.85,`<ellipse cx="0" cy=".7" rx="4" ry="2.500" fill="#5E9B3B"/><ellipse cx="0" cy="0" rx="4" ry="2.500" fill="#DDEFBB"/><ellipse cx="0" cy="0" rx="2.600" ry="1.400" fill="#EEF7D6"/>`)}
${fillet(31,39,-6,1.250)}${tomC(22,36.500,.9)}${tomC(41.500,35.500,.9)}${tomC(28,46,.85)}${tomC(15.500,40,.75)}
${lemS(33,38.500,.75)}${sprig(38,40.500,70,.8)}${herbs([[26,40,20],[46,39,-10]])}`;

N['bobo-camarao'] = `${bowl({band:'#E8664A',band2:'#C94F36',soup:'#F2A93C',soup2:'#F8C464'})}
<path d="M14 29c4-2.600 10-3.800 17-3.800" stroke="#FCDD96" stroke-width="1.300" stroke-linecap="round" fill="none"/>
${shrimp(21,28.500,-20,1.250)}${shrimp(33,26.500,30,1.200)}${shrimp(43.500,30,160,1.200)}${shrimp(30,32.500,-140,1.050)}
<path d="M12.500 31.500c1.500 1.400 3.500 1.800 5.500 1.400M46 25.500c1.500-.2 3 .2 4.200 1" stroke="#D9622B" stroke-width="1.300" stroke-linecap="round" fill="none"/>
${leaf(26,25.200,30,.65)}${leaf(38.500,32.200,-20,.6)}${leaf(47.500,27.500,10,.55)}${leaf(16,27.500,60,.55)}${dots([[36,29.500],[24,32]],'#B5311C',.5)}`;

/* ===== Carne ===== */
const ball = (x, y, s=1) => G(x,y,0,s,`<circle cx="0" cy=".8" r="4.400" fill="#4A2010"/><circle cx="0" cy="0" r="4.400" fill="#7A3C1E"/><path d="M-2.600-1.800a3.200 3.200 0 0 1 3.600-1.600" stroke="#A8643C" stroke-width="1.300" stroke-linecap="round" fill="none"/>${dots([[1.500,1.200],[-1.500,1.800]],'#5A2A12',.6)}`);
const wedge = (x, y, a=0, s=1) => G(x,y,a,s,`<path d="M-6.500 1.200c1-3.400 4.200-5.200 8-5 2.600.2 4.800 1.400 5.800 3.200L-5.500 4.200c-1-.6-1.400-1.800-1-3Z" fill="#C98A2E"/><path d="M-6.500 .2c1-3.400 4.200-5.200 8-5 2.600.2 4.800 1.400 5.800 3.200L-5.500 3.200c-1-.6-1.400-1.800-1-3Z" fill="#E9B44A"/><path d="M-4.500-.5c1.200-1.800 3.200-2.800 5.600-2.800" stroke="#F8D88A" stroke-width="1.200" stroke-linecap="round" fill="none"/>`);
const pinhao = (x, y, a=0, s=1) => G(x,y,a,s,`<path d="M-4.500 0c1.200-1.800 3.500-2.300 6-1.700 1.600.4 2.800 1 3.300 1.700-.5.700-1.700 1.300-3.300 1.700-2.500.6-4.800.1-6-1.700Z" fill="#8A4A22"/><path d="M-1 -1.500c1.500 0 4 .600 5.800 1.500-1.800.9-4.300 1.500-5.800 1.500Z" fill="#F1DDB0"/>`);

N['almondegas'] = `${pan('#C8371F','#DE5438')}<path d="M13 40c3-4 9-6.200 16-6.200" stroke="#EE7A58" stroke-width="1.400" stroke-linecap="round" fill="none"/>
${ball(17,40,1.050)}${ball(28,36,1.050)}${ball(39.500,38.500,1.050)}${ball(23,46,1.050)}${ball(34.500,46,1.050)}${ball(45,45,.95)}
${leaf(22.500,39.500,30,.85,'#3F7D2B')}${leaf(34,41,-25,.8,'#3F7D2B')}${leaf(44,40,20,.7,'#3F7D2B')}${dots([[29.500,42],[12,45],[40,49]],'#FBE9B8',.6)}`;

N['carreteiro'] = `${steam(32,8)}${pot({c:'#34312D',c2:'#252320',hi:'#66615A',hd:'#1F1D1A',hd2:'#57524B',rim:'#46423D',rim2:'#1C1A18',inner:'#C98A4A',inner2:'#E0A866'})}
${seeds([[17,27,20],[21,30,-30],[25,25.500,60],[29,29.500,10],[33,24.500,-40],[37,28.500,30],[41,25.500,-10],[45,29,50],[23,28,80],[35,31.500,0],[28,32.500,-60],[43,31.500,20],[19,24.500,40],[31,27,-20],[39,23.500,70],[47,26.500,-50]],'#F6E3BC',1.400,.7)}
${cube(22,27,.75,'#8A3B22','#5A2412')}${cube(34,29.500,.75,'#8A3B22','#5A2412')}${cube(42,26.500,.7,'#8A3B22','#5A2412')}${cube(28,24.500,.65,'#8A3B22','#5A2412')}
${herbs([[18,30.500,20],[30,31,-30],[38,25,10],[45.500,30.500,50],[25,23.500,0]])}${dots([[26,29.500],[40,30.500]],'#D9412B',.7)}`;

N['puchero'] = `${steam(32,8)}${pot({c:'#D9A23A',c2:'#B8842A',hi:'#F3CC78',hd:'#96691E',hd2:'#D9A23A',rim:'#E3B04A',rim2:'#96691E',inner:'#D9B45A',inner2:'#EFD08A'})}
${G(20,27.500,-10,1,`<rect x="-5" y="-2.600" width="10" height="5.600" rx="2.600" fill="#D99A16"/><rect x="-5" y="-3.200" width="10" height="5.200" rx="2.600" fill="#F5C83A"/>${dots([[-3,-2],[-1,-2],[1,-2],[3,-2],[-3,0],[-1,0],[1,0],[3,0]],'#FBE08A',.7)}`)}
${cube(32,25.500,.95)}${cube(42,29.500,.9)}${coin(27,31)}${coin(37,31.800,.9)}${chunk(45.500,25.500,.8)}
${G(31,30,0,1,`<path d="M-4.500 0c0-2 2-3.200 4.500-3.200s4.500 1.200 4.500 3.200-2 2.400-4.500 2.400-4.500-.4-4.500-2.400Z" fill="#8DC25C"/><path d="M-3 0c1-1.200 4-1.200 5.500-.4M-2 1c1.500-.6 3-.6 4.500 0" stroke="#C6E39A" stroke-width=".8" stroke-linecap="round" fill="none"/>`)}
${herbs([[24,24.500,20],[38,26.500,-20],[16,30.500,40]])}`;

N['carne-moida-abobrinha'] = `${pan('#7A4326','#96592F')}
${dots([[12,41],[16,37],[21,44],[26,38],[30,46],[35,40],[40,45],[44,39],[23,34.500],[33,34.500],[18,47.500],[38,49],[28,42],[46,43.500],[14,44.500]],'#5F2D17',1.900)}${dots([[14,39],[24,41],[32,37.500],[42,42],[28,48.500],[20,36],[37,46.500]],'#B5744A',1.300)}
${[[18,41.500,-20],[30,37,15],[40,41.500,-10],[25,47.500,25],[36,47.500,-30],[44,36,10],[13,45.500,0]].map(([x,y,a])=>G(x,y,a,1,`<path d="M-4 1.200a4 2.800 0 0 1 8 0Z" fill="#3F7D2B"/><path d="M-3.200 1.200a3.200 2.100 0 0 1 6.400 0Z" fill="#DDEFBB"/><path d="M-4 1.200h8" stroke="#5E9B3B" stroke-width="1"/>`)).join('')}
${dots([[22,39],[34,43],[41,47.500]],'#D9412B',.9)}${herbs([[27,43.500,20],[38,38,-30],[16,43,40],[32,49.500,0]])}`;

N['picadinho-abobora'] = `${plate(44,29)}${rice(18,44,23,15)}
<path d="M25 47.500c-1-8 5-15 16-15.500 9-.4 15.500 4.500 15.500 10.500 0 5.500-7 9-17 9-7 0-13.800-1-14.500-4Z" fill="#8A4A22"/><path d="M27 46.500c-.5-7 5-12.800 14.500-13.200 7.600-.3 13 3.500 13 8.500 0 4.600-6 7.600-15 7.600-6 0-12-.6-12.500-2.900Z" fill="#A8622E"/>
${cube(34,40,1.050)}${cube(44,43,1)}${cube(48.500,37.500,.9)}${cube(38,46.500,.85)}
${cube(41,36.500,.95,'#F7A53A','#D97F1E')}${cube(31,45,.9,'#F7A53A','#D97F1E')}${cube(50,44.500,.8,'#F7A53A','#D97F1E')}
${herbs([[37,42.500,20],[46,40,-20],[33,37.500,40],[42,48.500,0]])}${leaf(18,30.500,-30,.7)}`;

const kafta = (x, y, a) => G(x,y,a,1,`<path d="M-17 0h34" stroke="#C9A66A" stroke-width="1.300" stroke-linecap="round"/><rect x="-11" y="-2.800" width="22" height="6.800" rx="3.400" fill="#4A2010"/><rect x="-11" y="-3.600" width="22" height="6.400" rx="3.200" fill="#7A3C1E"/><path d="M-7-3.400l-1.500 6M-2-3.500l-1.500 6.200M3-3.500l-1.500 6.200M8-3.400l-1.500 6" stroke="#4A2010" stroke-width="1.200" stroke-linecap="round" opacity=".7"/><path d="M-8.500-2.200h14" stroke="#A8643C" stroke-width="1.100" stroke-linecap="round"/>`);
N['kafta'] = `${plate(44,29)}${kafta(28,35,-14)}${kafta(31,41.500,-14)}${kafta(34,48,-14)}
<ellipse cx="50" cy="38.500" rx="6.500" ry="4.200" fill="#E6DECE"/><ellipse cx="50" cy="37.600" rx="6.500" ry="4.200" fill="#FFFFFF"/><path d="M46.500 37c1.500-1.500 4-1.800 6-.8" stroke="#EFE9DC" stroke-width="1.200" stroke-linecap="round" fill="none"/>${dots([[50,37.500]],'#B5311C',.7)}<path d="M48.500 38.500c1 .5 2.500.4 3.500-.2" stroke="#C9A62A" stroke-width=".8" stroke-linecap="round" fill="none"/>
${tomC(12,44,.9)}${cuke(15.500,49,.8)}${tomC(50.500,47,.85)}${leaf(9.500,39.500,-30,.9)}${leaf(46,50.500,20,.7)}`;

const taco = (x, y, s=1, top='') => G(x,y,0,s,`<path d="M-10 5.500c0-7.500 4.400-12.500 10-12.500s10 5 10 12.500Z" fill="#D9A84A"/>${top}<path d="M-11.500 7c0-7.500 4.400-12 10-12s10 4.500 10 12Z" fill="#EDCB7A"/><path d="M-11.500 7c0-7.500 4.400-12 10-12 1.500 0 2.800.3 4 .9C-3 -2.500-7.500 1.500-8.500 7Z" fill="#F7DFA0"/>${dots([[-6,3],[-1,0],[3,4],[5.500,1]],'#D9A84A',.6)}`);
const tacoFill = `<path d="M-9-1.500c1.500-4.500 5-7.500 9.500-7.500 4 0 7.500 2.500 9 6.500Z" fill="#6FA53A"/>${dots([[-4,-5],[1,-6.500],[5,-4.500],[-1,-3.500]],'#7A3C1E',1.700)}${dots([[-2,-6.500],[3.500,-6.500],[7,-3]],'#D9412B',1.200)}${dots([[0.500,-8],[-5.500,-3.500],[5.500,-7]],'#C3D76A',1.200)}${dots([[2.500,-4.500]],'#FAF6EC',1)}`;
N['tacos-carne'] = `${plate(46,29)}${taco(17,37,1.200,tacoFill)}${taco(47,38.500,1.150,tacoFill)}${taco(32,41,1.350,tacoFill)}${leaf(11,50,-20,.7)}${lemon(52.500,51.500,-20,.6,'#7FB23A','#DDF0A8')}`;

const steakSl = (x, y, a=0) => G(x,y,a,1,`<path d="M-3.800 3.600c-1-3 0-6 2-7.400 1.600-1 3.800-.6 4.600 1 1 2.200.6 5-1 7-1.400 1.600-4.800 1.400-5.600-.6Z" fill="#5A2412"/><path d="M-3.200 2.600c-.8-2.400 0-4.800 1.600-6 1.300-.8 3-.5 3.700.8.800 1.800.5 4-.8 5.600-1.100 1.300-3.900 1.200-4.500-.4Z" fill="#8A3B22"/><path d="M-2.200 1.800c-.5-1.600 0-3.200 1.100-4 .9-.6 2-.4 2.500.5.6 1.200.4 2.800-.5 3.900-.8.900-2.700.8-3.100-.4Z" fill="#E08A7A"/>`);
N['bife-chimichurri'] = `${plate(44,29)}${wedge(13,40.500,-20,1.100)}${wedge(17,46.500,10,1.100)}${wedge(11.500,34.500,30,.95)}${wedge(22,37,-40,.95)}
${steakSl(30,40,-15)}${steakSl(35.500,39,-15)}${steakSl(41,38,-15)}${steakSl(46.500,37,-15)}${steakSl(52,36,-15)}
<path d="M28.500 37.500c5-2.500 15-5 25-5.500" stroke="#4E8B2F" stroke-width="3.200" stroke-linecap="round" fill="none"/><path d="M30 36.500c5-2 13-4 22-4.500" stroke="#7DB843" stroke-width="1.300" stroke-linecap="round" stroke-dasharray="1.500 2.500" fill="none"/>${dots([[33,36],[41,34],[48,33]],'#B5311C',.5)}
<ellipse cx="43" cy="47.500" rx="6" ry="3.200" fill="#D5CCBB"/><ellipse cx="43" cy="46.800" rx="6" ry="3.200" fill="#FFFFFF"/><ellipse cx="43" cy="46.900" rx="4.600" ry="2.200" fill="#5E9B3B"/>${dots([[41,46.500],[44.500,47.300]],'#B5311C',.5)}${dots([[43,46.300],[45.500,46.200]],'#C6E39A',.5)}`;

N['entrevero'] = `${pan('#5A3A22','#6B4528')}
${cube(15,41,.95)}${cube(27,37,.95,'#B5744A','#8A5230')}${cube(38,40.500,.95)}${cube(22,47,.9,'#B5744A','#8A5230')}${cube(34,47.500,.9)}${cube(44.500,44.500,.85,'#B5744A','#8A5230')}
${pinhao(20,37,-30,1.150)}${pinhao(32,42,20,1.150)}${pinhao(44,37.500,-10,1.100)}${pinhao(28,49.500,40,1.050)}${pinhao(12.500,46,10,1)}${pinhao(40.500,48.500,-40,1)}
<g fill="none" stroke-linecap="round" stroke-width="1.600"><path d="M23 41.500a2.600 1.600 0 0 1 5-.6" stroke="#D9412B"/><path d="M36 35.500a2.600 1.600 0 0 1 5 .6" stroke="#F2C230"/><path d="M15.500 35.500a2.600 1.600 0 0 0 5 .3" stroke="#4E8B2F"/><path d="M37 44.500a2.600 1.600 0 0 0 5 .3" stroke="#D9412B"/></g>
${herbs([[26,44.500,20],[41,42,-30],[18,43.500,40],[32,34.500,0]])}`;

N['bibimbap'] = `${bowl({c:'#3A3632',c2:'#292623',rim:'#514B45',rim2:'#1F1C1A',soup:'#F7F3EA'})}
<path d="M9 29c2-3 6-4.500 10.500-4.800L22 30l-9 3.500c-2-1-3.500-2.500-4-4.500Z" fill="#4E8B2F"/><path d="M11 29c2-1.800 5-2.800 8-3" stroke="#7DB843" stroke-width="1" stroke-linecap="round" fill="none"/>
<path d="M21 24.200c3-.8 6.500-1.200 10-1.200l.5 6-8 1Z" fill="#F08A24"/><path d="M23 25.500l1.500 4M26 24.500l1 4.500M29 24.200l.5 4.800" stroke="#D2701A" stroke-width=".8"/>
<path d="M33 23c4 0 8 .6 11.500 1.700L41 30l-7.500-1Z" fill="#7A3C1E"/>${dots([[36,25],[39.500,26.500],[42,25.500],[37.500,28]],'#A8643C',.9)}
<path d="M46 25.200c4 1.200 7.500 2.800 9 4.800-1 2-3 3.500-5.500 4.500L42 30Z" fill="#EFE0C4"/><path d="M47 27.500c2 .5 4 1.500 5.500 2.800M46 30c1.500.5 3 1.400 4 2.300" stroke="#C9B48C" stroke-width=".8" stroke-linecap="round" fill="none"/>
<path d="M14 33.800c4 1.400 10 2.400 18 2.400s14-1 18-2.400L42 30l-10 1-10-1Z" fill="#F7F3EA"/>
${seeds([[22,33,20],[30,34,-30],[38,33.500,40],[44,32.500,10]],'#E6DECE')}
${egg(32,28.500,.95,0)}${dots([[23,31.500]],'#C8371F',2.200)}${dots([[22.400,30.900]],'#E86A4A',.8)}${seeds([[36,33,20],[27,25.500,-30],[39,31.500,10]],'#2B2620')}`;

N['pacoca-pinhao'] = `${plate(44,29)}${mound(31,45,34,19,'#B5825A','#8F6240','#D2A67E')}
${dots([[19,41],[24,36],[30,32],[36,35],[41,40],[27,42],[34,43],[22,45],[39,45.500],[31,38],[44,43.500]],'#7A3C1E',1.500)}${dots([[21,38.500],[28,35],[35,39],[42,42],[25,44.500],[32,41.500],[37,32.500]],'#E6C39A',1.100)}
${pinhao(12,45.500,-20,1.200)}${pinhao(51,45,20,1.200)}${pinhao(46.500,50,-10,1.050)}${pinhao(17.500,50.500,30,1.050)}${pinhao(31,30,10,1)}
${herbs([[26,39,20],[36,42,-30],[30,45.500,40],[40,37,0],[21,42.500,60]])}${leaf(51.500,37.500,-30,.8)}`;

N['vaca-atolada'] = `${steam(32,8)}${pot({c:'#C9703E',c2:'#A85A2E',hi:'#E9A07A',hd:'#8A4622',hd2:'#C9703E',rim:'#D9825A',rim2:'#8A4622',inner:'#D99A2E',inner2:'#F0BE5A'})}
${cube(20,27.500,1.050)}${cube(33,25,1)}${cube(44,28.500,1)}${cube(29,31.500,.85)}
${chunk(26,25,.9,'#FBF1CF','#E3CF96','#FFFFFF')}${chunk(39,31,.9,'#FBF1CF','#E3CF96','#FFFFFF')}${chunk(16,30.500,.75,'#FBF1CF','#E3CF96','#FFFFFF')}${chunk(47,24.500,.7,'#FBF1CF','#E3CF96','#FFFFFF')}
${herbs([[23,30.500,20],[36,28,-30],[42,24.500,10],[31,28.500,50],[18,25,0]])}`;

N['baiao-de-dois'] = `${bowl({c:'#C9703E',c2:'#A85A2E',rim:'#E08F66',rim2:'#8A4622',soup:'#EAD9B4'})}
${mound(32,31,44,13,'#F2E6C8','#D9C59A')}
${beans([[16,28,20],[23,24,-30],[30,27,40],[37,23.500,10],[44,27,-20],[27,31,60],[35,30.500,-40],[41,31,20],[20,31.500,0],[48,29.500,50],[31,22.500,-10]],'#7A3C1E','#A8643C')}
${seeds([[19,26,30],[26,27.500,-20],[33,25,60],[40,26.500,10],[24,30,-50],[38,29,30],[45,25,-30],[29,24,40]],'#FFFDF5',1.300,.65)}
${cube(22,27.500,.7,'#FBF1CF','#E3CF96')}${cube(36,27,.7,'#FBF1CF','#E3CF96')}${cube(43,30.500,.65,'#FBF1CF','#E3CF96')}${cube(29,29.500,.6,'#8A3B22','#5A2412')}${cube(15.500,30.500,.6,'#8A3B22','#5A2412')}
${leaf(27,22.500,30,.65)}${leaf(40,23.500,-20,.6)}${leaf(33,32,10,.55)}${leaf(18,23.500,60,.5)}`;

N['hamburguer-prato'] = `${plate(44,29)}${wedge(47,38.500,20,1.050)}${wedge(51,44.500,-15,1.050)}${wedge(44.500,48.500,35,.95)}
${G(13,40,0,1,`<path d="M-7 3c0-5 3-9 7.500-9 4 0 6.500 3.500 6 8-.5 4-3.500 6.500-7.500 6.500S-7 6.500-7 3Z" fill="#5E9B3B"/><path d="M-5 2.500c.5-3.500 2.500-6 5.500-6.500" stroke="#8DC25C" stroke-width="1.300" stroke-linecap="round" fill="none"/>`)}${tomC(11.500,47.500,.95)}${tomC(17,50,.8)}
<ellipse cx="30" cy="42" rx="13" ry="6.800" fill="#4A2010"/><ellipse cx="30" cy="39.600" rx="13" ry="6.800" fill="#7A3C1E"/><path d="M19.500 38c2.500-2.500 6-3.800 10-3.800" stroke="#A8643C" stroke-width="1.500" stroke-linecap="round" fill="none"/>
<path d="M22 44l8-11M28 45.500l8-11M34 45l6-8" stroke="#4A2010" stroke-width="1.300" stroke-linecap="round" opacity=".7"/>
<path d="M18.500 38.500c3-3.500 8-5.300 13-5 4.500.3 8.500 2.200 10.500 5 1.200 1.800.6 3.600-1.200 3.900-1.500.2-2.200 1.800-3.800 2-1.800.2-2.800-1.200-4.800-1.200s-3.200 1.800-5.200 1.600c-1.800-.2-2.500-1.800-4.300-2-2.400-.3-5.400-1.300-4.200-4.300Z" fill="#F7C531"/><path d="M21.500 37.500c2.500-2 6-3 9.500-2.900" stroke="#FCE48A" stroke-width="1.200" stroke-linecap="round" fill="none"/>
${dots([[27,38],[33,36.500],[36.500,39.500]],'#2E2A24',.4)}${herbs([[30,36.200,20],[24.500,40,-20]])}`;

/* ===== Saladas e leguminosas ===== */
const lf = (x, y, a=0, s=1, c='#5E9B3B', c2='#8DC25C', c3='#3F7D2B') => G(x,y,a,s,`<path d="M-8 2.500c-.5-4.500 3-8.500 8-8.500 4.500 0 8 3 8 7.500 0 2.500-1.500 3.500-3 3-1 1.500-3 1.500-4.500.5-1.500 1.200-3.500 1-4.500-.3-1.800.5-3.800-.2-4-2.200Z" fill="${c}"/><path d="M-5 1.500c.5-3 2.500-5 5.500-5.500" stroke="${c2}" stroke-width="1.300" stroke-linecap="round" fill="none"/><path d="M0 3.500c.2-2.500.2-5 0-7.500" stroke="${c3}" stroke-width=".7" stroke-linecap="round" fill="none" opacity=".6"/>`);
const crouton = (x, y, s=1, a=0) => cube(x,y,s*.62,'#EBC06A','#C99236',a);
const chickSl = (x, y, a=0, s=1) => G(x,y,a,s,`<path d="M-3.600 3.200c-1-2.600-.4-5.400 1.400-6.800 1.500-1.100 3.600-.7 4.400.9 1 2 .7 4.700-.8 6.600-1.300 1.600-4.400 1.300-5-.7Z" fill="#C98A2E"/><path d="M-2.800 2.800c-.8-2.200-.3-4.500 1.200-5.700 1.200-.9 2.900-.6 3.600.7.800 1.700.6 3.900-.7 5.500-1.100 1.300-3.600 1.100-4.100-.5Z" fill="#FBF1DA"/><path d="M-1.500-1.500l2.800 3.200M-.2-2.800l2.300 2.600" stroke="#B46E26" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`);
const saladBowl = (o={}) => bowl(Object.assign({c:'#F7F3EA',c2:'#E4DCCB',band:'#5F9E45',band2:'#4B8236',soup:'#4E8B2F'}, o));

N['salada-completa'] = `${saladBowl()}${lf(14,26,-20,1.250)}${lf(27,22,10,1.300,'#6FAE46')}${lf(41,23,-10,1.300)}${lf(51,27.500,25,1.150,'#6FAE46')}${lf(21,31,5,1.100,'#7DB843','#A6D873')}${lf(36,31.500,-15,1.150,'#7DB843','#A6D873')}
${tomC(19,24.500,1)}${tomC(45,29.500,1)}${tomC(31,27,.9)}${cuke(25,28.500,.8)}${cuke(40,27,.8)}${eggH(33,21,.95,10)}${eggH(13.500,30.500,.85,-15)}
<path d="M17 21.500c5 2 9 1 13 3s8 1.500 12-.5 6-.5 8 1" stroke="#FBF6E6" stroke-width="1.500" stroke-linecap="round" fill="none"/>${dots([[24,33],[44,24.500]],'#2E2A24',.4)}`;

N['salada-atum-grao'] = `${saladBowl({band:'#3FA3A3',band2:'#2F8686',soup:'#EAD9A6'})}${lf(12.500,27.500,-30,1,'#6FAE46')}${lf(51.500,27.500,30,1,'#6FAE46')}
${beans([[16,29,20],[21,25,-30],[26,30,40],[31,24.500,10],[36,29.500,-20],[41,25,60],[46,29.500,-40],[24,33,0],[38,33,30],[30,33.500,-10],[18,32.500,50],[44,32.500,-30],[34,26.500,20],[27,27,-50]],'#E3C078','#F6DFA8')}
${chunk(23,27,.8,'#E9C3A6','#C99B7A','#F7DDC8')}${chunk(35,24.500,.85,'#E9C3A6','#C99B7A','#F7DDC8')}${chunk(42,30,.8,'#E9C3A6','#C99B7A','#F7DDC8')}${chunk(30,30,.7,'#E9C3A6','#C99B7A','#F7DDC8')}
<g fill="none" stroke="#B35FA6" stroke-width="1.200" stroke-linecap="round"><path d="M17 26a2.400 1.400 0 0 1 4.500-.4M39 27.500a2.400 1.400 0 0 1 4.500.4M27 32.500a2.400 1.400 0 0 0 4.500 0"/></g>
${tomC(47.500,26,.75)}${tomC(15,31.500,.7)}${herbs([[20,28.500,20],[33,28,-30],[40,32,10],[28,23.500,50],[45,28.500,0]])}`;

const chick1 = (pts) => pts.map(([x,y,s])=>G(x,y,0,s||1,`<circle cx="0" cy=".5" r="2.300" fill="#B8842A"/><circle cx="0" cy="0" r="2.300" fill="#E3A93F"/><path d="M-1.200-.8a1.600 1.600 0 0 1 1.800-.8" stroke="#F8D88A" stroke-width=".8" stroke-linecap="round" fill="none"/><path d="M.6 1l.8.8" stroke="#B8842A" stroke-width=".5" stroke-linecap="round"/>`)).join('');
N['grao-crocante'] = `${bowl({c:'#3FA3A3',c2:'#2F8686',rim:'#6CC4C4',rim2:'#277373',soup:'#C99236'})}
${chick1([[14,29],[19,26],[24,29.500],[29,25.500],[34,29],[39,25.500],[44,29],[49,27.500],[21.500,32.500],[31,32.500],[40,32.500],[26.500,22.500],[36,22],[16.500,23.500,.9],[46,23.500,.9],[31,19.500,.9],[22,20.500,.85],[41,20,.85]])}
${dots([[20,29],[33,27],[43,31],[27,31]],'#B5311C',.5)}${herbs([[25,26.500,20],[37,30.500,-30]])}
${chick1([[9,56,.95],[55.500,55.500,.9],[51,58,.8]])}`;

N['hummus'] = `${gsh(24,58)}<ellipse cx="29" cy="45" rx="26" ry="12" fill="#B5653F"/><ellipse cx="29" cy="42.500" rx="26" ry="12" fill="#D9825A"/><path d="M6 40c2.500-5.500 11-9 21-9.300" stroke="#EDA684" stroke-width="1.300" stroke-linecap="round" fill="none"/>
<ellipse cx="29" cy="43" rx="22.500" ry="9.800" fill="#E9D2A0"/><path d="M11 43c0-4 8-7 18-7s18 3 18 7-8 6-18 6-18-2-18-6Z" fill="none" stroke="#D9BE84" stroke-width="1.400"/><path d="M17 43c0-2.600 5.400-4.400 12-4.400s12 1.800 12 4.400-5.400 3.600-12 3.600-12-1-12-3.600Z" fill="none" stroke="#D9BE84" stroke-width="1.300"/>
<ellipse cx="29" cy="43" rx="7" ry="2.800" fill="#C9A62A"/><ellipse cx="28" cy="42.600" rx="4.500" ry="1.600" fill="#E3C54A"/>
${dots([[20,40],[25,47],[36,39.500],[39,46],[14,44.500]],'#B5311C',.7)}${chick1([[29,42.500,.8],[25,43.500,.7],[33,43.500,.7]])}${leaf(19,45.500,-20,.6)}${leaf(40,42,30,.6)}
${G(51,33,18,1,`<path d="M-7 5l7-12 7 12Z" fill="#C99A52"/><path d="M-5.500 4l5.500-9.500 5.500 9.500Z" fill="#EFD49A"/>${dots([[-1,0],[1.500,2],[-2,2.500]],'#D9B46A',.6)}`)}${G(55,46,-12,.9,`<path d="M-7 5l7-12 7 12Z" fill="#C99A52"/><path d="M-5.500 4l5.500-9.500 5.500 9.500Z" fill="#EFD49A"/>${dots([[-1,0],[1.500,2]],'#D9B46A',.6)}`)}`;

N['curry-grao'] = `${steam(30,7)}${bowl({band:'#EE8A2E',band2:'#CC6F1E',soup:'#E8A22E',soup2:'#F2BC52'})}
${chick1([[15,29],[21,26.500],[27,30],[33,25.500],[39,29.500],[45,26.500],[24,33],[36,33],[30,22.500,.9],[48,30,.9],[18,32,.9]])}
${lf(22,29,-20,.6,'#3F7D2B','#6FAE46')}${lf(35,28,15,.6,'#3F7D2B','#6FAE46')}${lf(43,31.500,-5,.55,'#3F7D2B','#6FAE46')}${lf(28,25,30,.5,'#3F7D2B','#6FAE46')}
<path d="M14 30.500c3 1.500 6 1 8-.5M40 24c2-.6 4.500-.2 6 .8" stroke="#FBF1CF" stroke-width="1.400" stroke-linecap="round" fill="none"/>${dots([[31,29],[25,23.500]],'#B5311C',.55)}`;

N['caesar-frango'] = `${saladBowl({band:'#EE8A2E',band2:'#CC6F1E'})}${lf(13,26.500,-25,1.300,'#6FAE46','#A6D873')}${lf(26,21.500,5,1.400,'#7DB843','#B4E082')}${lf(41,22.500,-8,1.400,'#6FAE46','#A6D873')}${lf(52,27.500,28,1.200,'#7DB843','#B4E082')}${lf(20,31,0,1.100)}${lf(44,31.500,-12,1.100)}
${chickSl(24,26,-20,1.250)}${chickSl(30,25,-20,1.250)}${chickSl(36,24.500,-20,1.250)}${chickSl(42,25,-20,1.200)}
${crouton(16,29.500,1.100)}${crouton(48,30,1.100)}${crouton(32,32,1)}${crouton(22,21.500,.9)}
<g fill="#FBF1CF" stroke="#E6D39A" stroke-width=".4"><path d="M27 31l5-1.500 1 1.500-5 1.500Z"/><path d="M38 30.500l4.500-1 .8 1.400-4.500 1.200Z"/><path d="M44 21.500l3.500 1-.5 1.500-3.500-1Z"/></g>${dots([[34,29],[20,26]],'#2E2A24',.4)}`;

N['salada-lentilha'] = `${plate(44,29)}${lf(11,41,-30,1.300,'#6FAE46','#A6D873')}${lf(52,42,30,1.250,'#6FAE46','#A6D873')}${lf(16,48.500,-10,1.100)}
${mound(32,47,36,15,'#8A6A3A','#6B4F28')}
${dots([[18,43],[22,39],[27,36.500],[32,35.500],[37,36.500],[42,39.500],[46,43.500],[24,44],[30,41],[36,42],[40,45.500],[27,47.500],[34,47],[20,46.500]],'#A88A52',1.300)}${dots([[21,41.500],[29,38.500],[35,39],[43,42],[31,44.500],[25,41],[38,44.500],[23,47.500]],'#5E7A3A',1.200)}
${chickSl(26,39.500,-25,1.200)}${chickSl(32,38,-25,1.200)}${chickSl(38,37.500,-25,1.200)}
${tomC(21.500,44.500,.8)}${tomC(43.500,46,.8)}${tomC(33,46.500,.7)}${herbs([[29,43,20],[40,41.500,-30],[24,42.500,50],[36,45,0]])}`;

N['tabule-quinoa'] = `${saladBowl({band:'#B35FA6',band2:'#93488A',soup:'#E9DCB8'})}${mound(32,31.500,45,14,'#EFE3C2','#D9C89C')}
${dots([[14,29],[18,25.500],[23,22.500],[29,21],[35,21],[41,22.500],[46,25.500],[50,29],[21,28],[27,25.500],[33,24.500],[39,26],[44,29.500],[24,31.500],[31,29.500],[37,30.500],[18,31.500],[45,32]],'#4E8B2F',1.300)}
${dots([[16,27.500],[21,24],[27,22.500],[33,22],[39,23.500],[45,27],[25,28.500],[31,27],[37,28],[42,31],[21,30.500],[29,32],[35,32.500]],'#F7EFD8',.9)}
${cube(20,26.500,.6,'#E4553A','#B52E19')}${cube(30,24,.6,'#E4553A','#B52E19')}${cube(42,27.500,.6,'#E4553A','#B52E19')}${cube(35,30.500,.55,'#E4553A','#B52E19')}${cube(25,30.500,.55,'#DDEFBB','#5E9B3B')}${cube(38,23.500,.55,'#DDEFBB','#5E9B3B')}${cube(47,30.500,.5,'#DDEFBB','#5E9B3B')}
${chickSl(27,27.500,-20,1.050)}${chickSl(33,27,-20,1.050)}${lemon(51,22.500,-30,.6)}${leaf(15,23,-40,.7)}`;

/* ===== Sopas e caldos ===== */
N['sopa-legumes'] = `${steam(24,7)}${spoon()}${bowl({band:'#5F9E45',band2:'#4B8236',soup:'#E9A648',soup2:'#F2BE6A'})}
${cube(17,28.500,.62,'#F08A24','#D2701A')}${cube(27,25.500,.62,'#F4DC92','#E3BF63')}${cube(37,29.500,.62,'#F08A24','#D2701A')}${cube(45.500,26.500,.62,'#F4DC92','#E3BF63')}${cube(31,31.500,.6,'#8DC25C','#5E9B3B')}${cube(22,31.500,.58,'#F4DC92','#E3BF63')}${cube(41,24,.56,'#8DC25C','#5E9B3B')}
${dots([[21,26],[33,27],[43,31],[26,29.500],[36,25],[15,31]],'#4E8B2F',1.200)}${seeds([[19,24.500,20],[30,23.500,-30],[39,27,40],[47,30,10],[25,33,-10]],'#FBF1CF',1.500,.8)}
${leaf(34,22.500,20,.55)}${leaf(14,26.500,-40,.5)}`;

N['caldo-verde'] = `${steam(24,7)}${spoon()}${bowl({band:'#3F7D2B',band2:'#2F6420',soup:'#B9C96A',soup2:'#CCDA86'})}
<g stroke="#2F6420" stroke-width="1.300" stroke-linecap="round" fill="none"><path d="M13 29c3-2 6-2 9 0M20 25.500c3-1.500 6-1.200 8.500.6M27 31c3-1.800 6.500-1.800 9.500.2M33 25c3-1.200 6-.8 8.500 1M40 30c2.500-1.600 5.500-1.600 8 0M23 33c2.500-1 5-1 7.500.3M44 26c1.800-.8 3.800-.6 5.400.4"/></g>
<g stroke="#5E9B3B" stroke-width="1.100" stroke-linecap="round" fill="none"><path d="M16 31.500c2-1 4-1 6 .2M30 27.500c2-1 4.500-.8 6.500.6M37 32.500c2-.8 4-.6 5.800.4M24 23.500c1.800-.6 3.600-.4 5.200.4"/></g>
<path d="M17 26c1.500-1 3.500-1.200 5.200-.6M38 23.500c1.500-.5 3-.3 4.300.4" stroke="#E9D45A" stroke-width="1.300" stroke-linecap="round" fill="none"/>${dots([[31,29.500],[21,28.500],[42,28]],'#E9D45A',.9)}`;

N['creme-abobora'] = `${steam(24,7)}${spoon()}${bowl({c:'#3E4A5C',c2:'#2F394A',rim:'#55637A',rim2:'#2A3342',soup:'#F08A24',soup2:'#F7A545'})}
<path d="M19 30c1-3 5-4.800 10-4.600 5 .2 9 2 10 4.200.8 2-1.500 3.400-4.500 3-2.400-.3-3.400-2.200-6-2.400-2.200-.1-3.400 1-5.600.9-2.400-.1-4.400-.2-3.900-1.100Z" fill="none" stroke="#FFF6E0" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>
${seeds([[17,27,30],[44,28.500,-20],[40,24,50],[24,33.500,10],[47,31.500,-40],[29,23,0]],'#5E7A3A',1.700,.9)}${seeds([[17,27,30],[44,28.500,-20],[40,24,50]],'#8DB85A',.9,.4)}
${dots([[34,23.500],[14,30.500],[38,32.500]],'#B5311C',.55)}${leaf(43,33,-10,.55)}`;

N['sopa-ervilha'] = `${steam(24,7)}${spoon()}${bowl({band:'#E3B23C',band2:'#C4962A',soup:'#8FAE4A',soup2:'#A4C25E'})}
<path d="M14 29c4-2.600 10-3.800 17-3.800" stroke="#C3DA86" stroke-width="1.300" stroke-linecap="round" fill="none"/>
${crouton(20,28,1.250)}${crouton(31,25.500,1.250)}${crouton(41,29,1.250)}${crouton(27,31.500,1.100)}${crouton(46,25,1)}${crouton(36,32,1)}
${dots([[16,31],[24,24.500],[35,28.500],[44,32],[30,29.500]],'#6F8E36',1.300)}${leaf(24,29,20,.55)}${leaf(37,23.500,-30,.5)}<path d="M38 26c1.500-.6 3-.4 4.200.3" stroke="#E9D45A" stroke-width="1.200" stroke-linecap="round" fill="none"/>`;

const cap = (x, y, a=0, s=1) => G(x,y,a,s,`<path d="M-3.400 .8a3.400 2.600 0 0 1 6.800 0c0 1.200-1.200 1.800-2 1.200-.6-.5-1-.5-1.400 0-.5.600-1.400.6-2 0-.6-.6-1.400-.2-1.400-1.200Z" fill="#D9B45A"/><path d="M-3.400 .2a3.400 2.600 0 0 1 6.800 0c0 1.200-1.200 1.800-2 1.200-.6-.5-1-.5-1.400 0-.5.600-1.400.6-2 0-.6-.6-1.400-.2-1.400-1.200Z" fill="#F6E0A0"/><circle cx="0" cy="-.2" r="1" fill="#E9C778"/>`);
N['sopa-capeletti'] = `${steam(24,7)}${spoon()}${bowl({band:'#C0412F',band2:'#9E3122',soup:'#E9C25A',soup2:'#F2D684'})}
${cap(17,29,-20,1.150)}${cap(25,25.500,10,1.150)}${cap(33,29.500,-5,1.150)}${cap(41,25.500,25,1.150)}${cap(47,30,-15,1.050)}${cap(28,32.500,30,1.050)}${cap(38,32.500,-25,1)}${cap(20,24,40,.95)}${cap(34,23,-30,.95)}
${dots([[22,28],[30,27],[44,28.500],[37,27.500],[15,31.500]],'#FBF1CF',.7)}${herbs([[27,29,20],[39,29.500,-30],[45,26,10],[21,32,50],[31,25,0]])}`;

N['sopa-lentilha'] = `${steam(24,7)}${spoon()}${bowl({band:'#8C7BC9',band2:'#6F5FAE',soup:'#8A6238',soup2:'#A27846'})}
${dots([[14,29],[17,26],[21,29.500],[24,25],[28,29],[31,25.500],[35,29.500],[38,25.500],[42,29],[45,26.500],[48,29.500],[20,32.500],[26,32.500],[33,33],[40,32.500],[29,22.500],[36,22.500]],'#6B4A26',1.500)}${dots([[16,27.500],[23,27],[30,27.500],[37,27.500],[44,27.500],[27,31],[34,31],[41,31]],'#B8925A',1.100)}
${coin(21,27.500,.75)}${coin(33,27,.75)}${coin(43.500,30.500,.7)}${coin(27,23.500,.65)}
${leaf(38,29.500,20,.6)}${leaf(17,31,-30,.55)}${leaf(31,31.500,60,.5)}`;

/* ===== Frango ===== */
const thigh = (x, y, s=1, a=0) => chick(x,y,s,a,'#D98E3A','#A8621E','#F3C078');
const cubeCk = (x, y, s=1, a=0) => cube(x,y,s,'#F3D9A6','#CFA868',a);
const okra = (x, y, s=1) => G(x,y,0,s,`<circle cx="0" cy=".5" r="2.400" fill="#3F7D2B"/><circle cx="0" cy="0" r="2.400" fill="#6FAE46"/><circle cx="0" cy="0" r="1.300" fill="#C6E39A"/>${dots([[-.6,-.3],[.6,-.3],[0,.6]],'#F7FBE6',.3)}`);

N['frango-assado'] = `${plate(45,29)}${potR(11,43,.95)}${potR(53,43,.95)}${potR(14.500,48.500,.9)}${potR(49.500,48.500,.9)}
<path d="M12.500 38c-2-1.500-2.500-4.500-.5-6 1.500-1 3.500-.5 4.500 1Z" fill="#C98A2E"/><path d="M51.500 38c2-1.500 2.500-4.500.5-6-1.500-1-3.500-.5-4.500 1Z" fill="#B46E26"/>
<path d="M12 40c0-10.500 8.500-18.500 20-18.500S52 29.500 52 40c0 5.500-8.500 9-20 9S12 45.500 12 40Z" fill="#A8621E"/>
<path d="M12 38.500c0-10 8.500-17.500 20-17.500s20 7.500 20 17.500c0 5.500-8.500 9-20 9s-20-3.500-20-9Z" fill="#D98E3A"/>
<path d="M44 24.500c5 3 8 8 8 14 0 2.200-1.400 4.100-3.800 5.600 1.500-6.500-.2-13.600-4.200-19.600Z" fill="#B8742A"/>
<path d="M17.500 35c1.500-6.500 7-10.500 14-10.800" stroke="#F3C078" stroke-width="2.600" stroke-linecap="round" fill="none"/>
<path d="M22 44.500c-5-1-8.500-3.500-8.500-6.500 0-2 2-3 4.500-2.200M42 44.500c5-1 8.500-3.500 8.500-6.500 0-2-2-3-4.500-2.200" stroke="#A8621E" stroke-width="1.500" stroke-linecap="round" fill="none"/>
<path d="M28 46.500c1.500 1.500 6.500 1.500 8 0" stroke="#8A4A16" stroke-width="1.300" stroke-linecap="round" fill="none"/><path d="M30.500 47.500l-2.500 4M33.500 47.500l2.500 4" stroke="#F3EAD8" stroke-width="2" stroke-linecap="round"/>
${dots([[26,30],[36,29],[31,36],[40,36],[22,38]],'#B8742A',.7)}${sprig(20,50.500,70,.9)}${sprig(44,51,110,.9)}${leaf(32,26.500,10,.8)}`;

N['strogonoff-frango'] = `${plate(43,29)}
<path d="M25 47.500c-1-8.500 5-16 16-16.500 9-.4 15.500 4.500 15.500 10.500 0 6-7 9.500-17 9.500-7 0-13.800-.5-14.500-3.500Z" fill="#D98A5A"/><path d="M27 46.500c-.5-7.500 5-13.500 14.500-13.900 7.600-.3 13 3.700 13 8.900 0 5-6 8-15 8-6 0-12-.4-12.500-3Z" fill="#F0AE82"/>
<path d="M31 40c3-3.400 8-5 13-4.600M33 45.600c5 1 11 .6 15.600-1.600" stroke="#F8CDAA" stroke-width="1.300" stroke-linecap="round" fill="none"/>
${cubeCk(35,43.500,.95)}${cubeCk(44.500,45,.9)}${cubeCk(49,40,.85)}${cubeCk(32,47.500,.75)}${mush(40.500,40,-15,1)}${mush(51,45.500,20,.85)}
${rice(20,44.500,24,17)}${sticks(42,34.500,26,11)}${leaf(24,30.500,-30,.7)}${dots([[37,47.500],[46.500,42.500]],'#4E8B2F',.6)}`;

N['fricasse'] = `${dishR({c:'#F4EFE6',c2:'#D5CCBB',food:'#F3DC96'})}<rect x="9" y="25" width="46" height="19" rx="5" fill="none" stroke="#E0B85A" stroke-width="1.500"/>
${dots([[14,29],[22,40],[30,28.500],[40,41],[49,30],[51,40],[16,38]],'#E9B44A',2)}${dots([[18,33],[34,37],[44,32]],'#FFF2C4',1.400)}
${sticks(32,34,60,23,38,13)}${herbs([[20,31,20],[42,37,-30],[30,40.500,10]])}`;

N['frango-xadrez'] = `${pan('#6B3A1E','#84482A')}
${cubeCk(15,41,1)}${cubeCk(27,37,1)}${cubeCk(39,41,1)}${cubeCk(22,47,.95)}${cubeCk(34,47.500,.95)}${cubeCk(45,45.500,.85)}
${cube(21,36.500,.7,'#E4553A','#B52E19')}${cube(33,42.500,.7,'#E4553A','#B52E19')}${cube(44,37.500,.65,'#E4553A','#B52E19')}
${cube(28,43,.7,'#6FAE46','#3F7D2B')}${cube(40,47.500,.65,'#6FAE46','#3F7D2B')}${cube(14,46,.6,'#6FAE46','#3F7D2B')}${cube(35,35.500,.65,'#F5C83A','#D99A16')}${cube(27.500,49.500,.6,'#F5C83A','#D99A16')}
${beans([[18,44,20],[31,39.500,-30],[42,43,40],[24,40.500,10],[37,45,-20]],'#D9A85A','#F3D08A')}
<path d="M13 39c3-3.500 8-5.500 14-5.800" stroke="#B5744A" stroke-width="1.200" stroke-linecap="round" fill="none"/>${herbs([[30,46,20],[41,39.500,-30]])}`;

N['frango-ensopado'] = `${steam(32,8)}${pot({c:'#EE8A2E',c2:'#CC6F1E',hi:'#F8BE84',hd:'#A85A16',hd2:'#EE8A2E',rim:'#F39C4A',rim2:'#A85A16',inner:'#D9622B',inner2:'#F08A4C'})}
${drum(24,27.500,-15,.8)}${drum(36,30,160,.75)}
${chunk(41,25.500,.85)}${chunk(19,31,.75)}${chunk(31,24,.7)}${coin(45.500,29.500,.75)}${coin(27,32,.7)}
${leaf(34,26,30,.6)}${leaf(22,24.500,-30,.55)}${leaf(42,31.500,10,.55)}`;

N['galeto'] = `${board()}
${G(21,33,-8,1,`<path d="M-12 3c-1-7 4-13 11-13 6 0 10 4.500 10.500 10 .4 5-3.500 9-10 9.500C-7 10-11.300 8-12 3Z" fill="#A8621E"/><path d="M-12 1.500c-1-7 4-12.500 11-12.500 6 0 10 4.500 10.500 10 .4 5-3.500 8.500-10 9C-7 8.500-11.300 6.500-12 1.500Z" fill="#D98E3A"/><path d="M-8-2c1.500-4 4.500-6 8-6" stroke="#F3C078" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M-6 4.500l3-7M-1 6l3-8M4 5l2.500-6" stroke="#8A4A16" stroke-width="1.200" stroke-linecap="round" opacity=".7"/><path d="M8 5l6 5" stroke="#F3EAD8" stroke-width="2.200" stroke-linecap="round"/><circle cx="14.500" cy="10.500" r="1.500" fill="#F3EAD8"/>`)}
${G(42,34,8,1,`<g transform="scale(-1 1)"><path d="M-12 3c-1-7 4-13 11-13 6 0 10 4.500 10.500 10 .4 5-3.500 9-10 9.500C-7 10-11.300 8-12 3Z" fill="#A8621E"/><path d="M-12 1.500c-1-7 4-12.500 11-12.500 6 0 10 4.500 10.500 10 .4 5-3.500 8.500-10 9C-7 8.500-11.300 6.500-12 1.500Z" fill="#D98E3A"/><path d="M-6 4.500l3-7M-1 6l3-8M4 5l2.500-6" stroke="#8A4A16" stroke-width="1.200" stroke-linecap="round" opacity=".7"/><path d="M8 5l6 5" stroke="#F3EAD8" stroke-width="2.200" stroke-linecap="round"/><circle cx="14.500" cy="10.500" r="1.500" fill="#F3EAD8"/></g><path d="M3-3c-1-3.500-3.500-5.500-7-5.500" stroke="#F3C078" stroke-width="2" stroke-linecap="round" fill="none"/>`)}
${lemon(31.500,46.500,0,.75)}${leaf(12,45,-20,.9,'#6F8E5A','#A6BE8E')}${leaf(51,46,20,.9,'#6F8E5A','#A6BE8E')}${leaf(22,48.500,10,.7,'#6F8E5A','#A6BE8E')}${dots([[36,42],[17,41]],'#2E2A24',.4)}`;

N['sobrecoxa-limao'] = `${tray()}${thigh(18,31,1.150,-10)}${thigh(35,29.500,1.150,5)}${thigh(26.500,38.500,1.150,-5)}${thigh(45,38,1.100,10)}
${lemS(50,29,.9)}${lemS(12.500,39.500,.85)}${lemS(36,40.500,.75)}
<g fill="#FBF3DA" stroke="#E6D3A0" stroke-width=".4"><ellipse cx="26" cy="27" rx="1.700" ry="1.100"/><ellipse cx="43.500" cy="31.500" rx="1.700" ry="1.100"/><ellipse cx="18" cy="41" rx="1.600" ry="1"/><ellipse cx="52.500" cy="36" rx="1.500" ry="1"/></g>
${sprig(10.500,29,-30,.8)}${sprig(53,41.500,120,.8)}${herbs([[30,33.500,20],[40,26.500,-20]])}`;

N['frango-curry'] = `${steam(30,7)}${bowl({band:'#E3B23C',band2:'#C4962A',soup:'#EDB23C',soup2:'#F6CC66'})}
${cubeCk(18,28.500,.85)}${cubeCk(28,25.500,.85)}${cubeCk(38,29,.85)}${cubeCk(46,26.500,.8)}${cubeCk(24,32,.75)}${cubeCk(34,32.500,.75)}
<path d="M15 31.500c2.500 1.200 5 1 7-.2M36 24c2.500-.8 5-.4 6.800.8M27 29.500c2-.8 4-.6 5.600.4" stroke="#FFF8E4" stroke-width="1.500" stroke-linecap="round" fill="none"/>
${leaf(22,25,30,.65)}${leaf(42,31.500,-20,.6)}${leaf(32,22.500,10,.55)}${leaf(14,27,60,.5)}${dots([[30,28],[44,30.500],[20,31]],'#B5311C',.55)}`;

N['strogonoff-leve'] = `${plate(43,29)}
<path d="M25 47.500c-1-8.500 5-16 16-16.500 9-.4 15.500 4.500 15.500 10.500 0 6-7 9.500-17 9.500-7 0-13.800-.5-14.500-3.500Z" fill="#E3C9A6"/><path d="M27 46.500c-.5-7.500 5-13.500 14.500-13.900 7.600-.3 13 3.700 13 8.900 0 5-6 8-15 8-6 0-12-.4-12.500-3Z" fill="#F7E6CC"/>
<path d="M31 40c3-3.400 8-5 13-4.600" stroke="#FFF6E6" stroke-width="1.300" stroke-linecap="round" fill="none"/>
${cubeCk(35,43,.95,0)}${cubeCk(45,44.500,.9)}${cubeCk(40,37,.85)}${cubeCk(32,47.500,.75)}
${mush(47,39,-15,1.150)}${mush(39.500,47.500,20,1.050)}${mush(33.500,38.500,10,.95)}${mush(51,45,30,.85)}
${rice(20,44.500,24,17,'#E6CFA4','#C9AE7E','#D9BE8E')}${herbs([[37,40.500,20],[44,41.500,-30],[42,34,10],[36,46,50]])}${leaf(24,30.500,-30,.7)}${dots([[48,42.500],[38,34.500]],'#B5311C',.5)}`;

N['parmegiana-assada'] = `${dishR({c:'#F4EFE6',c2:'#D5CCBB',food:'#C8371F'})}<path d="M12 30c2-2.500 6-3.500 10-3.500" stroke="#E86A4A" stroke-width="1.400" stroke-linecap="round" fill="none"/>
${[[20,31.500],[37,30.500],[28,38.500],[45,38.500]].map(([x,y])=>G(x,y,-6,1,`<path d="M-9 1.500c0-3.500 3.800-5.800 9-5.800s9 2.300 9 5.800-3.800 4.700-9 4.700-9-1.200-9-4.700Z" fill="#C98A2E"/><path d="M-9 .5c0-3.500 3.800-5.800 9-5.800s9 2.300 9 5.800-3.800 4.700-9 4.700-9-1.200-9-4.700Z" fill="#E0A440"/><path d="M-6.500 .3c0-2.300 2.800-3.900 6.500-3.900s6.500 1.600 6.500 3.900-2.800 3.100-6.500 3.100-6.500-.8-6.500-3.100Z" fill="#D9412B"/><path d="M-5 .2c.6-1.800 2.600-2.900 5.200-2.900 2.400 0 4.200.9 4.900 2.400.5 1.200-.9 2-2.300 1.500-1.200-.5-1.900.9-3.200.9-1.200 0-1.700-1.200-2.800-.9-1.100.3-2.100-.1-1.800-1Z" fill="#FBE9A8"/><path d="M-3.200-.6c.8-.9 2-1.400 3.400-1.400" stroke="#FFF8DC" stroke-width=".8" stroke-linecap="round" fill="none"/>`)).join('')}
${leaf(28.500,32,20,.75,'#3F7D2B')}${leaf(45,31,-30,.7,'#3F7D2B')}${leaf(18,39.500,10,.65,'#3F7D2B')}${leaf(37,39,40,.6,'#3F7D2B')}`;

N['polenta-ragu'] = `${plate(44,29)}<ellipse cx="32" cy="45" rx="22.500" ry="9.200" fill="#D9A732"/><ellipse cx="32" cy="43.800" rx="22.500" ry="9.200" fill="#F4C84E"/><path d="M13 42c3-4 9.500-6.200 17.500-6.300" stroke="#FBE08A" stroke-width="1.500" stroke-linecap="round" fill="none"/>
<path d="M19 43.500c-.5-5 5.500-9 13.500-9s13.500 3.600 13 8.200c-.4 4.200-6 6.800-13 6.800s-13-2-13.500-6Z" fill="#B5351F"/><path d="M21 43c0-4 5-7 11.500-7 6 0 11 2.800 11 6.500 0 3.500-5 5.500-11 5.500s-11.500-1.500-11.500-5Z" fill="#D9502E"/>
${G(27,41,-20,.9,`<rect x="-4" y="-1.500" width="8" height="3" rx="1.500" fill="#F3D9A6"/>`)}${G(36,39.500,25,.9,`<rect x="-4" y="-1.500" width="8" height="3" rx="1.500" fill="#F3D9A6"/>`)}${G(33,44.500,-5,.9,`<rect x="-4" y="-1.500" width="8" height="3" rx="1.500" fill="#F3D9A6"/>`)}${G(40,43.500,40,.8,`<rect x="-4" y="-1.500" width="8" height="3" rx="1.500" fill="#F3D9A6"/>`)}${G(25,45.500,30,.8,`<rect x="-4" y="-1.500" width="8" height="3" rx="1.500" fill="#F3D9A6"/>`)}
${dots([[30,38],[34,42],[38,46],[26,43.500],[42,40.500],[31,46.500]],'#FBF1CF',.7)}${leaf(31.500,36.500,20,.8,'#3F7D2B')}${leaf(44.500,46.500,-30,.65,'#3F7D2B')}`;

N['frango-batata-doce'] = `${plate(44,29)}${floret(12,42.500,1.050)}${floret(18.500,47.500,.95)}${floret(11.500,49.500,.8)}
${cube(42,45,1.050,'#F7A53A','#D97F1E')}${cube(50,40.500,1,'#F7A53A','#D97F1E')}${cube(48.500,48,.9,'#F7A53A','#D97F1E')}${cube(41,38.500,.9,'#F7A53A','#D97F1E')}${cube(54,45.500,.8,'#F7A53A','#D97F1E')}
${chickSl(22,39,-20,1.700)}${chickSl(28.500,37.500,-20,1.700)}${chickSl(35,36,-20,1.700)}${chickSl(29,45,-20,1.500)}${chickSl(35,43.500,-20,1.500)}
${herbs([[26,42,20],[33,40.500,-20],[44,42.500,10]])}${dots([[31,47.500],[39,48.500]],'#2E2A24',.4)}`;

N['frango-cuscuz-marroquino'] = `${plate(44,29)}${rice(21,45,27,17,'#F2DC9A','#D9BE6E','#E3C97E')}
${dots([[14,41],[19,36],[24,40],[28,44],[17,45],[23,33.500]],'#4E8B2F',.9)}${dots([[16,38],[22,42.500],[26,37]],'#E4553A',.8)}${dots([[20,39.500],[13,43.500],[27,41]],'#F08A24',.8)}
${thigh(41,38.500,1.350,-8)}${thigh(45,46,1.150,6)}${lemS(52.500,36,.85)}${lemS(34,47.500,.75)}
${leaf(21,29.500,-30,.75)}${herbs([[38,43,20],[48,41.500,-20],[36,34,40]])}`;

N['frango-tikka'] = `${plate(44,29)}
${[[26,34.500],[30,41],[34,47.500]].map(([x,y])=>G(x,y,-14,1,`<path d="M-17 0h34" stroke="#C9A66A" stroke-width="1.300" stroke-linecap="round"/>${[-9,-3,3,9].map(k=>`<rect x="${k-2.800}" y="-2.600" width="5.600" height="6.200" rx="1.800" fill="#A8401A"/><rect x="${k-2.800}" y="-3.400" width="5.600" height="5.800" rx="1.800" fill="#E8742E"/><path d="M${k-1.600}-2.200h3" stroke="#F8A860" stroke-width="1" stroke-linecap="round"/><path d="M${k-1.800} 1.200l3.400-2.600" stroke="#7A2A10" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`).join('')}`)).join('')}
<ellipse cx="50" cy="39" rx="6.500" ry="4.200" fill="#E6DECE"/><ellipse cx="50" cy="38.100" rx="6.500" ry="4.200" fill="#FFFFFF"/><path d="M46.500 37.500c1.500-1.500 4-1.800 6-.8" stroke="#EFE9DC" stroke-width="1.200" stroke-linecap="round" fill="none"/>${herbs([[49,38,20],[52,39.500,-20]])}
${cuke(11.500,43.500,.9)}${cuke(15.500,48.500,.85)}${cuke(10,49.500,.7)}${leaf(49,48,20,.8)}${leaf(52.500,45,-30,.65)}${dots([[45,50],[21,50.500]],'#B5311C',.5)}`;

N['frango-quiabo'] = `${plate(44,29)}${mound(19,46,24,15,'#F4C84E','#D9A732','#FBE08A')}
<path d="M27 47.500c-1-8 5-14.500 15-15 8.500-.4 14.500 4 14.500 9.800 0 5.500-6.500 8.700-16 8.700-6.500 0-12.800-.5-13.500-3.500Z" fill="#B8742A"/><path d="M29 46.500c-.5-7 4.800-12.200 13.500-12.600 7-.3 12 3.300 12 8.100 0 4.500-5.500 7.200-14 7.200-5.500 0-11-.4-11.500-2.700Z" fill="#D9963E"/>
${thigh(39,41,1.050,-10)}${thigh(47.500,45,.9,15)}
${okra(33,46,1.050)}${okra(44,38,1.050)}${okra(51,40.500,.95)}${okra(40,47.500,.95)}${okra(34,39.500,.9)}${okra(48,48.500,.8)}
${herbs([[37,44.500,20],[45,42,-20]])}${leaf(19,32.500,-30,.7)}`;

/* ===== Forno ===== */
N['escondidinho'] = `${dishR({c:'#D9825A',c2:'#B5653F',food:'#F1D27A'})}<rect x="9" y="25" width="46" height="19" rx="5" fill="none" stroke="#D9A840" stroke-width="1.500"/>
${dots([[15,29.500],[24,31],[33,28.500],[21,38],[30,40.500],[40,30],[14,40]],'#D99A2E',2.100)}${dots([[19,34],[28,35],[36,34.500],[25,27.500]],'#FBE9A8',1.500)}
<path d="M38 44V34.500c0-2 1.500-3.500 3.500-3.500H55v8a5 5 0 0 1-5 5Z" fill="#7A3C1E"/><path d="M38 36.500c0-3 1.500-5.500 3.500-5.500H55v3.500H43.500c-2 0-3.500.8-5.500 2Z" fill="#F7E3A6"/>
${dots([[43,38.500],[48,37],[52,39.500],[45.500,41.500],[50.500,42]],'#A8643C',1.300)}${dots([[46,39.500],[41.500,41]],'#D9412B',.8)}${herbs([[20,30.500,20],[31,36,-30],[13,35,10],[27,42,40]])}`;

N['torta-frango'] = `${plate(46.500,27)}${blk({front:'#F6E7B4',side:'#E3CF8E',top:'#D9A038',fl:[[0,2.600,'#C98A2E'],[11.400,2.600,'#C98A2E']],sl:[[0,2.600,'#B8782A'],[11.400,2.600,'#B8782A']],
 extra:`${dots([[17,37],[22,41],[27,39.500],[32,44],[20,44.500],[35,41.500],[26,45.500]],'#F3D9A6',1.500)}${dots([[19,40.500],[29,42.500],[24,37.500],[34,46.500]],'#5E9B3B',1)}${dots([[23,43.500],[31,40],[16.500,42]],'#F5C83A',1)}${dots([[28,44.500],[21,38.500]],'#F08A24',.9)}${dots([[42,43],[46,40],[50,43.500],[44,47]],'#D9BE7A',1.200)}`,
 topExtra:`<path d="M18.500 30.800l9.500-4.600 8 2" stroke="#F3CC78" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${dots([[30,32],[40,31],[34,35],[24,32.500],[45,33]],'#B8782A',.8)}`})}
${leaf(50,53,-20,.8)}${leaf(12.500,52,20,.65)}`;

const crepeRoll = (x, y, a=0) => G(x,y,a,1,`<rect x="-14" y="-3.200" width="28" height="8" rx="4" fill="#C99A52"/><rect x="-14" y="-4.200" width="28" height="7.600" rx="3.800" fill="#F0D496"/><path d="M-10-2.500h18" stroke="#FBEBC0" stroke-width="1.300" stroke-linecap="round"/>${dots([[-7,0],[0,1],[6,-.5]],'#D9B46A',.9)}<ellipse cx="14" cy="-.4" rx="2.200" ry="3.800" fill="#7A3C1E"/>`);
N['panqueca'] = `${dishR({c:'#F4EFE6',c2:'#D5CCBB',food:'#C8371F'})}${crepeRoll(31,29.500,-3)}${crepeRoll(31,35.500,-3)}${crepeRoll(31,41.500,-3)}
<path d="M16 28c4 2.500 9 1 14 3s10 .5 14-1.500M17 35c5 2 9 .5 13 2.500s9 1 13-.5M18 41.500c4 1.500 8 .5 12 2s8 .5 12-.5" stroke="#D9412B" stroke-width="2.600" stroke-linecap="round" fill="none"/>
<path d="M19 30c4 1.500 7 .5 11 2M33 31.500c3 .8 6 .2 9-.8M20 37c3 1.200 6 .5 9 1.800M22 43c3 .8 6 .3 9 1.200" stroke="#FBE9A8" stroke-width="1.600" stroke-linecap="round" fill="none"/>${herbs([[26,33,20],[38,38.500,-30],[24,40,10],[41,29.500,40]])}`;

N['quibe'] = `${tray('#6B3A1E')}<rect x="7.500" y="22.500" width="49" height="21" rx="4" fill="#84482A"/><path d="M11 27.500c2-2 5-3 9-3h10" stroke="#A8643C" stroke-width="1.400" stroke-linecap="round" fill="none"/>
<path d="M7.500 33h49M20 22.500L8 43.500M32 22.500L20 43.500M44 22.500L32 43.500M56 22.500L44 43.500M8 22.500l12 21M20 22.500l12 21M32 22.500l12 21M44 22.500l12 21" stroke="#5A2A12" stroke-width="1.100" opacity=".75"/>
${dots([[14,28],[26,28],[38,28],[50,28],[20,38],[32,38],[44,38]],'#F1DDB0',.9)}${leaf(27,33,20,.9,'#3F7D2B')}${leaf(39,33.500,-30,.85,'#3F7D2B')}${lemon(53,49,-20,.6,'#7FB23A','#DDF0A8')}`;

N['escondidinho-couve-flor'] = `${dishR({c:'#3FA3A3',c2:'#2F8686',food:'#FBF1D6'})}<rect x="9" y="25" width="46" height="19" rx="5" fill="none" stroke="#E6D3A0" stroke-width="1.500"/>
${[[15,30],[24,28.500],[34,30.500],[44,28.500],[51,32],[19,37],[29,38.500],[40,37.500],[49,40],[13,41]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#FFFDF4"/><circle cx="${x-1}" cy="${y-1}" r="1.100" fill="#FFFFFF"/>`).join('')}
${dots([[20,32.500],[30,34],[39,33],[46,35.500],[25,41.500],[35,41.500]],'#E3B85A',1.600)}${herbs([[22,30,20],[33,36,-30],[43,41,10],[15,35,40],[47,30,0]])}`;

const boat = (x, y, a=0, c='#5E9B3B', c2='#3F7D2B') => G(x,y,a,1,`<path d="M-17 1.500c0-4 6-7 17-7s17 3 17 7-6 6-17 6-17-2-17-6Z" fill="${c2}"/><path d="M-17 .300c0-4 6-7 17-7s17 3 17 7-6 6-17 6-17-2-17-6Z" fill="${c}"/><path d="M-13.500 .2c0-2.900 5-5 13.500-5s13.500 2.100 13.500 5-5 4.200-13.500 4.200-13.500-1.300-13.500-4.200Z" fill="#7A3C1E"/>${dots([[-9,0],[-4,1.500],[2,-.5],[7,1.500],[10,-1]],'#A8643C',1.300)}<path d="M-11-.6c2-2 5.500-3 9.500-2.800 4.500.2 8.500 1 10.500 2.800 1 1 0 2.200-1.500 1.800-1.500-.5-2.500.8-4 .8s-2.500-1.200-4-1-2.500 1.400-4 1.200-2.500-1.400-4-1.200c-2 .3-3.700-.4-2.500-1.600Z" fill="#FBE9A8"/><path d="M-8-1.500c2-1 4.500-1.500 7-1.400" stroke="#FFF8DC" stroke-width=".8" stroke-linecap="round" fill="none"/>${dots([[-3,-.5],[4,-1],[8,.5]],'#E0A22E',.8)}`);
N['abobrinha-recheada'] = `${tray()}${boat(31,29,-4)}${boat(33,38,-4)}${herbs([[14,33.500,20],[50,33,-30],[30,33.500,10],[46,42,40],[18,42,0]])}${tomC(11,27,.7)}${tomC(52.500,41.500,.7)}`;

N['lasanha-abobrinha'] = `${plate(46.500,27)}${blk({front:'#C8371F',side:'#A82A17',top:'#F3D27A',fl:[[0,2.200,'#E9B44A'],[3.200,2,'#7DB843'],[6.200,1.600,'#FBF1D6'],[8.800,2,'#7DB843'],[11.800,2.200,'#FBF1D6']],sl:[[0,2.200,'#D9A038'],[3.200,2,'#5E9B3B'],[6.200,1.600,'#E6D8B4'],[8.800,2,'#5E9B3B'],[11.800,2.200,'#E6D8B4']],
 topExtra:`${dots([[24,29.500],[33,28.500],[41,31.500],[30,33],[45,30.500]],'#E0A22E',1.300)}<path d="M18.500 30.800l9.500-4.600 8 2" stroke="#FBE9A8" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${leaf(34,31,10,.8,'#3F7D2B')}`})}
<path d="M13 45.500c-2 1-3 2.500-2 4 1 1.200 3.500 1 5 .2" stroke="#C8371F" stroke-width="2" stroke-linecap="round" fill="none"/>${leaf(50,53,-20,.75)}`;

const eggp = (x, y, a=0) => G(x,y,a,1,`<path d="M-16 1.500c0-4.500 5.500-7.500 14-7.500 9 0 17 3 18 7 .8 3.500-6 6.500-16 6.500S-16 5.500-16 1.500Z" fill="#3E2456"/><path d="M-16 .300c0-4.500 5.500-7.500 14-7.500 9 0 17 3 18 7 .8 3.500-6 6.500-16 6.500S-16 4.300-16 .300Z" fill="#5E3A82"/><path d="M-12.500 .2c0-3.200 4.500-5.300 11-5.300 7 0 13.500 2 14 5 .5 2.500-5 4.600-12.500 4.600s-12.500-1.700-12.500-4.300Z" fill="#7A3C1E"/>${dots([[-8,0],[-3,1.500],[3,-.5],[8,1.500],[-5,-2],[5,-2.500]],'#A8643C',1.300)}<path d="M-9 1.500c3-2.500 6-1 9-2.500s6-1 9 .5" stroke="#FFFFFF" stroke-width="1.600" stroke-linecap="round" fill="none"/>${dots([[-6,-1],[2,1.500],[7,-1.500]],'#D9412B',.7)}<path d="M15.500-.5l4-1.500" stroke="#5E9B3B" stroke-width="2.200" stroke-linecap="round"/>`);
N['berinjela-recheada'] = `${plate(44,29)}${eggp(29,37.500,-6)}${eggp(31,46,-6)}${leaf(27,36.500,20,.7)}${leaf(36,45,-20,.7)}${leaf(52,49.500,10,.7)}${dots([[12,49],[50,37]],'#B5311C',.5)}`;

const pim = (x, y, c, c2, hi) => G(x,y,0,1,`<path d="M-7.500-3c0-2.500 2-4 4-3.500 1-.8 2.500-1 3.500-.3 1-.7 2.500-.5 3.500.3 2-.5 4 1 4 3.500 0 5-1 10-2.500 12.500-1 1.500-3 1.500-4 .5-.5.5-1.500.5-2 0-1 1-3 1-4-.5C-6.500 7-7.500 2-7.500-3Z" fill="${c2}"/><path d="M-7.500-4c0-2.500 2-4 4-3.500 1-.8 2.500-1 3.500-.3 1-.7 2.500-.5 3.500.3 2-.5 4 1 4 3.500 0 5-1 9.500-2.500 12-1 1.500-3 1.500-4 .5-.5.5-1.500.5-2 0-1 1-3 1-4-.5C-6.500 5.500-7.500 1-7.500-4Z" fill="${c}"/><path d="M-5-2.500c-.3 3 .2 6 1.200 8.500" stroke="${hi}" stroke-width="1.400" stroke-linecap="round" fill="none"/><ellipse cx="0" cy="-5.800" rx="6.200" ry="2.600" fill="#F2E6C8"/>${dots([[-3,-6],[0,-5],[3,-6.200],[-1,-7]],'#7A3C1E',.9)}<path d="M-4.500-6.500c1.500-1.200 4-1.600 6-1 1.500.4 2.800 1 3 1.800.2.900-1 1.200-2 .8-.8-.3-1.300.5-2.200.5s-1.200-.8-2.200-.6c-1.200.3-3-.3-2.600-1.500Z" fill="#FBE9A8"/>`);
N['pimentao-recheado'] = `${dishR({c:'#F4EFE6',c2:'#D5CCBB',food:'#E9DCC0'})}${pim(18,31.500,'#E4553A','#B52E19','#F7A08A')}${pim(46,31.500,'#6FAE46','#3F7D2B','#B4E082')}${pim(32,34,'#F5C83A','#D99A16','#FCE9A0')}${herbs([[25,41.500,20],[39,41.500,-20]])}`;

/* ===== Massas e risotos ===== */
const noodles = (c='#F2D06A', c2='#D9AE3E', hi='#FBE7A0') => `<path d="M11 44c-1-8 8-14 21-14s22 5.500 21 13.500c-.6 5.500-9.500 8.500-21 8.500S11.600 49.500 11 44Z" fill="${c2}"/><path d="M11 42.500c-1-8 8-13.500 21-13.500s22 5 21 13c-.6 5.500-9.500 8.500-21 8.500s-20.400-2.500-21-8Z" fill="${c}"/><g stroke="${c2}" stroke-width="1.100" stroke-linecap="round" fill="none"><path d="M14 41c4-6 12-8.500 20-7.500s14 4 16 9M16 45c5-5 12-6.500 19-5.500s11 3 13 6M21 48c4-3 9-4 14-3.500M19 37.500c5-4 12-5 19-3.500"/></g><g stroke="${hi}" stroke-width="1.200" stroke-linecap="round" fill="none"><path d="M15 39.500c4-5 11-7.500 18.500-7M18 43.500c5-4 11-5.500 17.500-5M24 46.500c3-2 7-2.800 11-2.500"/></g>`;
N['bolonhesa'] = `${plate(44,29)}${noodles()}
<path d="M20 40.500c-.5-5 5-9 12.500-9s12.500 3.600 12 8.200c-.4 4.200-5.500 6.800-12 6.800s-12-2-12.500-6Z" fill="#9E2A16"/><path d="M22 40c0-4 4.600-7 10.500-7 5.600 0 10 2.800 10 6.500 0 3.500-4.400 5.500-10 5.500S22 43.500 22 40Z" fill="#C8371F"/>
${dots([[26,38],[31,41],[36,37.500],[39,41],[29,35.500],[34,43.500]],'#7A3C1E',1.500)}${dots([[28,41],[33,38],[38,39.500]],'#E86A4A',1)}${dots([[30,37],[35,40.500],[27,43],[40,37]],'#FBF1CF',.6)}
${leaf(31.500,35,20,.95,'#3F7D2B')}${leaf(36.500,34.500,-40,.8,'#3F7D2B')}`;

N['lasanha'] = `${plate(46.500,27)}${blk({front:'#C8371F',side:'#A82A17',top:'#F3D27A',fl:[[0,2.200,'#E9B44A'],[3.200,1.800,'#F6DE8C'],[6.300,1.600,'#FBF1D6'],[8.800,1.800,'#F6DE8C'],[11.800,2.200,'#F6DE8C']],sl:[[0,2.200,'#D9A038'],[3.200,1.800,'#E3C46A'],[6.300,1.600,'#E6D8B4'],[8.800,1.800,'#E3C46A'],[11.800,2.200,'#E3C46A']],
 extra:`<path d="M13 33.700c1 3 .5 5 2.500 6M22 36c.5 2.500 0 4 1.500 5.500M31 38.200c.6 2.400.2 4.200 1.600 5.200" stroke="#F6DE8C" stroke-width="1.600" stroke-linecap="round" fill="none"/>`,
 topExtra:`${dots([[24,29.500],[33,28.500],[41,31.500],[30,33],[45,30.500],[20,31]],'#D9882E',1.400)}<path d="M18.500 30.800l9.500-4.600 8 2" stroke="#FBE9A8" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${leaf(35,31.500,10,.85,'#3F7D2B')}`})}
<path d="M12.500 45.500c-2 1-3 2.500-2 4 1 1.200 3.500 1 5 .2" stroke="#C8371F" stroke-width="2" stroke-linecap="round" fill="none"/>`;

const gn = (x, y, a=0, s=1) => G(x,y,a,s,`<ellipse cx="0" cy=".8" rx="3.600" ry="2.500" fill="#D9B45A"/><ellipse cx="0" cy="0" rx="3.600" ry="2.500" fill="#F6E3A6"/><path d="M-1.800-1.200v2.400M0-1.500v3M1.800-1.200v2.400" stroke="#E3C97E" stroke-width=".7" stroke-linecap="round"/>`);
N['nhoque'] = `${plate(44,29)}<ellipse cx="32" cy="44.300" rx="22" ry="9" fill="#9E2A16"/><ellipse cx="32" cy="43.300" rx="22" ry="9" fill="#C8371F"/><path d="M14 42c3-4 9-6 16.500-6.200" stroke="#E86A4A" stroke-width="1.400" stroke-linecap="round" fill="none"/>
${gn(17,42,-20,1.150)}${gn(25,38,10,1.150)}${gn(34,37.500,-10,1.150)}${gn(43,40,20,1.150)}${gn(48,44.500,-15,1.050)}${gn(21,47,15,1.100)}${gn(30,44,-5,1.150)}${gn(39,46.500,25,1.100)}${gn(29.500,49.500,0,1)}
${leaf(31,40,20,.9,'#3F7D2B')}${leaf(41,43.500,-40,.8,'#3F7D2B')}${dots([[22,42.500],[36,42],[45,47.500],[26,50]],'#FBF1CF',.7)}`;

N['risoto-cogumelos'] = `${plate(44,29)}<ellipse cx="32" cy="44.500" rx="22.500" ry="9.300" fill="#D9C592"/><ellipse cx="32" cy="43.300" rx="22.500" ry="9.300" fill="#F3E4B4"/><path d="M13 42c3-4 9.500-6.200 17.500-6.300" stroke="#FCF3D6" stroke-width="1.500" stroke-linecap="round" fill="none"/>
${seeds([[16,43,20],[20,39,-30],[25,45,60],[29,40.500,10],[34,46,-40],[38,41,30],[42,45.500,-10],[46,41.500,50],[23,48,80],[31,49.500,0],[40,49,-60],[49,45,20],[27,36.500,40],[36,36.500,-20]],'#FFFBEA',1.400,.7)}
${mush(22,42,-15,1.250)}${mush(33,39,20,1.250)}${mush(43,43.500,-10,1.200)}${mush(28,47.500,30,1.100)}${mush(38,48,10,1.050)}
${cubeCk(27,42.500,.75)}${cubeCk(38.500,44,.75)}${cubeCk(18,46.500,.65)}
${herbs([[25,39.500,20],[36,43,-30],[45,47.500,10],[20,44.500,50],[32,45.500,0],[41,38.500,-20]])}${dots([[30,43],[35,49]],'#2E2A24',.4)}`;

N['yakisoba'] = `${plate(44,29)}${noodles('#E0A84A','#B8822A','#F3CC7A')}
${floret(17,40.500,.9)}${floret(45.500,39.500,.9)}${floret(33,47,.8)}
${[[24,38,-30],[38,41,25],[29,44,10],[42,46,-15],[20,46,40]].map(([x,y,a])=>G(x,y,a,1,`<rect x="-3.600" y="-.9" width="7.200" height="2" rx="1" fill="#F08A24"/>`)).join('')}
${cubeCk(26,41.500,.8)}${cubeCk(36,37,.8)}${cubeCk(40,44,.75)}
<g fill="none" stroke-linecap="round" stroke-width="1.600"><path d="M30 39a2.600 1.600 0 0 1 5 .5" stroke="#D9412B"/><path d="M22 43a2.600 1.600 0 0 0 5 .3" stroke="#C6E39A"/><path d="M34 42.500a2.600 1.600 0 0 0 5-.3" stroke="#C6E39A"/></g>
<path d="M40 24l19 6.500M42.500 21l17 8" stroke="#8A5A32" stroke-width="1.700" stroke-linecap="round"/>${seeds([[28,36,20],[34,45,-30],[23,40.500,40]],'#FFF6DC')}`;

const penne = (x, y, a=0) => G(x,y,a,1,`<rect x="-4.200" y="-1.300" width="8.400" height="3.400" rx="1.200" fill="#D9AE3E"/><rect x="-4.200" y="-1.900" width="8.400" height="3" rx="1.200" fill="#F4D676"/><path d="M-3-1.100h5.500" stroke="#FBE9A8" stroke-width=".8" stroke-linecap="round"/><ellipse cx="4.200" cy="-.4" rx=".9" ry="1.500" fill="#C99A2E"/>`);
N['massa-frango-brocolis'] = `${plate(44,29)}<ellipse cx="32" cy="44" rx="22" ry="9" fill="#E9DCB8"/>
${penne(16,42.500,-20)}${penne(24,38.500,15)}${penne(33,37.500,-10)}${penne(42,39.500,25)}${penne(48,44,-15)}${penne(20,47,30)}${penne(29,43.500,-25)}${penne(38,45,10)}${penne(28,49.500,5)}${penne(40,49.500,-30)}${penne(13.500,46.500,60)}
${floret(21,41.500,.95)}${floret(36,41.500,.95)}${floret(45,47,.85)}${floret(31,47.500,.8)}
${cubeCk(27,40.500,.8)}${cubeCk(41,42.500,.8)}${cubeCk(24,45.500,.7)}${cubeCk(34,49.500,.7)}
${dots([[30,40],[44,41],[19,44]],'#FBF1CF',.7)}${dots([[36,47],[25,42.500]],'#B5311C',.5)}`;

/* ===== Café da manhã ===== */
const pdq = (x, y, s=1) => G(x,y,0,s,`<path d="M-7.500 1.500c-.3-4.800 3-8.500 7.500-8.500s7.800 3.700 7.500 8.500c-.2 2.800-3.400 4.500-7.500 4.500s-7.300-1.700-7.500-4.500Z" fill="#C98A2E"/><path d="M-7.500 .3c-.3-4.600 3-8 7.500-8s7.800 3.400 7.500 8c-.2 2.700-3.400 4.300-7.500 4.300s-7.300-1.600-7.500-4.300Z" fill="#EDB84A"/><path d="M-4.800-2.500c1-2.200 2.800-3.400 5-3.400" stroke="#FBE08A" stroke-width="1.600" stroke-linecap="round" fill="none"/>${dots([[2,-1],[-2,1.500],[4,2],[0,-4]],'#D99A2E',.8)}`);
N['pao-de-queijo'] = `${plate(46,28)}${pdq(17,37,1.100)}${pdq(47,37.500,1.100)}${pdq(32,31,1.150)}${pdq(24.500,44,1.200)}
${G(41,45.500,0,1.200,`<path d="M-7.500 1.500c-.3-4.800 3-8.500 7.500-8.500s7.800 3.700 7.500 8.500c-.2 2.800-3.400 4.500-7.500 4.500s-7.300-1.700-7.500-4.500Z" fill="#C98A2E"/><path d="M-7.500 .3c-.3-4.600 3-8 7.500-8s7.800 3.400 7.500 8c-.2 2.700-3.400 4.300-7.500 4.300s-7.300-1.600-7.500-4.300Z" fill="#EDB84A"/><ellipse cx="0" cy="-.5" rx="5.600" ry="4.600" fill="#FBF1CF"/>${dots([[-2,-2],[1.500,0],[-1,1.500],[3,-2.500],[-3.500,.5]],'#E9D9A8',1.100)}`)}`;

/* Panetone: mesma massa, dois recheios */
const panetoneBase = () => `${gsh(21,58)}
<path d="M14 44C12.4 31.5 18.5 15 32 15s19.6 16.5 18 29Z" fill="#D99A46"/>
<path d="M32 15c4.6 0 8.4 4.2 10.9 10.2 2.4 5.8 3.1 12.5 2.6 18.8H32Z" fill="#C48438" opacity=".38"/>
<path d="M22.5 22c-2.6 3.8-4 8.6-4.3 13.4" stroke="#F3CE82" stroke-width="2" stroke-linecap="round" fill="none"/>
<path d="M26 18.5c3.2 2.4 8.8 2.4 12 0" stroke="#F6D99C" stroke-width="1.2" stroke-linecap="round" fill="none" opacity=".8"/>
<path d="M32 17.5v8M25.5 22.5c4.3 1.4 8.7 1.4 13 0" stroke="#B07138" stroke-width="1" stroke-linecap="round" fill="none" opacity=".45"/>
<path d="M14 44h36l-4.4 13.4a4 4 0 0 1-3.9 2.9H22.3a4 4 0 0 1-3.9-2.9Z" fill="#C98A4B"/>
<path d="M46 44l-3.8 13.4a4 4 0 0 1-3.9 2.9h4.6a4 4 0 0 0 3.9-2.9L50 44Z" fill="#A96B32"/>
<path d="M13 44h38" stroke="#E3A862" stroke-width="3" stroke-linecap="round"/>
<path d="M20 47l-2 10M27 47l-1 13M34 47v13M41 47l1 12M47 47l2 10" stroke="#A96B32" stroke-width="1" stroke-linecap="round" opacity=".45"/>
<path d="M17 43.5c1-1.2 2.6-1.8 4.2-1.8M43 41.7c1.6 0 3.2.6 4.2 1.8" stroke="#B07138" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".5"/>`;
N['panetone-frutas-cristalizadas'] = `${panetoneBase()}
${chunk(22,33,.75,'#F08A24','#D2701A','#F7B25A',-20)}${chunk(37,27,.7,'#9DBF3B','#7A9B2A','#C6DA7A',15)}${chunk(43,36,.75,'#C8371F','#9E2A16','#F08A7A',-10)}${chunk(29,39,.65,'#F2C230','#D9A21E','#FBE08A',25)}${chunk(34,34,.6,'#E07B2E','#B85E1E','#F3A66A',40)}${chunk(24,24,.55,'#E3B23C','#B8901E','#F6D98A',10)}
${seeds([[24,30,20],[31,27,-30],[38,33,40],[41,24,10],[27,36,60],[44,32,-20],[18,34,0],[35,40,30]],'#5A3220',1.2,.6)}
${dots([[29,25],[37,38],[42,29],[20,31]],'#FBF6E8',.55)}`;
N['panetone-chocolate'] = `${panetoneBase()}
${cube(26,25.5,.65,'#5A3220','#3A1E12',10)}${cube(40,31,.7,'#5A3220','#3A1E12',-20)}${cube(20,39,.6,'#5A3220','#3A1E12',30)}${cube(33,22.5,.55,'#5A3220','#3A1E12',-10)}${cube(46,40,.6,'#5A3220','#3A1E12',15)}${cube(29,35,.6,'#5A3220','#3A1E12',-5)}${cube(37,38,.6,'#5A3220','#3A1E12',25)}
${seeds([[24,30,20],[31,27,-30],[38,33,40],[41,24,10],[27,36,60],[44,32,-20],[18,34,0],[35,40,30]],'#2A160C',1,.55)}
${dots([[29,25],[37,38],[42,29],[20,31]],'#8A5A40',.55)}`;

const banS = (x, y, s=1) => G(x,y,0,s,`<ellipse cx="0" cy=".7" rx="3.300" ry="2.100" fill="#D9B94A"/><ellipse cx="0" cy="0" rx="3.300" ry="2.100" fill="#FBEFB4"/><ellipse cx="0" cy="0" rx="1.500" ry=".8" fill="#F3DE8A"/>${dots([[-.5,-.2],[.5,.2]],'#B8963A',.25)}`);
const chip = (x, y, a=0) => G(x,y,a,1,`<path d="M-1.700 .9C-1.500-.3-.5-.7 0-1.900 .5-.7 1.500-.3 1.700 .9 1.200 1.700-1.200 1.700-1.700 .9Z" fill="#3A1E12"/><path d="M-.7 .3c.1-.4.4-.6.6-1" stroke="#8A5236" stroke-width=".45" stroke-linecap="round" fill="none"/>`);
const muffinChips = [[-5.500,-2.200,-20],[-1.800,-5.800,10],[2.800,-6.400,25],[.8,-2.200,-10],[5.800,-3,30],[-2.600,-.4,15],[3.600,.1,-15]].map(t=>chip(...t)).join('');
N['banana-bread'] = `${plate(46,28)}${muffin(19,35.500,1.050,muffinChips)}${muffin(45,35.500,1.050,muffinChips)}${muffin(32,39.500,1.250,muffinChips)}${banS(11.500,49,.9)}${banS(52.500,49,.9)}`;
N['panqueca-banana'] = `${plate(48,28)}${stack(4,'#E9B24A','#C98A2E','#F6D27E',45.500)}
<path d="M17 31.500c3 1 5 3 5.500 6 .3 2-1 3.500-2.300 3.200-1.200-.3-1.200-2-1-3.500.2-1.800-.8-2.500-2-2.800ZM45.500 32.500c-1.500 1.500-1.200 4-.5 6 .5 1.500 2 1.800 2.600.6.6-1.200.2-2.800.4-4.600Z" fill="#E0962A"/>
<ellipse cx="32" cy="32" rx="12" ry="3.600" fill="#E0962A" opacity=".85"/><path d="M24 31c2-1.200 5-1.800 8-1.800" stroke="#F6C96A" stroke-width="1.200" stroke-linecap="round" fill="none"/>
${banS(25,30.500,1.150)}${banS(32,28.500,1.150)}${banS(39,30.500,1.150)}${banS(31.500,33,1.050)}${leaf(42,26.500,-30,.7)}`;

N['overnight-oats'] = `${jar([[22,'#FBF6E8'],[30,'#EADBB8'],[41,'#B35FA6'],[45,'#F3E9D2']],`${seeds([[23,33,20],[28,36,-30],[34,33,40],[40,36.500,10],[26,39,-20],[37,39.500,60],[31,37,0],[42,32.500,30]],'#D9C59A',1.400,.7)}${dots([[24,43],[29,43.200],[35,42.800],[41,43.200]],'#8A3F7E',1)}${dots([[23,26],[30,27.500],[37,26],[42,28],[27,24.500],[34,24]],'#3A3632',.45)}`)}
${G(32,20,0,1,`${banS(-6,1,1.150)}${banS(1,2.500,1.150)}<circle cx="7" cy="0" r="2.800" fill="#C8371F"/><circle cx="6" cy="-1" r=".8" fill="#F08A7A"/><circle cx="-1.500" cy="-2" r="2.300" fill="#5E3A82"/><circle cx="-2.200" cy="-2.700" r=".6" fill="#9A7AC0"/><circle cx="3.500" cy="-2.500" r="2.200" fill="#5E3A82"/><circle cx="2.900" cy="-3.100" r=".6" fill="#9A7AC0"/>`)}${leaf(41.500,17,-30,.7)}
<path d="M50 43l8-22" stroke="#C9CCD1" stroke-width="2.200" stroke-linecap="round"/><ellipse cx="49.500" cy="46" rx="3" ry="4.200" transform="rotate(20 49.500 46)" fill="#B9BEC6"/>`;

N['panqueca-ricota'] = `${plate(48,28)}${stack(3,'#F3D08A','#D9A84A','#FBE7B4',45.500,15,5)}
<path d="M19 33c2.500 1 4 3 4.300 5.500.2 1.800-1 3-2.200 2.600-1.100-.4-1-2-.8-3.300.2-1.500-.6-2.300-1.800-2.800ZM44 34c-1.300 1.500-1 3.600-.3 5.300.5 1.300 1.800 1.500 2.400.5.5-1 .1-2.500.3-4Z" fill="#A82A3A"/>
<ellipse cx="32" cy="33.500" rx="11" ry="3.500" fill="#A82A3A"/><path d="M24.500 32.500c2-1.200 4.500-1.800 7.500-1.800" stroke="#D9566A" stroke-width="1.200" stroke-linecap="round" fill="none"/>
<circle cx="27" cy="31.500" r="2.800" fill="#C8371F"/><circle cx="26" cy="30.600" r=".8" fill="#F08A7A"/><circle cx="33.500" cy="30" r="2.500" fill="#5E3A82"/><circle cx="32.800" cy="29.300" r=".7" fill="#9A7AC0"/><circle cx="38" cy="32.500" r="2.400" fill="#C8371F"/><circle cx="37.200" cy="31.700" r=".7" fill="#F08A7A"/><circle cx="31" cy="34.500" r="2.100" fill="#5E3A82"/>
${leaf(36,27.500,-30,.75)}${leaf(39.500,29,10,.6)}`;

const gran = (pts) => pts.map(([x,y,k])=>`<circle cx="${x}" cy="${y}" r="${k||1.900}" fill="${(Math.round(x+y)%3) ? '#C98A3E' : '#A8682A'}"/>`).join('');
N['granola'] = `${jar([[21,'#D9A85A']],`${gran([[23,25],[27,23.500],[31,25.500],[35,23.500],[39,25.500],[42,23.500],[23,30],[27.500,28.500],[32,30.500],[36.500,28.500],[41,30.500],[24,35],[28.500,33.500],[33,35.500],[37.500,33.500],[41.500,36],[23.500,40],[28,38.500],[32.500,40.500],[37,38.500],[41,41],[25,45],[29.500,43.500],[34,45.500],[38.500,43.500],[27,49.500],[32,48.500],[37,49.500]])}${dots([[25,27.500],[33,27.500],[40,28],[29,36],[38,36.500],[26,42.500],[35,41.500],[31,46.500]],'#F3DDB0',1)}${dots([[30,32.500],[36,31],[24,37.500],[40,44],[30,41]],'#7A3C1E',1.100)}${dots([[28,25.500],[37,39.500],[33,43.500]],'#FBF6E8',.9)}`)}
${gran([[9,55],[12.500,56.500],[53,55.500],[56,57]])}${dots([[11,57.500],[55,58]],'#F3DDB0',.9)}${dots([[7,57.500]],'#7A3C1E',1)}`;

N['mingau-proteico'] = `${steam(30,7)}${bowl({band:'#9C6B4A',band2:'#7E5238',soup:'#E9D4AC',soup2:'#F3E3C2'})}
<path d="M16 30c3 2 7 .5 10-1.500s7-2.500 10-.5 6 1.500 9 0" stroke="#A8682A" stroke-width="2.400" stroke-linecap="round" fill="none"/><path d="M17.500 29.500c3 1.200 6 0 8.500-1.600" stroke="#C98A4A" stroke-width="1" stroke-linecap="round" fill="none"/>
${banS(18,26,1.200)}${banS(25,24,1.200)}${banS(32,23.500,1.200)}${banS(39,24.500,1.200)}${banS(46,27,1.150)}
${dots([[22,32.500],[30,33],[38,32.500],[44,31],[27,31.500],[35,30.500]],'#8A4A22',.5)}${dots([[41,29.500],[20,30.500]],'#8A4A22',.4)}`;

N['pudim-chia'] = `${jar([[23,'#F2EEE6'],[23,'#EDE8DE']],`${dots([[22,28],[25,33],[23,39],[26,44],[22,48],[29,30],[31,36],[28,41],[30,47],[34,27],[35,33],[33,40],[36,45],[39,29],[40,35],[38,41],[41,47],[43,31],[42,38],[43,44],[27,26.500],[37,25.500],[32,50],[25,36.500],[36,37.500]],'#3A3632',.55)}${dots([[24,30.500],[32,32],[40,32.500],[27,38],[35,42],[42,41],[30,44.500],[38,49]],'#8A857C',.5)}`)}
${cube(25,21.500,.85,'#F7B03A','#D98A1E')}${cube(33,19.500,.9,'#F7B03A','#D98A1E')}${cube(40,21.500,.85,'#F7B03A','#D98A1E')}${cube(29,17.500,.8,'#F7B03A','#D98A1E')}${cube(37,16.500,.75,'#F7B03A','#D98A1E')}${leaf(33,14,-30,.8)}${leaf(36.500,13,20,.65)}`;

N['crepe-aveia'] = `${plate(44,29)}${lf(49,39,30,1.100,'#6FAE46','#A6D873')}${tomC(52,46,.9)}${tomC(46.500,48.500,.75)}
<path d="M8 44c0-8 9-14.500 21-14.500 6 0 11 1.500 14.500 4L27 51c-10 0-19-2.500-19-7Z" fill="#B8842A"/>
<path d="M8 42.500c0-8 9-14.500 21-14.500 6 0 11 1.500 14.500 4L27 49.500c-10 0-19-2.500-19-7Z" fill="#E0B056"/>
<path d="M43.500 32c1.800 1.300 3 3 3.300 5L28.500 49.500H27Z" fill="#FBF6E8"/>
${cubeCk(36,40,.75)}${cubeCk(40.500,36.500,.7)}${cubeCk(32,44.500,.65)}${dots([[38,42.500],[34,46.500],[43,38.500]],'#FFFFFF',1)}${herbs([[36,44,20],[41,40,-20]])}
${dots([[16,38],[23,34],[30,37],[20,43],[27,41.500],[14,43.500],[34,32.500]],'#C99236',1.100)}<path d="M12 40c2.500-4.500 8-7.500 15-8" stroke="#F3CE82" stroke-width="1.500" stroke-linecap="round" fill="none"/>`;

/* ===== Lanches ===== */
const natFill = `${lett(10.2)}<rect x=".2" y="4.200" width="23.600" height="6.200" rx="2.800" fill="#FBF1DA"/>${[[3,6.500,-20],[8,8,30],[13,6.200,-10],[18,7.800,20],[21,6,-30],[6,9,10],[15.500,9.200,-20]].map(([x,y,a])=>`<rect x="${x-1.800}" y="${y-.5}" width="3.600" height="1" rx=".5" transform="rotate(${a} ${x} ${y})" fill="#F08A24"/>`).join('')}${dots([[10.500,7],[5,7.500],[19.500,8.800]],'#F3D9A6',1)}${dots([[12,8.800],[16.500,6.400]],'#4E8B2F',.45)}`;
N['sanduiche-natural'] = `${plate(46,28)}${sandw(7,24.500,1.150,natFill,'#D9B07A','#8A5A2E')}${sandw(26,31.500,1.250,natFill,'#D9B07A','#8A5A2E')}${tomC(15,49.500,.85)}`;

const riceBall = (x, y, s=1) => G(x,y,0,s,`<ellipse cx="0" cy="1" rx="6" ry="5" fill="#B8742A"/><ellipse cx="0" cy="0" rx="6" ry="5" fill="#E0A440"/><path d="M-3.800-2c1-1.600 2.600-2.400 4.400-2.400" stroke="#F6CE7A" stroke-width="1.400" stroke-linecap="round" fill="none"/>${dots([[2,-1],[-2,1.500],[3.500,2],[0,3],[-3.500,-.5]],'#C98A2E',.75)}${dots([[1,1],[-1,-2.500]],'#4E8B2F',.4)}`);
N['bolinho-arroz'] = `${plate(46,28)}${riceBall(17,38,1.150)}${riceBall(32,33,1.150)}${riceBall(46.500,38.500,1.150)}${riceBall(24.500,45.500,1.200)}
${G(41,46.500,0,1.200,`<ellipse cx="0" cy="1" rx="6" ry="5" fill="#B8742A"/><ellipse cx="0" cy="0" rx="6" ry="5" fill="#E0A440"/><ellipse cx=".5" cy="0" rx="4.400" ry="3.500" fill="#FFFDF4"/>${seeds([[-1.500,-1,20],[1.500,.5,-30],[0,1.800,60],[2.500,-1.500,10]],'#E6DECE')}${dots([[-.5,.5],[2,1.500]],'#4E8B2F',.4)}`)}${leaf(12,47,-20,.7)}`;

N['batata-recheada'] = `${plate(46,28)}
<path d="M9 41.500c0-7 9.500-12.500 23-12.500s23 5.500 23 12.500c0 6-9.500 10-23 10S9 47.500 9 41.500Z" fill="#8A5A2E"/><path d="M9 40c0-7 9.500-12.500 23-12.500s23 5.500 23 12.500c0 6-9.500 10-23 10S9 46 9 40Z" fill="#B8824A"/><path d="M13 37c3-4 9.500-6.500 17.500-6.800" stroke="#D9A86E" stroke-width="1.500" stroke-linecap="round" fill="none"/>
<path d="M15 39.500c1-4.500 8-7.500 17-7.500s16 3 17 7.500c.8 3.800-6.500 6.500-17 6.500s-17.800-2.700-17-6.500Z" fill="#F7E7B0"/>
<path d="M18 39c2.500-3 8-4.800 14-4.800 5.500 0 10.500 1.400 13.500 4 1.500 1.400.5 3-1.500 2.800-2-.2-2.800 1.500-5 1.700-2 .2-3-1.200-5-1.200s-3.500 1.800-6 1.600c-2-.2-2.800-1.600-5-1.600-2.600 0-6-.3-5-2.500Z" fill="#F7C531"/><path d="M21 37.500c2.500-1.500 6-2.400 10-2.400" stroke="#FCE48A" stroke-width="1.200" stroke-linecap="round" fill="none"/>
${dots([[24,39],[31,37],[38,39.500],[34,41.500],[27,41.500]],'#C8371F',1.300)}${herbs([[22,40.500,20],[29,39.500,-30],[36,37.500,10],[41,40.500,40],[32,43,0]])}${dots([[13,42],[50,43.500],[46,34],[18,46.500]],'#8A5A2E',.7)}`;

const wrapH = (x, y, a, s=1) => G(x,y,a,s,`<path d="M-13 5.800c-2.600 0-4.600-2.800-4.600-6.200s2-6.200 4.600-6.200H8V5.800Z" fill="#D9BE84"/><path d="M-13 4.800c-2.600 0-4.600-2.600-4.600-5.800s2-5.800 4.600-5.800H8V4.800Z" fill="#F3E0AE"/><path d="M-12-4.400h18" stroke="#FCF1D2" stroke-width="1.500" stroke-linecap="round"/>${dots([[-9,-1],[-3,1.500],[2,-2],[-6,2.500]],'#D9B46A',.9)}<ellipse cx="8" cy="-.5" rx="4.400" ry="6.200" fill="#E3CC92"/><ellipse cx="8" cy="-.5" rx="3.500" ry="5.100" fill="#6FAE46"/><ellipse cx="8" cy="-.2" rx="2.600" ry="3.800" fill="#E9D2A0"/>${dots([[7.500,-2],[8.800,.5],[7.200,1.800]],'#F3D9A6',1.100)}${dots([[9,-1.500],[7,.2]],'#D9412B',.6)}`);
N['wrap-frango-homus'] = `${plate(44,28)}${wrapH(27,36.500,-14,1.100)}${wrapH(31,45.500,-6,1.050)}${lf(50.500,39.500,30,.8)}${tomC(51.500,46.500,.8)}`;

N['torrada-ricota'] = `${plate(44,28)}${slab(31,37.500,-10,1.150,`<path d="M-11.500-6c1-4.500 6-6.500 11.500-6.200 5.500.3 10.500 2.200 11.500 6.700.8 4.200-1.500 9-4.500 11.500-4 3-12 3-15.500.2-3-2.500-4-8-3-12.200Z" fill="#EFE9DC"/><path d="M-10.500-6.500c1-3.800 5.500-5.500 10.500-5.300 5 .3 9.500 1.900 10.500 5.800.7 3.700-1.300 8-4 10.200-3.700 2.700-11 2.700-14.200.2-2.800-2.200-3.700-7.200-2.800-10.900Z" fill="#FFFFFF"/><path d="M-7-8c2-1.500 5-2.200 8-2" stroke="#F3EEE4" stroke-width="1.400" stroke-linecap="round" fill="none"/><path d="M-9-3c3 2 6 .5 9-1.500s6-2 9 0M-7 3c3 1.500 5.500.5 8-1s5-1.500 7.500 0" stroke="#D99A2E" stroke-width="1.700" stroke-linecap="round" fill="none"/>${[[-5,-5.500,20],[3,-6.500,-30],[6,1,10],[-3,2,50],[0,-1.500,-10]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="0" cy=".4" rx="2.300" ry="1.600" fill="#8A5A2E"/><ellipse cx="0" cy="0" rx="2.300" ry="1.600" fill="#B8824A"/><path d="M-1.300 0h2.600M0-1v2" stroke="#8A5A2E" stroke-width=".5"/></g>`).join('')}`)}${leaf(47,47,-20,.7)}`;

const pestoFill = `${lett(10.2)}<rect x=".2" y="6.800" width="23.600" height="3.600" rx="1.600" fill="#E4553A"/>${dots([[4,8.600],[10,8.800],[16,8.600],[21,8.800]],'#F7A08A',.6)}<rect x=".2" y="4" width="23.600" height="3.600" rx="1.600" fill="#F3D9A6"/><path d="M1.500 5c2 .8 4 .8 6 0s4-.8 6 0 4 .8 6 0 2.500-.6 3.500-.2" stroke="#5E9B3B" stroke-width="1.400" stroke-linecap="round" fill="none"/>${dots([[5,6.500],[13,6.500],[19,6.300]],'#D9B46A',.5)}`;
N['sanduiche-pesto'] = `${board()}${sandw(8,21,1.300,pestoFill,'#F1DCA8','#C99A52')}${sandw(28,27,1.150,pestoFill,'#F1DCA8','#C99A52')}${leaf(51,46.500,-20,.8,'#3F7D2B')}${leaf(14,47.500,20,.7,'#3F7D2B')}`;

const brus = (x, y, a=0, s=1) => G(x,y,a,s,`<path d="M-11 2l15-4 6.500 4.500v2.600l-15 4-6.500-4.500Z" fill="#B8742E"/><path d="M-11 2l15-4 6.500 4.500-15 4Z" fill="#EBCB8E" stroke="#C98A3E" stroke-width="1" stroke-linejoin="round"/><path d="M-7.500 2.200l11-2.900 4 2.800-11 2.900Z" fill="#D9412B"/>${dots([[-4,1.800],[-.5,.8],[3,.5],[-1.500,3.200],[2,2.300],[5,1.800]],'#F07A5E',1.100)}${dots([[-2.500,1.200],[1.500,1.500],[4,2.600]],'#FBE9D2',.5)}`);
N['bruschetta'] = `${board()}${brus(19,30,-4,1.200)}${brus(42,31.500,-4,1.200)}${brus(30.500,39.500,-4,1.250)}${leaf(19,29.500,20,.75,'#3F7D2B')}${leaf(42.500,31.200,-30,.75,'#3F7D2B')}${leaf(31,39.500,10,.8,'#3F7D2B')}${leaf(52,45.500,-20,.6,'#3F7D2B')}`;

const cookie = (x, y, s=1) => G(x,y,0,s,`<ellipse cx="0" cy="1.300" rx="8" ry="4.800" fill="#3A2416"/><ellipse cx="0" cy="0" rx="8" ry="4.800" fill="#6B4528"/><path d="M-5.500-1.500c1.500-1.600 3.500-2.300 6-2.300" stroke="#8A5E3C" stroke-width="1.400" stroke-linecap="round" fill="none"/>${seeds([[-3,.5,20],[1,-1.500,-30],[4,1,40],[-1,2.500,10],[2.500,2.800,-20],[-5,2,60]],'#E9D2A0',1.300,.7)}${dots([[0,.5],[-2,-2],[5,-1]],'#2A180E',.8)}`);
N['cookies-aveia'] = `${plate(46,28)}${cookie(18,39,1.150)}${cookie(45,40,1.150)}${cookie(32,34.500,1.150)}${cookie(26,46,1.200)}${cookie(40.500,47,1.150)}${banS(52,50,.7)}${banS(11,48,.7)}`;

const patty = (x, y, s=1) => G(x,y,0,s,`<ellipse cx="0" cy="1.600" rx="8" ry="5" fill="#B8742A"/><ellipse cx="0" cy="0" rx="8" ry="5" fill="#E3A93F"/><path d="M-5.500-1.500c1.500-1.700 3.500-2.400 6-2.400" stroke="#F8D488" stroke-width="1.400" stroke-linecap="round" fill="none"/>${dots([[-3,1],[1,-1],[4,1.500],[-1,3],[3,-2.500]],'#C98A2E',.8)}${dots([[0,1],[-4,-1],[5,-.5],[2,3]],'#4E8B2F',.5)}${dots([[-1.500,-2.500],[3,.500]],'#F7C9A8',.6)}`);
N['bolinho-atum'] = `${plate(46,28)}${patty(18,39,1.150)}${patty(32,34.500,1.150)}${patty(27,46,1.200)}${patty(42,45.500,1.150)}${lemon(49.500,36,-25,.9)}${leaf(12,47.500,-20,.7)}${sprig(50,49,60,.7)}`;

N['xis-frango'] = `${gsh(23,58.200)}
<path d="M7 45h50v3.500a6 6 0 0 1-6 6H13a6 6 0 0 1-6-6Z" fill="#C98232"/><path d="M7 45h50v2.400H7Z" fill="#E3A04A"/>
<rect x="6" y="40.500" width="52" height="5" rx="2.500" fill="#F3D9A6"/>${dots([[13,43],[22,43.200],[31,42.800],[40,43.200],[49,43]],'#D9B46A',.9)}
<path d="M5.500 40.500c0-1 .8-1.800 1.800-1.800h49.400c1 0 1.800.8 1.800 1.800 0 .9-.6 1.600-1.500 1.800l-5 .9-3.500 3.600-3-3.300-7 .5-3.500 4-3.500-4.200-7 .2-3 3-3.500-3.500-7-1.200c-.9-.2-1.500-.9-1.500-1.800Z" fill="#F7C531"/>
<rect x="7" y="35.500" width="50" height="4" rx="2" fill="#FFFFFF"/><ellipse cx="22" cy="37.300" rx="4" ry="1.500" fill="#F29F18"/><ellipse cx="42" cy="37.300" rx="4" ry="1.500" fill="#F29F18"/>
<rect x="7" y="32.200" width="50" height="3.800" rx="1.900" fill="#E4553A"/>${dots([[12,34.200],[20,34],[28,34.300],[36,34],[44,34.300],[52,34]],'#F5C83A',.9)}${dots([[16,34.300],[24,34.200],[32,34],[40,34.300],[48,34]],'#6FAE46',.9)}
<path d="M4.500 32c1-2.600 3.300-1 5-2.600 1.600-1.500 3.600-1.500 5.200 0 1.700 1.600 3.600 1.600 5.200 0 1.700-1.600 3.700-1.600 5.300 0 1.600 1.600 3.600 1.600 5.200 0 1.700-1.600 3.700-1.600 5.300 0 1.600 1.600 3.600 1.600 5.200 0 1.700-1.600 3.700-1.600 5.300 0 1.600 1.600 3.600 1.600 5.200 0 1.700-1.600 3.900-.1 4.800 2.600.4 1.400-.9 2.200-2.400 1.800-1.800-.5-3.200.6-5 .6s-3.300-1-5.200-1-3.400 1-5.300 1-3.300-1-5.200-1-3.400 1-5.300 1-3.300-1-5.200-1-3.400 1-5.300 1-3.300-1-5.200-1-3.300 1.100-5.200.6c-1.600-.4-3.300-.4-2.800-2Z" fill="#7DB843"/>
<path d="M6 30.500c0-7 11-12.500 26-12.500s26 5.500 26 12.500c0 1-.8 1.600-1.800 1.600H7.800c-1 0-1.800-.6-1.800-1.600Z" fill="#DE9A44"/><path d="M47 20.500c6.500 2.200 11 5.800 11 10 0 1-.8 1.600-1.800 1.600h-6c1.500-4 .5-8-3.200-11.600Z" fill="#C5822F"/>
<path d="M11 27.500c2-4 8.500-6.800 17-7.300" stroke="#F3C27A" stroke-width="2.200" stroke-linecap="round" fill="none"/><path d="M14 30l36-.5M16 26l32-.5" stroke="#B8742A" stroke-width="1" stroke-linecap="round" opacity=".55"/>`;

N['ceviche'] = `${gsh(18,58)}<path d="M28 43h8v9h-8Z" fill="#DCE6EA" fill-opacity=".8"/><ellipse cx="32" cy="54" rx="11" ry="2.800" fill="#E8EEF1"/><ellipse cx="32" cy="53.500" rx="11" ry="2.500" fill="#F7FAFB"/>
<path d="M8 25c0 11 10.500 19.500 24 19.500S56 36 56 25Z" fill="#EAF1F4" fill-opacity=".85"/><path d="M56 25c0 11-10.500 19.500-24 19.500-1.500 0-3-.1-4.400-.3C38.500 42.500 47 35.500 48.500 25Z" fill="#D3DEE4" fill-opacity=".8"/>
<path d="M12 30c2 6 7 10.500 13.500 12.500" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/>
<ellipse cx="32" cy="25" rx="24" ry="7" fill="#C9D6DC"/><ellipse cx="32" cy="24.500" rx="24" ry="7" fill="#F7FAFB"/><ellipse cx="32" cy="25" rx="21" ry="5.500" fill="#F3F0DC"/>
${cube(18,24,.85,'#FFFFFF','#E3DCCB')}${cube(27,21.500,.9,'#FFFFFF','#E3DCCB')}${cube(37,22,.9,'#FFFFFF','#E3DCCB')}${cube(46,24.500,.85,'#FFFFFF','#E3DCCB')}${cube(23,27.500,.85,'#FFFFFF','#E3DCCB')}${cube(33,27,.9,'#FFFFFF','#E3DCCB')}${cube(42,28,.8,'#FFFFFF','#E3DCCB')}
<g fill="none" stroke="#B35FA6" stroke-width="1.300" stroke-linecap="round"><path d="M14 26a2.600 1.500 0 0 1 5-.4M30 24.500a2.600 1.500 0 0 1 5 .2M39 25.500a2.600 1.500 0 0 0 5 .3M25 23a2.600 1.500 0 0 0 4.500.6"/></g>
${cube(30,18.500,.6,'#F7A53A','#D97F1E')}${cube(49,27.500,.55,'#F7A53A','#D97F1E')}${leaf(22,21.500,30,.65)}${leaf(41,20.500,-20,.6)}${leaf(36,29.500,10,.55)}${dots([[25,25.500],[44,22.500]],'#C8371F',.6)}${lemon(51,19,-30,.75,'#7FB23A','#DDF0A8')}`;

const fal = (x, y, s=1) => G(x,y,0,s,`<circle cx="0" cy=".9" r="4.800" fill="#6B4A1E"/><circle cx="0" cy="0" r="4.800" fill="#A87A36"/><path d="M-3-1.800a3.600 3.600 0 0 1 4-2" stroke="#C99C56" stroke-width="1.300" stroke-linecap="round" fill="none"/>${dots([[1.500,.5],[-1.500,2],[2.500,-1.500],[-2.500,-.5]],'#7A5626',.7)}${dots([[0,1.500],[2,2.200]],'#5E7A3A',.5)}`);
N['falafel'] = `${plate(44,29)}${lf(11.500,41.500,-30,1.150,'#6FAE46','#A6D873')}${tomC(12,48.500,.9)}${cuke(18,50,.75)}
${fal(25,38,1.150)}${fal(37,36,1.150)}${fal(47,41,1.150)}${fal(31,45.500,1.200)}${fal(43,48,1.100)}
${G(21,46.500,0,1,`<circle cx="0" cy=".9" r="4.800" fill="#6B4A1E"/><circle cx="0" cy="0" r="4.800" fill="#A87A36"/><circle cx=".3" cy="0" r="3.500" fill="#9CB85A"/>${dots([[-1,-.8],[1.200,.6],[0,1.600]],'#C6DA8E',.6)}`)}
<path d="M24 41c4 2.500 8 1 12-1s8-1.500 12 1M28 47.500c3 1.500 6 .8 9-.6" stroke="#FBF3DC" stroke-width="1.700" stroke-linecap="round" fill="none"/>${herbs([[33,41,20],[41,44,-30],[27,42.500,40]])}${seeds([[36,42,20],[30,40,-30]],'#FFF8E2')}`;

N['quiche-alho-poro'] = `${plate(45,29)}
<path d="M9 40v5c0 5.500 10 9.500 23 9.500 4 0 7.700-.4 11-1.200L32 44Z" fill="#B8742A"/><path d="M55 40v5c0 3.400-4.500 6.300-11 7.800L41 44Z" fill="#A8682A"/>
<ellipse cx="32" cy="40" rx="23" ry="10" fill="#D9A040"/>
<path d="M32 40L55 40A23 10 0 0 1 43.500 48.700Z" fill="#F2EDE3"/>
<path d="M32 40l11.500 8.700c6.500-1.500 11.500-4.500 11.500-8.700v5c0 3.400-4.500 6.300-11 7.800Z" fill="#F7E7A6"/><path d="M43.500 48.700l.5 4.100" stroke="#B8742A" stroke-width="1.200"/>
<path d="M11.500 40c0-4.700 9.200-8.500 20.500-8.500S52.500 35.300 52.500 40H32l10.500 8c-3 .7-6.600 1-10.500 1-11.300 0-20.500-3.800-20.500-9Z" fill="#F6DE8C"/>
<g fill="none" stroke="#7DB843" stroke-width="1.300"><ellipse cx="20" cy="38" rx="2.800" ry="1.500"/><ellipse cx="29" cy="35" rx="2.800" ry="1.500"/><ellipse cx="40" cy="36" rx="2.800" ry="1.500"/><ellipse cx="25" cy="43" rx="2.800" ry="1.500"/><ellipse cx="17" cy="42.500" rx="2.400" ry="1.300"/><ellipse cx="33" cy="45.500" rx="2.400" ry="1.300"/><ellipse cx="46" cy="38.500" rx="2.200" ry="1.200"/></g>
${dots([[24,38.500],[34,38],[15,39.500],[29,46.500],[21,45]],'#E0A22E',1.200)}<path d="M14.500 36.500c3-2.500 9-4.200 16-4.400" stroke="#FBEFC0" stroke-width="1.300" stroke-linecap="round" fill="none"/>
<path d="M9 40c0-5.500 10.300-10 23-10s23 4.500 23 10" stroke="#C98A2E" stroke-width="2" fill="none" stroke-dasharray="2.600 1.400"/>${leaf(50,52,-20,.75)}`;

N['pastinha-ricota'] = `${board()}
${[[-28,0],[-18,1],[20,2]].map(([a,k],i)=>G(44+i*4,38,a,1,`<rect x="-1.600" y="-13" width="3.200" height="15" rx="1.400" fill="${i===1 ? '#8DC25C' : '#F08A24'}"/><rect x="-1.600" y="-13" width="1.300" height="15" rx=".6" fill="${i===1 ? '#C6E39A' : '#F7B25A'}"/>`)).join('')}
<path d="M9 34c0 9 7 15 17 15s17-6 17-15Z" fill="#E4DCCB"/><path d="M9 34c0 9 7 15 17 15 1 0 2-.1 3-.2-8.500-1-14.500-6.500-15.500-14.800Z" fill="#F7F3EA"/>
<ellipse cx="26" cy="34" rx="17" ry="5.600" fill="#DAD2C2"/><ellipse cx="26" cy="33.400" rx="17" ry="5.600" fill="#FFFFFF"/><ellipse cx="26" cy="33.800" rx="14.500" ry="4.300" fill="#FBF8F0"/>
<path d="M15 34c2-2.200 6.500-3.400 11-3.400s9 1.200 11 3.400" stroke="#EDE5D4" stroke-width="1.400" stroke-linecap="round" fill="none"/><ellipse cx="27" cy="34" rx="4.500" ry="1.500" fill="#E3C54A"/>
${herbs([[19,33.500,20],[24,35.800,-30],[31,32.500,10],[35,35,40],[22,31.500,0],[29,36.500,60]])}${dots([[26,33.500],[33,33.500]],'#B5311C',.55)}
${toast(13,45.500,1,-6)}${toast(41,47,.95,8)}`;

/* ===== Sobremesas ===== */
const brig = (x, y, s=1, cup='#C8371F', cup2='#9E2A16') => G(x,y,0,s,`<path d="M-7.500 1h15l-1.800 6.500a1.800 1.800 0 0 1-1.800 1.300h-7.800A1.800 1.800 0 0 1-5.700 7.500Z" fill="${cup}"/><path d="M-5 1.500l1 7M-1.700 1.500l.4 7.300M1.700 1.500l-.4 7.300M5 1.500l-1 7" stroke="${cup2}" stroke-width=".9"/><circle cx="0" cy="-.5" r="7" fill="#3A1E12"/><circle cx="0" cy="-1.500" r="7" fill="#5A3220"/><path d="M-4.500-4.500c1.200-1.800 3-2.800 5-2.800" stroke="#8A5A40" stroke-width="1.500" stroke-linecap="round" fill="none"/>${seeds([[-3,-1,20],[1,-3.500,-30],[4,-.5,40],[-1,2,10],[2.500,2.500,-20],[-4.500,1.500,60],[0,-6,0],[5,-3.500,30]],'#2A140A',1.300,.55)}${seeds([[-1.500,-3,50],[3,.8,-10],[-3.500,3,20]],'#8A5A40',1.100,.45)}`);
N['brigadeiro'] = `${plate(46,28)}${brig(18,35,1.100)}${brig(46,35.500,1.100)}${brig(32,31,1.100,'#E3B23C','#C4962A')}${brig(25,43,1.200,'#E3B23C','#C4962A')}${brig(40,43.500,1.200)}`;

/* Caramel slice: barra em 3/4, base de amendoim, caramelo e chocolate */
N['caramel-slice'] = (()=>{
  const band = (o, h, cl, cr) => `<path d="M10 ${27+o}L30 ${33+o}V${33+o+h}L10 ${27+o+h}Z" fill="${cl}"/><path d="M30 ${33+o}L54 ${26+o}V${26+o+h}L30 ${33+o+h}Z" fill="${cr}"/>`;
  const nuts = [[14,38.6],[19,41.2],[24,41.4],[27,43.8],[35,44.6],[41,41.6],[46,41.4],[50,38.6],[16,42],[38,42.4],[44,44.4]];
  return `${plate(49,25)}${band(0,4,'#4A2A1C','#3A2014')}${band(4,6,'#D99A3E','#C07F28')}${band(10,6,'#DDBB85','#C9A066')}
${nuts.map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.1" ry=".7" fill="#A8773E"/>`).join('')}
<path d="M12 32.2L29 37.3M32 37.3L52 31.5" stroke="#EDB85E" stroke-width=".9" stroke-linecap="round"/>
<path d="M10 27L34 20L54 26L30 33Z" fill="#5B3424"/><path d="M13.5 27.2L33.6 21.4" stroke="#7A4A33" stroke-width="1.3" stroke-linecap="round"/><path d="M30 33L54 26" stroke="#2E180F" stroke-width=".6" opacity=".6"/>`;
})();

N['mousse-maracuja'] = `${gsh(15,58)}<path d="M29.500 44h5v8h-5Z" fill="#DCE6EA" fill-opacity=".85"/><ellipse cx="32" cy="54" rx="10" ry="2.800" fill="#D3DEE4"/><ellipse cx="32" cy="53.400" rx="10" ry="2.500" fill="#F7FAFB"/>
<path d="M13 19c0 14 7.500 25.500 19 25.500S51 33 51 19Z" fill="#F7D04A"/><path d="M51 19c0 14-7.500 25.500-19 25.500-1.200 0-2.300-.1-3.400-.4C38 42 43.500 32 44.500 19Z" fill="#E3B02E"/>
<path d="M13 19c0 14 7.500 25.500 19 25.500S51 33 51 19Z" fill="none" stroke="#E8EEF1" stroke-width="1.600"/><path d="M17 24c1 7.500 4.500 13.500 9.500 16.500" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="2" stroke-linecap="round" fill="none"/>
<ellipse cx="32" cy="19" rx="19" ry="5.400" fill="#FBE27A"/><ellipse cx="32" cy="19" rx="19" ry="5.400" fill="none" stroke="#E8EEF1" stroke-width="1.400"/>
<path d="M20 19c1-2.200 5.500-3.600 11-3.400 5.500.2 10.500 1.400 12 3.400 1.200 1.800-2 3-5.500 2.600-3-.4-4 1-7 1s-4.500-1.200-7.500-1c-2.500.2-4-.8-3-2.600Z" fill="#E9A21E"/>
${seeds([[24,19,20],[28,17.500,-30],[32,20.500,60],[36,18,10],[40,19.500,-20],[30,19,40],[35,21,0]],'#2E2A24',1.200,.8)}<path d="M23 18c2-1 4.500-1.500 7-1.500" stroke="#F8CB5A" stroke-width="1" stroke-linecap="round" fill="none"/>${leaf(43,14,-30,.8)}`;

N['arroz-doce'] = `${bowl({band:'#B35FA6',band2:'#93488A',soup:'#FBF6E8',soup2:'#FFFDF6'})}
${seeds([[15,29,20],[20,26,-30],[25,30,60],[30,25.500,10],[35,30,-40],[40,26,30],[45,29.500,-10],[23,32.500,80],[32,33,0],[41,32.500,-60],[28,22.500,40],[37,22.500,-20],[18,31.500,50],[47,27,20]],'#E9E1D0',1.500,.75)}
<path d="M18 29.500c4 1.800 9-.5 13-2.500s8-2.500 12-.5" stroke="#B8742A" stroke-width="3.400" stroke-linecap="round" fill="none" opacity=".5"/>${dots([[20,28.500],[24,30.500],[28,28],[32,27],[36,26.500],[40,27.500],[26,26.500],[34,29.500],[30,30.500]],'#8A4A22',.5)}
<path d="M38 31l17-9" stroke="#6B3A1E" stroke-width="3.200" stroke-linecap="round"/><path d="M39 30.200l15-8" stroke="#A8643C" stroke-width="1" stroke-linecap="round"/>`;

N['sagu-uva'] = `${gsh(18,58)}<path d="M28 43h8v9h-8Z" fill="#DCE6EA" fill-opacity=".85"/><ellipse cx="32" cy="54" rx="11" ry="2.800" fill="#D3DEE4"/><ellipse cx="32" cy="53.400" rx="11" ry="2.500" fill="#F7FAFB"/>
<path d="M8 25c0 11 10.500 19.500 24 19.500S56 36 56 25Z" fill="#6B2A6E"/><path d="M56 25c0 11-10.500 19.500-24 19.500-1.500 0-3-.1-4.400-.3C38.500 42.500 47 35.500 48.500 25Z" fill="#54205A"/>
${dots([[14,30],[19,34],[24,38],[30,40.500],[36,40],[42,37],[47,33],[18,29],[24,32.500],[30,35],[36,34.500],[42,31.500],[50,29],[27,29.500],[34,29.500],[40,27.500]],'#8A4A92',1.900)}${dots([[13.500,29.500],[23.500,37.500],[29.500,34.500],[35.500,34],[41.500,31],[26.500,29]],'#B88AC0',.6)}
<path d="M8 25c0 11 10.500 19.500 24 19.500S56 36 56 25Z" fill="none" stroke="#E8EEF1" stroke-width="1.600"/><path d="M12 30c2 6 7 10.500 13.500 12.500" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="2" stroke-linecap="round" fill="none"/>
<ellipse cx="32" cy="25" rx="24" ry="7" fill="#7A3280"/><ellipse cx="32" cy="25" rx="24" ry="7" fill="none" stroke="#E8EEF1" stroke-width="1.400"/>
${dots([[14,25.500],[19,22.500],[24,27],[45,22.500],[50,25.500],[41,28.500],[47,28],[17,28],[22,30]],'#9A5AA2',1.900)}
<path d="M22 25c1-3 5.500-5 11-4.800 5.500.2 10 2 11 4.600.8 2.200-2 3.600-5.500 3.200-3-.4-4 1.200-7 1.200s-4.500-1.400-7.500-1.200c-2.500.2-3-1.600-2-3Z" fill="#FBF1CF"/><path d="M25.500 24c2-1.500 5-2.200 8-2" stroke="#FFFFFF" stroke-width="1.200" stroke-linecap="round" fill="none"/>${dots([[31,25.500],[36,24.500]],'#B8742A',.4)}`;

const peach = (x, y, a=0, s=1) => G(x,y,a,s,`<ellipse cx="0" cy="1.300" rx="9.500" ry="7" fill="#C96A1E"/><ellipse cx="0" cy="0" rx="9.500" ry="7" fill="#F7A545"/><path d="M-6.500-2.500c1.500-2.500 4-3.800 7-3.800" stroke="#FCCB82" stroke-width="1.700" stroke-linecap="round" fill="none"/><ellipse cx=".5" cy=".3" rx="3.800" ry="2.800" fill="#C8502A"/><ellipse cx=".3" cy="0" rx="2.600" ry="1.800" fill="#E06A3A"/><path d="M-8 2c1 2 3 3.300 5.500 3.800M5 4.500c1.500-.6 2.800-1.600 3.500-3" stroke="#B8581A" stroke-width="1.300" stroke-linecap="round" fill="none" opacity=".6"/>`);
N['pessego-assado'] = `${plate(44,29)}${peach(21,38.500,-10,1.150)}${peach(42,41,10,1.150)}
<ellipse cx="32" cy="47" rx="7.500" ry="4" fill="#E6DECE"/><ellipse cx="32" cy="46" rx="7.500" ry="4" fill="#FFFFFF"/><path d="M27.500 45.500c1.500-1.500 4.500-2 7-1" stroke="#EFE9DC" stroke-width="1.300" stroke-linecap="round" fill="none"/>
${gran([[29,45,1.500],[33,46.500,1.500],[35.500,44.500,1.300],[31,47.500,1.300],[21,38.500,1.300],[42.500,41,1.300],[24,36,1.100],[40,43.500,1.100]])}${dots([[30.500,45],[34,45.200],[22.500,39.500],[41,41.800]],'#F3DDB0',.7)}
<path d="M14 46c2 2 5 3 8 2.800M44 49.500c3 0 5.500-1 7-3" stroke="#D99A2E" stroke-width="1.500" stroke-linecap="round" fill="none"/>${leaf(32,35,-20,.8)}${leaf(35.500,36.500,30,.6)}`;

N['omurice'] = `${plate(44,29)}
<path d="M9.500 43c0-4.500 4.500-8 11-9.500l22 9.500c-2 5-9 8-18 8-9.500 0-15-3.500-15-8Z" fill="#D9742E"/><path d="M11.500 42.500c0-3.800 4-6.800 9.500-8l20 8.500c-2 4.200-8 6.800-16 6.800-8 0-13.500-3-13.500-7.300Z" fill="#F0923E"/>
${seeds([[14,43,20],[18,46,-30],[23,48.500,10],[29,49,40],[35,48,-20],[16,40,60],[20,43.500,0]],'#FBD9A8',1.300,.65)}${cube(17,45.500,.45,'#F3D9A6','#CFA868')}${cube(26,48,.45,'#F3D9A6','#CFA868')}${dots([[21,46.500],[31,48.500]],'#4E8B2F',.6)}
<path d="M12 37.500c2-7.500 10.500-12.500 21.500-12 11 .5 20 5.500 21.500 12.500 1 4.500-3 8.500-9.500 9.500-4 .6-7.500-.5-11-2.500-4-2.300-8-5-13-5.500-4-.4-7.500-.500-9.500-2Z" fill="#D9A21E"/>
<path d="M12 36c2-7.500 10.500-12.500 21.500-12 11 .5 20 5.500 21.500 12.500 1 4.500-3 8.500-9.500 9.500-4 .6-7.500-.5-11-2.500-4-2.300-8-5-13-5.500-4-.4-7.500-.5-9.500-2Z" fill="#F7CE48"/>
<path d="M17.500 33.500c3-4.500 9-7 16-6.800" stroke="#FCE48A" stroke-width="2.200" stroke-linecap="round" fill="none"/><path d="M40 43.500c3.500 0 7-1.200 9.500-3.500" stroke="#E3B02E" stroke-width="1.300" stroke-linecap="round" fill="none"/>
<path d="M22 34.500c2.500 3 4.500-3.500 7.500-.500s4.500-3.500 7.500-.5 4.500-3.500 7.500-.5 3.500-2 5-1" stroke="#9E2A16" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="M22 33.800c2.500 3 4.500-3.500 7.500-.5s4.500-3.500 7.500-.5 4.500-3.500 7.500-.5 3.500-2 5-1" stroke="#D9412B" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="M23.500 33.500c1.500 1.200 2.500-.8 3.800-1.800M38.500 32.800c1.500 1.200 2.500-.8 3.800-1.800" stroke="#F08A6A" stroke-width=".8" stroke-linecap="round" fill="none"/>
${herbs([[30,38.500,20],[43,36.500,-30],[36,29,10],[25,30,40]])}${leaf(51.500,48.500,-20,.8)}${leaf(48,51,20,.6)}`;

/* ===== Bolos: fatia em bloco, cobertura conforme a escolha ===== */
const TOPC2 = {casquinha:['#5B3424','#4A2A1C'], brigadeiro:['#4A2A1C','#3A2014'], ganache:['#3A2014','#28150C'], 'calda-laranja':['#F7B34A','#E0902A'], 'glace-limao':['#FBF9F0','#E6E2D2'], 'calda-coco':['#FAF5E6','#E4DCC6'], 'acucar-canela':['#C78A4E','#A86B3C'], goiabada:['#B02E30','#8A2022']};
const FR = [[17,37.5],[22,42.4],[27.5,39.2],[31.5,45.5],[34.5,41],[19.5,45],[25.5,46.6]], FR2 = [[20,40.2],[29.5,43],[24,36.8],[33,48.2],[15.5,42.6]], SD = [[42,43.5],[46.5,39.5],[49.5,44.5],[44,48]], TP = [[22,29],[28,26.5],[34,28],[40,30.5],[30,31.5],[37,33],[45,29.5],[25,31.2]];
const cakeV2 = (id, topId) => {
  const k = (typeof ILL!=='undefined' && ILL.CK[id]) || {s:'#E9C277', s2:'#D7AC5C', nat:'#D9A85C'};
  const t = topId && topId!=='nenhuma' ? TOPC2[topId] : null, h = k.short ? 10.5 : 14, dy = h - 14;
  const sh = pts => pts.map(([x,y])=>[x, y + (y > 40 ? dy : dy/2)]);
  const drip = !!t && topId!=='acucar-canela';
  let inc = '';
  if(id==='formigueiro') inc = dots(sh([...FR, ...FR2.slice(0,3)]),'#3B2216',.8) + dots(sh(SD),'#3B2216',.8);
  else if(id==='maca') inc = sh([[18,39],[26,43],[32,40.500],[21,45.500]]).map(([x,y])=>`<rect x="${x-1.700}" y="${y-1.400}" width="3.400" height="2.800" rx=".6" fill="#F6E7C0"/>`).join('') + sh([[43,44],[48,41]]).map(([x,y])=>`<rect x="${x-1.500}" y="${y-1.300}" width="3" height="2.600" rx=".6" fill="#E6D2A4"/>`).join('');
  else inc = `<g opacity=".5">${dots(sh(FR), k.s2, .75)}</g><g opacity=".3">${dots(sh(FR2), '#FFFFFF', .6)}</g><g opacity=".13">${dots(sh(SD), '#000000', .75)}</g>`;
  const top = t ? t[0] : k.nat;
  let topX = `<path d="M18.500 29.200l9.500-4.600 8 2M40 28.200l5 1.300" stroke="#FFFFFF" stroke-opacity="${t && /glace|coco/.test(topId) ? .9 : .28}" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  if(topId==='brigadeiro') topX += seeds(TP.map(([x,y],i)=>[x,y,i*40]),'#1F110A',1.200,.5);
  if(topId==='calda-coco') topX += seeds(TP.map(([x,y],i)=>[x,y,i*50]),'#FFFFFF',1.500,.6) + seeds(TP.slice(0,5).map(([x,y],i)=>[x+2,y+.8,i*70]),'#EDE4CC',1.200,.5);
  if(topId==='acucar-canela') topX += dots(TP,'#F6E7C8',.75) + dots(TP.slice(0,5).map(([x,y])=>[x+2.200,y+.9]),'#8A5A30',.5);
  if(k.crumb) topX += [[18.500,30.500],[23,28],[28,25.800],[34,26.200],[40,28],[46,29.500],[25,31.500],[32,30],[38,31.500],[29,28.500],[36,33.500],[43,32],[33,34.500],[22,32.500]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#E9C97E"/><circle cx="${x-.5}" cy="${y-.5}" r=".9" fill="#FBEFC8"/>`).join('');
  if(id==='fuba' && !t) topX += seeds([[26,28,20],[34,29.500,-30],[41,30.500,40],[30,32,10]],'#7E5A2E',1.100,.5);
  const glaze = drip ? `<path d="M11.800 30.600c0-.8.5-1.300 1.200-1.600l15-7.200 25 6.300c.9.300 1.300.9 1.300 1.700v3.200c0 1.500-1.300 2-2.100.9-.6-.9-1.500-.8-2 .2l-1.500 3.100c-.7 1.400-2.300 1.200-2.500-.4l-.2-1.100c-.2-1.100-1.300-1.300-2-.5l-1.800 2.100c-.9 1.100-2.300.5-2.300-.8v6c0 1.700-1.900 2.100-2.500.5l-1.100-2.900c-.4-1-1.400-1.100-1.900-.2l-1.200 2.300c-.8 1.500-2.600 1-2.600-.6v-3.300c0-1-.9-1.400-1.600-.8l-1.500 1.300c-1 .9-2.400.2-2.400-1.100v-2.400c0-1-.9-1.400-1.600-.8l-1.300 1.200c-1 .9-2.500.2-2.500-1.100v-.8c0-.9-.8-1.300-1.500-.8-.9.700-2.100.1-2.100-1Z" fill="${t[1]}"/><path d="M13 30.200l15-7.300 25 6.300-15 7.300Z" fill="${top}"/>` : `<path d="M13 31.500l15-7.300 25 6.300-15 7.300Z" fill="${top}" stroke="${top}" stroke-width="1" stroke-linejoin="round"/>`;
  return `${plate(46.5 + dy*.5, 27)}<path d="M13 31.500l25 6.300v${h}l-25-6.300Z" fill="${k.s}"/><path d="M38 37.800l15-7.300v${h}L38 ${37.8+h}Z" fill="${k.s2}"/>${inc}${glaze}${topX}${k.badge || ''}`;
};
if(typeof ILL!=='undefined'){
  ILL.cakeIcon = cakeV2;
  ILL.GENERIC = c => `${plate()}${mound(32,46,34,18,c,c,'#FFFFFF')}<path d="M40 31.500c5.500 2.500 9 7 9 12.500 0 1.500-1 2.800-2.800 3.800 1.200-5.500-.8-11.500-6.200-16.300Z" fill="#000000" opacity=".12"/>`;
}

})();
function tint(hex, a=.24){
  const n = parseInt(hex.slice(1),16), r = n>>16, g = n>>8&255, b = n&255;
  const m = v => Math.round(v*a + 255*(1-a));
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}
function illus(c, topId){
  let inner;
  if(!c.custom && c.scale==='forma') inner = ILL.cakeIcon(c.id, topId);
  else if(!c.custom && ILL.I[c.id]) inner = ILL.I[c.id];
  else if(c.custom && c.from){ const src = REC(c.from); inner = src && !src.custom ? (src.scale==='forma' ? ILL.cakeIcon(src.id, topId) : ILL.I[src.id]) : null }
  if(!inner) inner = c.scale==='forma' ? ILL.cakeIcon('_', topId) : ILL.GENERIC(c.tone);
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
}

