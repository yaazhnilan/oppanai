// The face chart: a line drawing on paper that artists fill in. All lesson diagrams are built from it.
const FC={
 face:'M200 60C262 60 312 106 318 188C322 236 316 284 303 324C290 364 262 404 233 427C221 436 210 440 200 440C190 440 179 436 167 427C138 404 110 364 97 324C84 284 78 236 82 188C88 106 138 60 200 60Z',
 lidR:'M233 236C243 212 277 203 301 223C303 215 300 208 294 203C272 189 242 201 233 236Z',
 outR:'M262 209C280 208 294 215 301 223C309 217 313 209 312 203C303 194 282 190 260 197Z',
 lashR:'M233 236C243 213 277 205 301 223',
 lowR:'M301 223C288 243 252 248 233 236',
 browR:'M226 197C243 181 274 173 310 190C279 182 251 188 229 206C225 204 224 200 226 197Z',
 lipU:'M154 362C170 351 186 343 193 343C196 343 198 346 200 347C202 346 204 343 207 343C214 343 230 351 246 362C230 361 214 360 200 363C186 360 170 361 154 362Z',
 lipL:'M154 362C170 361 186 361 200 363C214 361 230 361 246 362C233 382 217 391 200 391C183 391 167 382 154 362Z'
};
const both=s=>s+`<g transform="matrix(-1 0 0 1 400 0)">${s}</g>`;
// c: {base, blush, lid, outer, liner(bool), lash(bool), lip, brow, pottu}. Missing parts stay paper white.
function chart(c={}){
 const ln='fill="none" stroke="#2b2b2b" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"';
 const lashes=[[243,218,235,207],[252,212,246,199],[262,208,259,194],[272,207,272,193],[282,209,286,196],[290,213,298,202],[297,219,308,210]].map(([a,b,x,y])=>`M${a} ${b}Q${(a+x)/2-1} ${(b+y)/2+2} ${x} ${y}`).join('');
 const id='g'+(chart.n=(chart.n||0)+1);
 return `<defs><clipPath id="${id}e"><path d="M233 236C243 213 277 205 301 223C288 243 252 248 233 236Z"/></clipPath><radialGradient id="${id}b"><stop offset="0" stop-color="${c.blush||'#fff'}" stop-opacity=".62"/><stop offset="1" stop-color="${c.blush||'#fff'}" stop-opacity="0"/></radialGradient>
 <linearGradient id="${id}l" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c.lid||'#fff'}" stop-opacity=".45"/><stop offset="1" stop-color="${c.lid||'#fff'}"/></linearGradient>
 <linearGradient id="${id}o" x1="0" x2="1"><stop offset="0" stop-color="${c.outer||'#fff'}" stop-opacity="0"/><stop offset=".55" stop-color="${c.outer||'#fff'}"/></linearGradient>
 <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#5a2a18" stop-opacity=".2"/><stop offset=".16" stop-color="#5a2a18" stop-opacity="0"/><stop offset=".84" stop-color="#5a2a18" stop-opacity="0"/><stop offset="1" stop-color="#5a2a18" stop-opacity=".2"/></linearGradient></defs>
 ${both(`<path d="M258 408C257 440 258 462 270 478C288 494 330 502 380 512L400 560H200V430Z" fill="${c.base||'none'}"/>`)}
 ${both(`<path d="M318 216C334 204 344 222 340 248C337 272 326 294 311 290Z" fill="${c.base||'none'}"/>`)}
 <path d="${FC.face}" fill="${c.base||'none'}"/>${c.base?`<path d="${FC.face}" fill="url(#${id}s)"/><path d="M142 409C162 440 238 440 258 409C258 430 259 446 262 460C230 470 170 470 138 460C141 446 142 430 142 409Z" fill="#5a2a18" opacity=".16"/>`:''}
 ${both(`${c.blush?`<ellipse cx="282" cy="292" rx="46" ry="23" fill="url(#${id}b)" transform="rotate(-28 282 292)"/>`:''}
  <path d="${FC.lowR}C243 213 277 205 301 223Z" fill="#fdfaf7"/>
  ${c.lid?`<path d="${FC.lidR}" fill="url(#${id}l)"/>`:''}${c.outer?`<path d="${FC.outR}" fill="url(#${id}o)" opacity=".85"/>`:''}
  <g ${ln} stroke-width="1"><path d="M258 408C257 440 258 462 270 478C288 494 330 502 380 512M212 500C232 494 262 498 292 512" opacity=".7"/>
  <path d="M318 216C334 204 344 222 340 248C337 272 326 294 311 290M323 226C331 222 334 234 331 248C329 260 325 268 320 270" opacity=".8"/>
  <path d="M235 222C246 200 278 190 306 207" opacity=".65"/><path d="M240 246C254 254 278 253 293 243" opacity=".22"/></g>
  <g clip-path="url(#${id}e)"><circle cx="268" cy="224" r="14.4" fill="#4a2c1b"/><circle cx="268" cy="224" r="14.4" fill="none" stroke="#1a0f0a" stroke-width="2"/><circle cx="268" cy="224" r="6.2" fill="#0d0706"/><path d="M233 236C243 213 277 205 301 223L301 229C277 212 245 219 233 240Z" fill="#2a1712" opacity=".28"/></g><circle cx="273" cy="219" r="2.2" fill="#fff"/>
  <path d="M233 236C243 213 277 205 301 223L303 219C278 198 242 208 231 236Z" fill="${c.lid||c.base||'#fff'}"/>
  <path d="${FC.lashR}" ${ln} stroke-width="${c.liner?3.6:1.7}"/>${c.liner?'<path d="M294 217C300 221 306 219 315 211C309 222 303 226 298 226Z" fill="#1d1413"/>':''}
  <path d="${FC.lowR}" ${ln} stroke-width="${c.liner?1.5:.9}"/>
  <path d="${lashes}" ${ln} stroke-width="${c.lash?1.8:.8}" opacity="${c.lash?1:.7}"/>
  <path d="${FC.browR}" fill="${c.brow||'#6b6461'}" opacity="${c.brow?.88:.42}"/>
  <path d="M221 294C234 296 234 317 220 317M207 316C211 310 219 310 222 314" ${ln} stroke-width="1.1" opacity=".85"/><path d="M219 232C214 256 214 274 218 290" ${ln} stroke-width=".8" opacity=".28"/>
  <path d="M205 325L206 338" ${ln} stroke-width=".7" opacity=".3"/>`)}
 <path d="M191 319C196 323 204 323 209 319" fill="none" stroke="#2b2b2b" stroke-width="1" opacity=".7" vector-effect="non-scaling-stroke"/>
 <path d="${FC.lipU}" fill="${c.lip||'none'}"/><path d="${FC.lipL}" fill="${c.lip||'none'}"/>${c.lip?'<path d="M180 377C192 382 208 382 220 377C212 387 188 387 180 377Z" fill="#fff" opacity=".28"/>':''}
 <g ${ln} stroke-width="1.1"><path d="${FC.lipU}"/><path d="${FC.lipL}"/><path d="M154 362C170 361 186 361 200 363C214 361 230 361 246 362" stroke-width="1.7"/><path d="M186 402C195 405 205 405 214 402" opacity=".3"/><path d="${FC.face}" opacity=".85"/></g>
 <path d="M200 34C286 32 344 94 342 190C341 206 340 212 336 218C332 210 324 210 318 216C318 168 296 108 200 84C104 108 82 168 82 216C76 210 68 210 64 218C60 212 59 206 58 190C56 94 114 32 200 34Z" fill="#fff"/>
 ${both(`<g ${ln}><path d="M200 34C286 32 344 94 342 190C341 206 340 212 336 218M200 84C296 108 318 168 318 216" stroke-width="1.1"/><path d="M200 40C268 46 324 104 332 204M200 50C258 62 314 116 326 206M200 60C250 74 304 124 322 208M200 70C240 84 296 128 319 200M200 78C230 88 280 118 306 160" stroke-width=".8" opacity=".38"/></g>`)}
 <path d="M200 34V84" ${ln} stroke-width="1"/>${c.pottu?`<circle cx="200" cy="180" r="5.5" fill="${c.pottu}"/>`:''}`;
}

const mk=(n,x,y,r=11)=>`<g class="mk"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y+r*.38}" font-size="${r*1.15}">${n}</text></g>`;
const arw=(d,w=2.4)=>`<path d="${d}" class="arw" stroke-width="${w}" marker-end="url(#ah)"/>`;
const ah='<defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto-start-reverse"><path d="M1 1L8 5L1 9" fill="none" class="arw" stroke-width="2"/></marker></defs>';
const zone=(x,y,rx,ry,r=0)=>`<ellipse class="zn" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})"/>`;
const FULL='34 24 332 480';
// Lesson diagrams: v viewBox, c caption, g numbered legend, d drawing
const DIA={
 brushes:{v:'0 0 640 270',c:['கழுவிய brush-ஐக் காய வைக்கும் முறை','How to dry a washed brush'],g:[['சரி: படுக்க வைத்து, முனை மேசை விளிம்புக்கு வெளியே','Right: flat, with the head over the table edge'],['தவறு: நேராக நிற்க வைத்தால் நீர் கைப்பிடிக்குள் இறங்கும்','Wrong: upright, water runs down into the handle']],
  d:()=>{const br=`<path d="M0 -7L150 -5Q160 0 150 5L0 7Z" fill="#2b2b2b"/><path d="M-46 -10L0 -8V8L-46 10Z" fill="#b9b6b8" stroke="#2b2b2b"/><path d="M-30 -9V9M-24 -9V9" stroke="#2b2b2b" fill="none"/><path d="M-46 -10C-74 -24 -100 -22 -118 -6C-122 0 -120 6 -114 10C-94 22 -70 20 -46 10Z" fill="#6b4334" stroke="#2b2b2b"/><path d="M-50 -5C-74 -10 -96 -9 -112 -3M-50 0C-74 0 -96 1 -116 3M-50 5C-74 10 -92 11 -106 10" stroke="#2b2b2b" fill="none" opacity=".45"/>`;
   return ah+`<path d="M150 150H330V166H150ZM172 166V250M308 166V250" fill="#efedf0" stroke="#2b2b2b"/><g transform="translate(166 142)">${br}</g>${arw('M76 172V206')}
   <path d="M474 138L482 250H538L546 138Z" fill="#f3f6f7" stroke="#2b2b2b"/><g transform="translate(510 132) rotate(90) scale(.72)">${br}</g><g class="arw" stroke-width="2.4"><path d="M548 58C566 82 566 108 552 126" marker-end="url(#ah)"/></g>${mk(1,40,40,17)}${mk(2,428,40,17)}`}},
 consult:{v:FULL,c:['Tissue ஒற்றிப் பார்க்க வேண்டிய இடங்கள்','Where to press the tissue'],g:[['நெற்றி','Forehead'],['மூக்கு','Nose'],['கன்னங்கள்','Cheeks'],['தாடை','Chin']],
  d:()=>chart()+zone(200,140,72,26)+zone(200,270,15,48)+zone(284,296,24,34,12)+zone(116,296,24,34,-12)+zone(200,416,26,14)+mk(1,200,140)+mk(2,200,270)+mk(3,284,296)+mk(4,200,417)},
 prep:{v:FULL,c:['ஐந்து புள்ளிகளில் வைத்து, அம்புக்குறி திசையில் பரப்புங்கள்','Dot in five places and spread along the arrows'],g:[],
  d:()=>ah+chart({base:'#f1d9c3'})+[[200,150],[200,272],[132,296],[268,296],[200,416]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="#2b2b2b" stroke-width="1"/>`).join('')+both(arw('M282 288C294 278 302 264 306 250')+arw('M216 146C244 138 268 140 288 154')+arw('M216 416C240 410 262 390 278 366')+arw('M238 478C236 462 236 450 240 438'))},
 base:{v:FULL,c:['தாடையில் இருந்து கழுத்து வரை மூன்று shades','Three shades from the jaw to the neck'],g:[['மிக light: வெள்ளைக் கோடாகத் தெரியும்','Too light: shows as a pale stripe'],['சரியான shade: தோலில் மறைகிறது','Right shade: disappears into the skin'],['மிக deep: கருங்கோடாகத் தெரியும்','Too deep: shows as a dark stripe']],
  d:()=>chart({base:'#c68f63'})+[['#ecc7a2',212],['#c9925f',236],['#8a5434',260]].map(([f,x],i)=>`<path d="M${x-8} ${404-i*9}Q${x} ${400-i*9} ${x+8} ${403-i*9}L${x+6} 458Q${x} 461 ${x-7} 458Z" fill="${f}" ${i==1?'stroke="#2b2b2b" stroke-width=".8" stroke-dasharray="3 3"':''}/>`).join('')+mk(1,212,478)+mk(2,236,478)+mk(3,260,478)},
 eyes:{v:'214 176 104 78',c:['நிறங்களை வைக்கும் இடங்கள்','Where each shade goes'],g:[['Transition: matte brown','Transition: matte brown'],['வெளி மூலை: dark shade','Outer corner: dark shade'],['நடு இமை: gold அல்லது shimmer','Centre lid: gold or shimmer'],['உள் மூலை: light shade','Inner corner: light shade']],
  d:()=>chart({base:'#d2a077',lid:'#c9962f',outer:'#4a2118',liner:1,lash:0,brow:'#2a1a14'})+'<circle cx="236" cy="234" r="5" fill="#fbe9c6" opacity=".8"/>'+mk(1,250,201,4)+mk(2,304,212,4)+mk(3,268,206.5,4)+mk(4,229,239,4)},
 lips:{v:'138 326 124 84',c:['குறிக்க வேண்டிய புள்ளிகள், வரையும் திசை','Points to mark and the direction to draw'],g:[['மேல் உதட்டின் நடு','Centre of the upper lip'],['கீழ் உதட்டின் நடு','Centre of the lower lip'],['இரு மூலைகள்','Both corners']],
  d:()=>ah+chart({base:'#d2a077',lip:'#a5303c'})+both(arw('M210 340C226 344 238 351 247 358',1.1)+arw('M210 395C228 392 240 380 248 368',1.1))+mk(1,200,341,4.6)+mk(2,200,396,4.6)+mk(3,151,363,4.6)+mk(3,249,363,4.6)},
 last:{v:FULL,c:['Powder அழுத்தும் வரிசை','Order for pressing powder'],g:[['நெற்றி','Forehead'],['மூக்கின் பக்கங்கள்','Sides of the nose'],['தாடை','Chin'],['கண்ணுக்குக் கீழ், மிக மெல்லியதாக','Under the eyes, very lightly']],
  d:()=>chart()+zone(200,140,74,28)+both(zone(222,284,13,28,-8)+zone(266,262,32,9,-4))+zone(200,416,28,14)+mk(1,200,140)+mk(2,224,286)+mk(3,200,417)+mk(4,270,263)},
 finish:{v:FULL,c:['விளிம்பு தெரியக்கூடாத நான்கு இடங்கள்','Four places where no edge should show'],g:[['தாடை விளிம்பு','Jawline'],['காது','Ears'],['முடி விளிம்பு','Hairline'],['மூக்கின் பக்கம்','Sides of the nose']],
  d:()=>chart({base:'#d2a077',blush:'#c9484f',brow:'#2a1a14',lip:'#a5303c',lid:'#c9962f',liner:1})+mk(1,272,384)+mk(2,331,256)+mk(3,262,116)+mk(4,226,284)},
 bridal:{v:FULL,c:['முகூர்த்த look, வேலை செய்யும் வரிசையில்','The muhurtham look, in working order'],g:[['Base: satin finish','Base: satin finish'],['Contour, blush','Contour and blush'],['புருவம்','Brows'],['Eye: gold இமை, brown crease','Eyes: gold lid, brown crease'],['உதடு: deep red','Lips: deep red'],['பொட்டு','Pottu']],
  d:()=>chart({base:'#c68f63',blush:'#b8434a',lid:'#c9962f',outer:'#4a2118',liner:1,lash:1,lip:'#8e1b2e',brow:'#1f1410',pottu:'#8e1b2e'})+mk(1,200,128)+mk(2,300,316)+mk(3,322,180)+mk(4,322,212)+mk(5,262,372)+mk(6,222,176)}
};
