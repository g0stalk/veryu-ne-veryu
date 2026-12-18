const $=s=>document.querySelector(s);
const ranks=['2','3','4','5','6','7','8','9','10','Валет','Дама','Король','Туз'];
const rankGlyph={'Валет':'В','Дама':'Д','Король':'К','Туз':'Т'};
const avatarNames={dealer:'Крупье',cowboy:'Ковбой',lady:'Леди',gentleman:'Мэтр',pro:'Профи',joker:'Джокер'};
const avatarArt={dealer:'<path d="M7 64Q9 48 23 46H41Q55 48 57 64Z" fill="#245346" stroke="#18372f" stroke-width="2"/><path d="M25 46 32 55 39 46 36 64H28Z" fill="#f2e6c8"/><path d="m27 54 5 3 5-3-1 6-4 3-4-3Z" fill="#a93b42"/><path d="M18 29Q15 17 25 13 36 8 47 17L46 28Q41 21 34 21 26 19 20 29Z" fill="#403029"/><circle cx="18" cy="31" r="3" fill="#d5a77c"/><circle cx="46" cy="31" r="3" fill="#d5a77c"/><ellipse cx="32" cy="31" rx="14" ry="17" fill="#d5a77c" stroke="#704c37" stroke-width="1.5"/><path d="M18 29Q17 15 28 13 40 10 47 19L45 25Q37 19 29 22L20 31Z" fill="#403029"/><circle cx="27" cy="32" r="1.7" fill="#302921"/><circle cx="37" cy="32" r="1.7" fill="#302921"/><path d="M28 40Q32 43 36 40" fill="none" stroke="#8d5144" stroke-width="1.5" stroke-linecap="round"/><path d="M9 55 17 49 22 63M55 55 47 49 42 63" fill="none" stroke="#d5b568" stroke-width="2"/>',cowboy:'<path d="M7 64Q10 48 22 47H42Q55 49 57 64Z" fill="#35604c" stroke="#18372f" stroke-width="2"/><path d="M22 48 32 55 42 48 39 64H25Z" fill="#d8c194"/><path d="M25 54Q32 60 39 54L37 62H27Z" fill="#a93b42"/><ellipse cx="32" cy="33" rx="14" ry="17" fill="#c98e65" stroke="#704c37" stroke-width="1.5"/><path d="M18 31Q19 17 32 17 45 18 46 32L42 27Q34 24 23 29L20 35Z" fill="#493329"/><circle cx="27" cy="34" r="1.7" fill="#302921"/><circle cx="37" cy="34" r="1.7" fill="#302921"/><path d="M29 42Q32 43 35 42" fill="none" stroke="#78483b" stroke-width="1.5"/><path d="M6 21Q32 12 58 21L55 26Q32 22 9 27Z" fill="#8e6038" stroke="#503823" stroke-width="2"/><path d="M19 21 22 8Q32 2 42 8L46 21Z" fill="#9d7042" stroke="#503823" stroke-width="2"/><path d="M20 20Q32 17 44 20" fill="none" stroke="#d5b568" stroke-width="2"/>',lady:'<path d="M8 64Q10 49 23 47H41Q54 49 56 64Z" fill="#893b42" stroke="#522b32" stroke-width="2"/><path d="M23 48 32 57 41 48" fill="#f1e4c5"/><path d="m28 53 4 3 4-3 3 8-7 3-7-3Z" fill="#d1ad58"/><path d="M17 32Q14 15 27 12 42 8 49 23L47 50Q42 57 38 57L42 35Q40 24 34 23 25 22 21 34L25 57Q15 53 14 43Z" fill="#4a3028"/><ellipse cx="32" cy="31" rx="13" ry="16" fill="#f0cba6" stroke="#704c37" stroke-width="1.5"/><path d="M19 29Q20 15 31 15 40 13 46 22L44 28Q36 21 29 23L20 33Z" fill="#4a3028"/><circle cx="27" cy="32" r="1.6" fill="#302921"/><circle cx="37" cy="32" r="1.6" fill="#302921"/><path d="M28 39Q32 42 36 39" fill="none" stroke="#a15e54" stroke-width="1.5" stroke-linecap="round"/><path d="m44 19 3-6 3 6-3 4Z" fill="#e2c36d"/>',gentleman:'<path d="M7 64Q10 48 22 47H42Q55 48 57 64Z" fill="#233c37" stroke="#172b28" stroke-width="2"/><path d="M24 48 32 57 40 48 37 64H27Z" fill="#f4ead1"/><path d="M26 53 32 56 38 53 36 60 32 62 28 60Z" fill="#c29b4d"/><ellipse cx="32" cy="33" rx="14" ry="16" fill="#e3b992" stroke="#704c37" stroke-width="1.5"/><path d="M18 30Q19 16 31 15 43 15 46 30L41 25Q31 20 21 29Z" fill="#332924"/><path d="M26 39Q32 34 38 39L36 42Q32 40 28 42Z" fill="#503329"/><circle cx="27" cy="32" r="1.5" fill="#302921"/><circle cx="37" cy="32" r="1.5" fill="#302921"/><circle cx="40" cy="32" r="6" fill="none" stroke="#d4b768" stroke-width="1.7"/><path d="M45 37 49 41" stroke="#d4b768" stroke-width="1.6"/><path d="M14 19Q18 7 32 7 46 7 50 19Z" fill="#302923" stroke="#191c19" stroke-width="2"/><path d="M16 17H48" stroke="#c29b4d" stroke-width="3"/><path d="M10 55 20 49 23 64M54 55 44 49 41 64" fill="none" stroke="#d4b768" stroke-width="1.6"/>',pro:'<path d="M7 64Q10 49 22 47H42Q55 49 57 64Z" fill="#315d50" stroke="#18372f" stroke-width="2"/><path d="M23 48 32 56 41 48" fill="#e8dcc0"/><path d="m28 53 4 3 4-3 2 8-6 3-6-3Z" fill="#a93b42"/><ellipse cx="32" cy="32" rx="14" ry="16" fill="#bd865f" stroke="#704c37" stroke-width="1.5"/><path d="M18 28Q20 15 32 15 44 15 46 28L41 24Q30 20 21 29Z" fill="#302923"/><circle cx="27" cy="33" r="1.7" fill="#292821"/><circle cx="37" cy="33" r="1.7" fill="#292821"/><path d="M28 40Q32 43 36 40" fill="none" stroke="#80493c" stroke-width="1.5"/><path d="M16 25Q32 17 48 25L46 30Q32 26 18 31Z" fill="#2b5b4b" stroke="#1c3931" stroke-width="1.5"/><path d="M19 24Q31 10 45 22" fill="none" stroke="#e1c66d" stroke-width="2"/><path d="M43 49 54 45 57 60 47 62Z" fill="#fff3d4" stroke="#d2b866" stroke-width="1.2"/><path d="M47 51 53 49M48 55 54 53" stroke="#a93b42" stroke-width="1.5"/>',joker:'<path d="M7 64Q10 49 22 47H42Q55 49 57 64Z" fill="#8b343d" stroke="#522b32" stroke-width="2"/><path d="m22 49 10 7 10-7-3 15H25Z" fill="#eee1bf"/><path d="M18 33Q17 18 32 17 47 18 46 34L42 44Q37 50 32 50 25 49 21 43Z" fill="#e1b68c" stroke="#704c37" stroke-width="1.5"/><path d="M18 32Q18 18 27 17 38 12 46 24L43 29Q36 21 28 23L20 34Z" fill="#362820"/><circle cx="27" cy="33" r="1.8" fill="#302921"/><circle cx="37" cy="33" r="1.8" fill="#302921"/><path d="M26 40Q32 46 38 40" fill="none" stroke="#873b3e" stroke-width="2" stroke-linecap="round"/><path d="M16 22Q14 11 22 8L31 16Q32 6 40 8L42 17Q51 11 54 20L47 27 17 27Z" fill="#a93b42" stroke="#5d2932" stroke-width="1.5"/><circle cx="19" cy="18" r="3" fill="#e2c36d"/><circle cx="32" cy="12" r="3" fill="#e2c36d"/><circle cx="50" cy="18" r="3" fill="#e2c36d"/><path d="M19 24Q32 29 48 24" fill="none" stroke="#f1d683" stroke-width="2"/>'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function cardCount(n){const value=Number(n)||0,mod100=value%100,mod10=value%10,noun=mod100>=11&&mod100<=14?'карт':mod10===1?'карту':mod10>=2&&mod10<=4?'карты':'карт';return `${value} ${noun}`}
const plurals=new Intl.PluralRules('ru')
function handCountLabel(n){
  const noun={one:'карта',few:'карты',many:'карт'}[plurals.select(n)]
  return n+' '+noun
}
function selectedLabel(n){
  const verb={one:'выбрана',few:'выбраны',many:'выбрано'}[plurals.select(n)]
  return handCountLabel(n)+' '+verb
}
function avatarIcon(id){return `<svg class="avatar-art" viewBox="0 0 64 64" aria-hidden="true">${avatarArt[id]||avatarArt.dealer}</svg>`}
function jokerIcon(){return '<svg class="joker-card-art" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#263a32" stroke="#c8a651" stroke-width="2"/><path d="M12 43Q19 37 18 24Q26 26 31 40Q30 25 32 12Q42 26 38 41Q47 34 48 22Q56 30 51 43Q32 52 12 43Z" fill="#a93b42" stroke="#f1d683" stroke-width="2" stroke-linejoin="round"/><path d="M17 43Q32 49 49 43L46 51Q32 57 20 51Z" fill="#e6c770" stroke="#6e4b31" stroke-width="1.5"/><path d="M22 44Q31 47 41 44" fill="none" stroke="#fff2cd" stroke-width="1.5"/><path d="m32 27 4 5-4 7-4-7Z" fill="#f3e7c7" stroke="#c8a651" stroke-width="1.3"/><path d="M19 26 17 20m15-5v-6m17 16 3-7" stroke="#f5e8bd" stroke-width="1.7" stroke-linecap="round"/><circle cx="17" cy="18" r="4" fill="#e4c87a" stroke="#6e4b31" stroke-width="1.2"/><circle cx="32" cy="7" r="4" fill="#e4c87a" stroke="#6e4b31" stroke-width="1.2"/><circle cx="53" cy="17" r="4" fill="#e4c87a" stroke="#6e4b31" stroke-width="1.2"/><path d="M22 55 18 59m24-4 4 4" stroke="#a93b42" stroke-width="2" stroke-linecap="round"/></svg>'}
function faceArt(rank,suit){if(!['Валет','Дама','Король','Туз'].includes(rank))return '';const red=suit==='♥'||suit==='♦',ink=red?'#ae303c':'#263d3b',gold='#c29b4d',pip={'♠':'♠','♥':'♥','♦':'♦','♣':'♣'}[suit]||'♠';if(rank==='Туз')return `<svg class="face-art ace-art" viewBox="0 0 70 70" aria-hidden="true"><path d="M35 3 42 21 62 13 54 33 68 39 52 47 59 65 39 57 32 69 28 51 9 59 17 41 2 32 20 26 12 8 31 16Z" fill="#f3e7c7" stroke="${gold}" stroke-width="2"/><text x="35" y="48" text-anchor="middle" font-size="38" font-family="Georgia" fill="${ink}">${pip}</text><circle cx="35" cy="35" r="29" fill="none" stroke="${gold}" stroke-width="1.5"/></svg>`;const crown=rank==='Дама'?`<path d="M18 22 21 9 31 17 36 6 42 17 52 9 55 23Z" fill="#e6c45f" stroke="#70552a" stroke-width="1.5"/><circle cx="21" cy="9" r="2" fill="#a93b44"/><circle cx="36" cy="6" r="2" fill="#a93b44"/><circle cx="52" cy="9" r="2" fill="#a93b44"/>`:rank==='Король'?`<path d="M17 22 20 8 31 16 36 5 43 16 54 8 56 23Z" fill="#e0bb51" stroke="#70552a" stroke-width="1.5"/><circle cx="20" cy="8" r="2" fill="#287a68"/><circle cx="36" cy="5" r="2" fill="#287a68"/><circle cx="54" cy="8" r="2" fill="#287a68"/><path d="M27 43 Q36 37 45 43 L42 47 Q36 44 30 47Z" fill="#4b3027"/>`:`<path d="M18 23 23 10 34 17 43 8 53 24 48 29 24 29Z" fill="#367564" stroke="#224b42" stroke-width="1.5"/><path d="M44 9 54 2 59 15 53 23Z" fill="#c79e4d"/>`;return `<svg class="face-art" viewBox="0 0 70 70" aria-hidden="true"><rect x="3" y="3" width="64" height="64" rx="8" fill="#efe4c8" stroke="${gold}" stroke-width="1.5"/><path d="M8 61 Q11 47 23 44 L47 44 Q59 48 62 61Z" fill="${ink}" stroke="#604b30" stroke-width="1.5"/><path d="M29 40 29 47 42 47 42 39" fill="#d5a77c"/><ellipse cx="35" cy="30" rx="15" ry="18" fill="#e7bd91" stroke="#704c37" stroke-width="1.4"/><path d="M20 30 Q18 18 27 16 Q37 11 49 19 L50 29 Q45 21 39 22 Q30 18 22 27Z" fill="${rank==='Дама'?'#57392b':'#453025'}"/>${crown}<circle cx="30" cy="31" r="1.4" fill="#322a24"/><circle cx="41" cy="31" r="1.4" fill="#322a24"/><path d="M31 38 Q35 40 40 37" fill="none" stroke="#8d5144" stroke-width="1.3"/><path d="M10 55 19 50 24 62 14 64Z" fill="${red?'#b84248':'#d0b562'}"/><text x="53" y="61" text-anchor="middle" font-size="13" font-family="Georgia" fill="${ink}">${pip}</text></svg>`;}

const icons={
  plus:'M12 7v10M7 12h10M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  settings:'M9 5l1-3h4l1 3 2 1 3-.5 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5L2 15l2-2v-2L2 9l2-3.5 3 .5zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  join:'M11 4h7a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-7M3 12h12m-5-5 5 5-5 5',
  leave:'M14 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8M9 12h12m-5-5 5 5-5 5',
  sound:'M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  muted:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
  bot:'M12 3v4M10 3h4M7 7h10q4 0 4 4v5q0 4-4 4H7q-4 0-4-4v-5q0-4 4-4ZM8 12v2m8-2v2m-6 3h4M1 12v3m22-3v3',
  book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
  left:'M20 12H4m7-7-7 7 7 7',
  history:'M3 5v5h5m-5 0a9 9 0 1 1 1 7m8-10v5l4 2',
  sort:'M6 3v18l-3-3m3 3 3-3M11 5h10M11 10h7m-7 5h4',
  copy:'M9 9h12v12H9zM15 5V3H3v12h2',
  link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  share:'M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2',
  close:'M5 5l14 14m0-14L5 19',
  shuffle:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3'
}
function icon(name){
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('vnv-'+key))??fallback}catch{return fallback}}
function write(key,value){
  try{if(value===null)localStorage.removeItem('vnv-'+key)
      else localStorage.setItem('vnv-'+key,JSON.stringify(value))}catch{}
}
const prefs={sounds:false,animations:true,animationIntensity:'standard',volume:65,quiet:false,sorted:false,...read('prefs',{})}
const canAnimate=()=>prefs.animations&&!matchMedia('(prefers-reduced-motion: reduce)').matches
const motionMultiplier=()=>({calm:.72,standard:1,vivid:1.28}[prefs.animationIntensity]||1)
const isFile=location.protocol==='file:'
let room='',player='',state=null,training=null,chosenIcon='dealer',selected=new Set(),claim='',pinned=false
let busy=false,mode='create',pollTimer,botTimer,toastTimer,connecting=false,sessionNumber=0
const sheet=$('#sheet')
function toast(message){
  const t=$('#toast')
  t.textContent=message
  t.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>t.classList.remove('show'),2800)
}
function show(id){
  const page=$('#'+id)
  const entering=page.classList.contains('hidden')
  document.querySelectorAll('.page').forEach(el=>el.classList.toggle('hidden',el!==page))
  document.body.classList.toggle('menu-open',id==='home')
  document.body.classList.toggle('at-table',id==='game')
  $('#brandName').textContent=id==='home'?'Карточный клуб':'Верю не верю'
  if(entering){
    window.scrollTo(0,0)
    if(canAnimate()){
      page.classList.add('screen-enter')
      setTimeout(()=>page.classList.remove('screen-enter'),850)
    }
  }
}
function openSheet(id,title){
  $('#sheetTitle').textContent=title
  sheet.setAttribute('aria-labelledby','sheetTitle')
  for(const name of ['rulesPage','settings','history','confirmExit'])$('#'+name).hidden=id!==name
  sheet.showModal()
  sheet.scrollTop=0
}
$('#closeBtn').onclick=$('#cancelExit').onclick=()=>sheet.close()
sheet.onclick=e=>{
  if(e.target!==sheet)return
  const b=sheet.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close()
}
$('#openRulesBtn').onclick=$('#helpBtn').onclick=()=>openSheet('rulesPage','Правила игры')
$('#logBtn').onclick=()=>openSheet('history','История ходов')
$('#settingsBtn').onclick=()=>openSheet('settings','Настройки')

// Place each item independently. A small distance check avoids hiding props directly behind one another.
function scatter(){
  const layer=$('#menuBackdrop'),w=innerWidth,h=innerHeight
  const items=[],nodes=document.createDocumentFragment(),random=(lo,hi)=>lo+Math.random()*(hi-lo)
  const suit=['♥','♣','♦','♠'],faces=['A','K','Q','J','10','9','8','7','6','5','4','3','2']
  const pips=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]]
  for(let n=0;n<66;n++){
    const card=n<26,chip=!card&&n%2===0
    const node=document.createElement('span')
    const unit=Math.min(1.3,Math.max(.5,Math.min(w/1040,h/740)))
    const size=unit*(card?random(72,151):chip?random(39,72):random(29,53))
    let point,score=-Infinity
    for(let i=0;i<15;i++){
      const x=random(0,w),y=random(0,h)
      const space=items.reduce((min,k)=>Math.min(min,Math.hypot(x-k.x,y-k.y)/(k.size+size)),1)
      const center=Math.hypot((x-w/2)/Math.min(w,700),(y-h*.47)/Math.min(h,740))
      const weight=space+random(0,.35)-(center<.34?.48:0)
      if(weight>score){point={x,y,size};score=weight}
      if(weight>1.12)break
    }
    items.push(point)
    const angle=random(-62,62)
    const alpha=card?random(.10,.22):random(.26,.48)
    node.style.cssText=`left:${100*point.x/w}%;top:${100*point.y/h}%;--angle:${angle}deg;--size:${size}px;--alpha:${alpha};--speed:${random(6,13)}s;--delay:-${random(0,12)}s;--blur:${unit*(card?random(1.1,2.4):random(.25,1.1))}px`
    if(card){
      const face=faces[n%13]
      node.className='prop menu-back-card'+(n%2?'':' red')
      node.dataset.suit=suit[n%4]
      node.innerHTML=`<b>${face}</b><i>${face}</i>`
    }else if(chip){
      node.className='prop back-chip'
      node.style.setProperty('--paint',['#c74844','#196451','#cb893c','#132b34'][(n/2)%4])
    }else{
      node.className='prop back-die'
      node.innerHTML=pips[Math.floor(random(0,6))].map(k=>`<i style="left:${17+k%3*26}%;top:${17+Math.floor(k/3)*26}%"></i>`).join('')
    }
    nodes.append(node)
  }
  layer.replaceChildren(nodes)
}
scatter()
let backdropWidth=innerWidth,resizeTimer
window.addEventListener('resize',()=>{
  clearTimeout(resizeTimer)
  if(Math.abs(innerWidth-backdropWidth)>100)resizeTimer=setTimeout(()=>{backdropWidth=innerWidth;scatter()},180)
})
$('#shuffleBtn').onclick=scatter
function syncSettings(){
  const {sounds,animations,animationIntensity,volume,quiet}=prefs
  document.body.classList.toggle('animations-disabled',!animations)
  document.body.classList.toggle('quiet',!!quiet)
  for(const name of ['calm','standard','vivid'])document.body.classList.toggle('motion-'+name,name===animationIntensity)
  const sound=$('#soundBtn')
  sound.innerHTML=icon(sounds&&volume?'sound':'muted')
  sound.setAttribute('aria-pressed',String(!!(sounds&&volume)))
  sound.title=sounds&&volume?'Выключить звуки':'Включить звуки'
  $('#soundsToggle').checked=sounds
  $('#animationsToggle').checked=animations
  $('#animationIntensity').value=animationIntensity
  $('#animationIntensity').disabled=!animations
  $('#volume').value=volume
  $('#quiet').checked=quiet
  $('#shuffleBtn').disabled=quiet
  if(master)master.gain.value=sounds?volume/65:0
  write('prefs',prefs)
}
function soundSwitch(enabled){
  prefs.sounds=enabled
  if(enabled&&!prefs.volume)prefs.volume=65
  syncSettings()
  if(enabled)playSound({type:'play'})
}
$('#soundBtn').onclick=()=>soundSwitch(!prefs.sounds||!prefs.volume)
$('#soundsToggle').onchange=e=>soundSwitch(e.target.checked)
$('#animationsToggle').onchange=e=>{prefs.animations=e.target.checked;syncSettings()}
$('#animationIntensity').onchange=e=>{prefs.animationIntensity=e.target.value;syncSettings()}
$('#quiet').onchange=e=>{prefs.quiet=e.target.checked;syncSettings()}
$('#volume').oninput=e=>{prefs.volume=Number(e.target.value);prefs.sounds=prefs.volume>0;syncSettings()}
$('#volume').onchange=()=>playSound({type:'play'})

let audioContext,master
function unlockSound(){
  if(!prefs.sounds)return false
  try{
    if(!audioContext){
      const Audio=window.AudioContext||window.webkitAudioContext
      if(!Audio)return false
      audioContext=new Audio()
      master=audioContext.createGain()
      master.gain.value=prefs.volume/65
      master.connect(audioContext.destination)
    }
    if(audioContext.state==='suspended')audioContext.resume().catch(()=>{})
    return true
  }catch{return false}
}
document.addEventListener('pointerdown',unlockSound,{passive:true})
document.addEventListener('keydown',unlockSound)
function playSound(event,winner){
  if(!unlockSound())return
  const ctx=audioContext
  const kind={start:'deal',restart:'deal',play:'place',resolution:'collect',check:'flip'}[event?.type]
  if(kind)playCardSound(kind,event?.cards?.length||event?.count||1)
  if(kind==='flip')playCardSound('collect',event.count,.22)
  const tones=winner?[523,659,784]:kind==='flip'?[440,330]:kind==='collect'?[392,494]:[]
  tones.forEach((freq,i)=>{
    const start=ctx.currentTime+.09+i*.11,tone=ctx.createOscillator(),gain=ctx.createGain()
    tone.type='triangle'
    tone.frequency.value=freq
    gain.gain.setValueAtTime(.0001,start)
    gain.gain.exponentialRampToValueAtTime(.042,start+.014)
    gain.gain.exponentialRampToValueAtTime(.0001,start+.18)
    tone.connect(gain).connect(master)
    tone.start(start)
    tone.stop(start+.2)
  })
}
function playCardSound(kind,count=1,delay=0){
  if(!unlockSound())return
  const ctx=audioContext
  const [length,volume,lo,hi]={
    select:[.064,.05,1100,4100],place:[.115,.115,3300,650],flip:[.11,.095,950,4800],
    collect:[.145,.078,2400,670],deal:[.09,.075,4100,1400]
  }[kind]
  const n=kind==='deal'?6:Math.min(count,4)
  for(let i=0;i<n;i++){
    const when=ctx.currentTime+delay+i*(kind==='deal'?.096:.062)
    const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*length),ctx.sampleRate)
    const samples=buffer.getChannelData(0)
    for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    source.buffer=buffer
    filter.type='bandpass'
    filter.frequency.setValueAtTime(lo*(.93+.14*Math.random()),when)
    filter.frequency.exponentialRampToValueAtTime(hi,when+length)
    filter.Q.value=.7
    gain.gain.setValueAtTime(.0001,when)
    gain.gain.linearRampToValueAtTime(volume,when+length*.18)
    gain.gain.exponentialRampToValueAtTime(.0001,when+length)
    source.connect(filter).connect(gain).connect(master)
    source.start(when)
  }
}
syncSettings()

// The room URL contains only the invitation code. Keep the saved seat on this device.
const onlineLink='https://veryu-ne-veryu.onrender.com/'
const inviteLink=()=>location.origin+'/?room='+encodeURIComponent(room)
const roomCodeFrom=value=>{
  const raw=value.trim()
  const code=raw.match(/[?&]room=([a-z0-9]{6})(?:[&#]|$)/i)?.[1]||raw.replace(/\s+/g,'')
  return /^[a-z0-9]{6}$/i.test(code)?code.toUpperCase():''
}
function connection(ok=navigator.onLine){
  $('#connection').textContent=training||isFile?'Локально':ok?'Онлайн':'Нет связи'
  $('#connection').classList.toggle('lost',!ok&&!training&&!isFile)
}
window.addEventListener('online',()=>{connection();refresh()})
window.addEventListener('offline',()=>connection(false))
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
function renderAvatars(){
  $('#avatarPicker').innerHTML=Object.entries(avatarNames).map(([id,name])=>
    `<button type="button" class="avatar-option ${id===chosenIcon?'selected':''}" data-id="${id}" aria-pressed="${id===chosenIcon}">${avatarIcon(id)}<span>${name}</span></button>`).join('')
}
$('#avatarPicker').onclick=e=>{
  const choice=e.target.closest('button')
  if(!choice)return
  chosenIcon=choice.dataset.id
  for(const btn of $('#avatarPicker').children){
    btn.setAttribute('aria-pressed',String(btn===choice))
    btn.classList.toggle('selected',btn===choice)
  }
  try{localStorage.setItem('vnv-avatar',chosenIcon)}catch{}
}
function openSetup(next,code=''){
  if(isFile){location.assign(onlineLink+(code?'?room='+code:''));return}
  mode=next
  const join=next==='join'
  $('#joinCodeRow').hidden=!join
  $('#setupTitle').textContent=join?'Войти за стол':'Создать стол'
  $('#codeInput').value=code
  $('#codeInput').required=join
  $('#nameInput').value=read('name','')
  $('#enterBtn').textContent=join?'Присоединиться':'Создать стол'
  $('#homeError').textContent=''
  renderAvatars()
  show('setup')
  if(join&&!code)$('#codeInput').focus()
  else if(!$('#nameInput').value)$('#nameInput').focus()
}
$('#codeInput').oninput=e=>{
  const input=e.target,parsed=roomCodeFrom(input.value)
  if(parsed)input.value=parsed
  else if(/^[a-z0-9]+$/i.test(input.value))input.value=input.value.toUpperCase()
}
$('#createFlowBtn').onclick=()=>openSetup('create')
$('#joinFlowBtn').onclick=()=>openSetup('join')
$('[data-back]').onclick=()=>{if(!busy){history.replaceState(null,'','/');show('home')}}
async function post(path,data={}){
  const res=await fetch('/api/'+path,{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({code:room,player,...data})}).catch(()=>{connection(false);throw Error('Нет связи со столом. Попробуйте ещё раз.')})
  const result=await res.json().catch(()=>{throw Error('Сервер запускается. Попробуйте ещё раз через минуту.')})
  connection(true)
  if(!res.ok)throw Error(result.error||'Не удалось выполнить действие')
  return result
}
function watch(code,id){
  sessionNumber++
  training=null
  room=code
  player=id
  clearInterval(pollTimer)
  pollTimer=setInterval(refresh,1100)
}
$('#setupForm').onsubmit=async e=>{
  e.preventDefault()
  const name=$('#nameInput').value.trim(),code=roomCodeFrom($('#codeInput').value),error=$('#homeError')
  if(busy)return
  if(!name){error.textContent='Укажите имя';return}
  if(mode==='join'&&!code){error.textContent='Вставьте ссылку или код из шести символов';return}
  error.textContent=''
  const btn=$('#enterBtn'),text=btn.textContent
  busy=btn.disabled=true
  btn.textContent=mode==='join'?'Подключаемся…':'Создаём стол…'
  try{
    const x=await post(mode,{name,icon:chosenIcon,code})
    watch(x.code,x.player)
    write('name',name)
    write('session',{room,player})
    history.replaceState(null,'','?room='+room)
    busy=false
    render(x.state)
  }catch(err){error.textContent=err.message}
  finally{busy=btn.disabled=false;btn.textContent=text}
}
async function copyInvite(value){
  try{await navigator.clipboard.writeText(value);toast(value===room?'Код скопирован':'Ссылка скопирована')}
  catch{
    const field=$('#inviteText')
    field.hidden=false
    field.value=value
    field.focus()
    field.select()
    toast('Скопируйте выделенный текст')
  }
}
$('#copyCode').onclick=()=>copyInvite(room)
$('#copyBtn').onclick=()=>copyInvite(inviteLink())
$('#shareBtn').hidden=!navigator.share
$('#shareBtn').onclick=async()=>{
  try{await navigator.share({title:'Верю не верю',text:'Код стола '+room,url:inviteLink()})}
  catch(error){if(error.name!=='AbortError')copyInvite(inviteLink())}
}

function renderLobby(s){
  $('#roomCode').textContent=s.code
  $('#lobbyCount').textContent=s.players.length+' / 6'
  $('#lobbyPlayers').innerHTML=s.players.map((p,i)=>
    `<div class="lobby-player"><div class="lobby-avatar">${avatarIcon(p.icon)}</div><div><strong>${esc(p.name)}${p.id===s.me?' · вы':''}</strong><small>${!p.online?'Нет связи':i===0?'Создатель':'За столом'}</small></div></div>`).join('')
  const ready=s.players.length>=2
  $('#startBtn').disabled=!ready||busy
  $('#startBtn').textContent=ready?'Начать раздачу':'Ждём ещё одного игрока'
}
$('#startBtn').onclick=async()=>{
  if(busy)return
  busy=true
  $('#startBtn').disabled=true
  $('#lobbyError').textContent=''
  try{
    const s=await post('start')
    busy=false
    render(s)
  }catch(e){$('#lobbyError').textContent=e.message}
  finally{busy=false;if(state&&!state.started)renderLobby(state)}
}
function cleanUp(){
  sessionNumber++
  clearInterval(pollTimer)
  clearTimeout(botTimer)
  if(room&&read('session',{})?.player===player)write('session',null)
  room=player=''
  training=state=null
  selected.clear()
  connecting=busy=false
  if(!isFile)history.replaceState(null,'','/')
  $('#fxLayer').replaceChildren()
  $('#inviteText').hidden=true
  $('#lobbyError').textContent=''
  sheet.close()
  connection()
  show('home')
}
async function leaveToMenu(){
  if(busy)return
  if(training){cleanUp();return}
  busy=true
  try{await post('leave');cleanUp()}
  catch(e){busy=false;toast(e.message);refresh()}
}
$('#lobbyLeave').onclick=leaveToMenu
async function refresh(){
  if(!room||busy||connecting||training)return
  const serial=sessionNumber
  connecting=true
  const abort=new AbortController()
  const timer=setTimeout(()=>abort.abort(),9000)
  try{
    const res=await fetch('/api/state?room='+encodeURIComponent(room)+'&player='+encodeURIComponent(player),
      {cache:'no-store',signal:abort.signal})
    if(serial!==sessionNumber||busy)return
    if(res.status===404){cleanUp();toast('Стол уже закрыт. Можно создать новый.');return}
    if(!res.ok)throw Error()
    const next=await res.json()
    if(serial!==sessionNumber||busy)return
    connection(true)
    if(!state||next.version>state.version)render(next)
    else if(next.version===state.version&&next.players.some((p,i)=>p.online!==state.players[i].online)){
      state=next
      if(next.started)drawSeats(next)
      else renderLobby(next)
    }
  }catch{if(serial===sessionNumber)connection(false)}
  finally{clearTimeout(timer);if(serial===sessionNumber)connecting=false}
}
function drawSeats(s){
  const multi=s.players.length>=3,ended=!!s.winner
  const queue=ended?[]:roundRules.queue(s.players,s.turn).filter(p=>p.count>0)
  const order=$('#turnOrder')
  order.hidden=!multi||ended||!queue.length
  if(!order.hidden){
    const labels=queue.map(p=>p.id===s.me?'Вы':p.name)
    order.innerHTML='<span class="order-heading">По кругу</span><ol aria-label="Очередь ходов">'+
      labels.map((name,i)=>`<li ${i?'':'aria-current="step"'}><span title="${esc(name)}">${esc(name)}</span></li>`).join('')+'</ol>'
  }else order.replaceChildren()
  $('#players').innerHTML=s.players.map((p,i)=>{
    const active=i===s.turn&&!ended&&roundRules.playing(p)
    const waiting=!ended&&s.last?.playerId===p.id&&!p.count&&roundRules.playing(p)
    const position=queue.indexOf(p)
    const loser=p.id===s.loser
    const victory=ended&&p.id===s.winner&&(!multi||s.endReason==='surrender')
    let label=p.id===s.me?'Это вы':'За столом'
    if(loser)label=s.endReason==='surrender'?'Сдался':'Проигрыш'
    else if(victory)label='Победа'
    else if(p.place)label=p.place+'-е место'
    else if(p.surrendered)label='Сдался'
    else if(p.left)label='Вышел'
    else if(!p.online)label='Нет связи'
    else if(waiting)label='Ждёт ответа'
    else if(active)label=s.last?'Отвечает':'Ходит'
    else if(multi&&position===1)label='Далее по кругу'
    else if(multi&&position>1)label=(position+1)+'-й по кругу'
    const bubble=active&&p.online?'<span class="thinking-bubble" aria-hidden="true"><i></i><i></i><i></i></span>':''
    const classes=['player seat',active&&'active',p.id===s.me&&'local',!p.online&&'offline',
      p.surrendered&&'surrendered',p.left&&'left',victory&&'winner',loser&&'loser',
      p.place&&'finished',multi&&position===1&&'up-next'].filter(Boolean).join(' ')
    const count=p.place?'✓':p.left||p.surrendered?'–':p.count
    return `<div class="${classes}" data-player-id="${esc(p.id)}">
      <div class="avatar">${avatarIcon(p.icon)}${bubble}</div><div class="seat-details"><strong title="${esc(p.name)}">${esc(p.name)}</strong><small>${label}</small></div>
      <span class="mini-hand" aria-label="Карт на руках ${p.count}">${count}</span></div>`
  }).join('')
}
function mySeat(){return state.players.find(p=>p.id===state.me)}
function isMyTurn(){return state&&!state.winner&&state.players[state.turn]?.id===state.me&&roundRules.playing(mySeat())}
function mustAnswer(){return !!state.last && state.players.some(p=>p.id===state.last.playerId&&!p.count)}
const claimText=event=>roundRules.phrase(event.claim,event.claimCount??event.cards?.length??(event.type==='play'?event.count:undefined))
function renderStatus(s){
  const event=s.lastAction||{},who=event.actorName
  const current=s.players[s.turn],nextName=current.id===s.me?'Вы':current.name
  let kicker='',title='',detail='',note=''
  if(event.takerId){
    const checked=event.type==='check',honest=event.result==='honest'
    kicker=(checked?'Проверка':'Верю')+' · '+(honest?'Правда':'Блеф')
    title=event.takerId===s.me?'Вы берёте стопку':event.takerName+' берёт стопку'
    detail='+'+handCountLabel(event.count)+' · пропуск хода'
    note=event.place?event.targetName+' · '+event.place+'-е место':event.targetName+' · '+claimText(event)
    if(s.players.length>=3&&!s.winner)note+=' · '+(isMyTurn()?'Ваш ход':'Ходит '+nextName)
  }else if(s.last){
    const author=s.players.find(p=>p.id===s.last.playerId)
    kicker=event.mode==='support'?'Поддержка':'Заявка'
    title=roundRules.phrase(s.last.claim,s.last.count)
    detail=author.id===s.me?'Вы выложили '+cardCount(s.last.count):author.name+' выкладывает '+cardCount(s.last.count)
    if(mustAnswer())note='Последние карты. Можно только поверить или проверить.'
    else if(s.players.length>=3)note=isMyTurn()?'Ваш ответ':'Отвечает '+nextName
  }else if(event.type==='surrender'){
    kicker='Сдача'
    title=who+' выходит из партии'
    detail=isMyTurn()?'Ваш ход':'Ходит '+nextName
  }else{
    kicker=training?'Тренировка':'Новая раздача'
    title=isMyTurn()?'Ваш первый ход':'Первый ход · '+current.name
    detail=isMyTurn()?'Выберите карты и объявите значение':'У каждого по 6 карт'
  }
  if(s.winner){
    const loser=s.players.find(p=>p.id===s.loser)
    kicker='Партия окончена'
    if(!loser){
      title=s.winner===s.me?'Вы победили!':'Победа · '+s.players.find(p=>p.id===s.winner)?.name
      note=''
    }else{
      title=loser.id===s.me?'Вы проиграли':s.players.length===2&&s.winner===s.me?'Вы победили!':'Проигравший — '+loser.name
      detail=s.endReason==='surrender'?loser.name+' сдаётся':loser.name+' · '+handCountLabel(loser.count)+' на руках'
      note=event.takerId?(event.type==='check'?'Проверка':'Верю')+' · '+claimText(event)+' · '+(event.result==='bluff'?'блеф':'правда'):''
    }
  }
  $('#status').innerHTML=`<span class="status-kicker ${event.result==='bluff'?'is-bluff':''}">${esc(kicker)}</span>
    <strong class="status-main">${esc(title)}</strong>
    ${detail?`<span class="status-detail">${esc(detail)}</span>`:''}
    ${note?`<span class="status-note">${esc(note)}</span>`:''}`
}
function renderHistory(items){
  $('#history').innerHTML='<ol>'+items.map(x=>{
    const time=new Date(x.at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})
    const opened=x.type==='check'&&x.cards?x.cards.map(c=>roundRules.phrase(c.rank)+c.suit).join(' · '):''
    let text=x.text
    if(x.type==='play')text=x.actorName+' · '+(x.mode==='support'?'Поддержка':'Заявка')+' · '+claimText(x)
    if(x.takerName)text=x.actorName+' · '+(x.type==='check'?'Проверить':'Верю')+' · '+claimText(x)+' · '+(x.result==='bluff'?'блеф':'правда')+' → '+x.takerName+' +'+handCountLabel(x.count)
    if(x.place)text+=' · '+x.targetName+' занимает '+x.place+'-е место'
    if(x.loserName)text+=' · Проигравший — '+x.loserName
    return `<li><time>${esc(time)}</time>${esc(text)}${opened?`<br><b>${esc(opened)}</b>`:''}</li>`
  }).join('')+'</ol>'
}
const handRow=$('.hand-row'), handStrip=$('#hand')
function syncHandScroll(){
  const prev=$('#prevCards'),next=$('#nextCards')
  // Compare to the full row so the arrows disappear when the hand fits again.
  const fits=handStrip.scrollWidth<=handRow.clientWidth+1
  prev.hidden=next.hidden=fits
  if(fits)return
  prev.disabled=handStrip.scrollLeft<=1
  next.disabled=handStrip.scrollLeft+handStrip.clientWidth>=handStrip.scrollWidth-1
}
function scrollHand(direction){
  const step=Math.max(1,handStrip.clientWidth-(handStrip.firstElementChild?.offsetWidth||0))
  handStrip.scrollBy({left:step*direction,behavior:canAnimate()?'smooth':'instant'})
}
$('#prevCards').onclick=()=>scrollHand(-1)
$('#nextCards').onclick=()=>scrollHand(1)
handStrip.addEventListener('scroll',syncHandScroll,{passive:true})
if('ResizeObserver' in window)new ResizeObserver(syncHandScroll).observe(handRow)
else window.addEventListener('resize',syncHandScroll)
function drawHand(){
  const cards=state.hand.slice()
  const order=[...ranks,'Джокер']
  if(prefs.sorted)cards.sort((a,b)=>order.indexOf(a.rank)-order.indexOf(b.rank))
  $('#handCount').textContent=cards.length
  $('#sortBtn').setAttribute('aria-pressed',String(prefs.sorted))
  $('#sortBtn').disabled=cards.length<2
  $('#hand').innerHTML=cards.map(c=>{
    const joker=c.rank==='Джокер',name=joker?'Джокер':c.rank+' '+c.suit
    const artwork=faceArt(c.rank,c.suit)||`<span class="pip">${c.suit}</span>`
    const content=joker?jokerIcon():`<span class="rank">${rankGlyph[c.rank]||c.rank}</span>${artwork}<span class="suit">${c.suit}</span>`
    return `<button type="button" class="card ${'♥♦'.includes(c.suit)&&!joker?'red':''}" data-id="${esc(c.id)}" aria-label="${esc(name)}">${content}</button>`
  }).join('')
  updateHand()
  syncHandScroll()
}
function updateHand(){
  const blocked=busy||!isMyTurn()||mustAnswer()
  for(const card of $('#hand').children){
    const checked=selected.has(card.dataset.id)
    card.classList.toggle('selected',checked)
    card.setAttribute('aria-pressed',String(checked))
    card.disabled=blocked
  }
  $('#clearSelection').disabled=busy||!selected.size
}
function updateSelection(){
  if(!state.claim&&!pinned){
    const natural=state.hand.find(c=>selected.has(c.id)&&c.rank!=='Джокер')
    claim=natural?.rank||(selected.size?ranks[0]:'')
  }
  playCardSound('select')
  updateHand()
  drawControls()
}
$('#hand').onclick=e=>{
  const card=e.target.closest('button')
  if(!card||card.disabled||busy||!isMyTurn()||mustAnswer())return
  const id=card.dataset.id
  if(selected.has(id))selected.delete(id)
  else selected.add(id)
  updateSelection()
}
$('#clearSelection').onclick=()=>{selected.clear();pinned=false;updateSelection()}
$('#sortBtn').onclick=()=>{
  prefs.sorted=!prefs.sorted
  write('prefs',prefs)
  drawHand()
  $('#hand').scrollLeft=0
}
function drawControls(){
  const box=$('#controls'),me=mySeat(),n=selected.size
  const spectating=!roundRules.playing(me)
  $('#exitBtn').hidden=!!state.winner||spectating
  $('#handHeader').hidden=spectating
  $('#exitBtn').innerHTML=icon('leave')+(training?'Выйти в меню':'Сдаться')
  if(state.winner||spectating){
    const restart=state.winner&&!me.surrendered&&!me.left&&state.players.filter(p=>!p.surrendered&&!p.left).length>=2
    const message=me.place?'У вас '+me.place+'-е место. Вы наблюдаете за игрой.':'Вы наблюдаете за игрой'
    box.innerHTML=`${!state.winner?`<p class="waiting-tools">${message}</p>`:''}<div class="choices">${restart?'<button class="primary" data-action="restart">Сыграть заново</button>':''}<button class="secondary" data-action="exit">В меню</button></div>`
  }else if(!isMyTurn()){
    box.innerHTML='<div class="waiting-tools">'+(training?'Бот обдумывает ход…':'Ходит '+esc(state.players[state.turn].name))+'</div>'
  }else{
    const reply=!!state.claim,rank=state.claim||claim
    const canGroup=rank&&state.hand.some(c=>c.rank===rank&&!selected.has(c.id))
    const selection=n?`<b>${selectedLabel(n)}</b>`+(reply?'':'<span class="rank-hint"> · Что объявить?</span>'):reply?'Выберите карты для поддержки':'Выберите карты в руке'
    const tools=`<div class="hand-tools"><span>${selection}</span>${canGroup?`<button data-action="group">Все · ${esc(roundRules.phrase(rank,state.hand.filter(c=>c.rank===rank).length))}</button>`:''}</div>`
    if(reply){
      const forced=mustAnswer()
      box.innerHTML=`${forced?'<p class="waiting-tools">Соперник выложил последние карты</p>':tools}
        <div class="choices">
          <button data-action="believe" class="believe">Верю</button>
          <button data-action="challenge" class="danger">Проверить</button>
          ${forced?'':`<button id="supportBtn" class="primary" data-action="play" ${n?'':'disabled'}>Поддержать${n?' · '+esc(roundRules.phrase(rank,n)):''}</button>`}
        </div>`
    }else{
      const options=ranks.map((r,i)=>`<button aria-label="${roundRules.phrase(r)}" title="${roundRules.phrase(r)}" aria-pressed="${r===claim}" data-rank="${i}">${rankGlyph[r]||r}</button>`).join('')
      box.innerHTML=`${tools}<div class="rank-list" role="group" aria-label="Объявить значение">${options}</div>
        <button data-action="lead" class="primary full" ${n&&claim?'':'disabled'}>${n?'Выложить · '+esc(roundRules.phrase(claim,n)):'Выберите карты'}</button>`
    }
  }
  if(busy)box.querySelectorAll('button').forEach(b=>b.disabled=true)
}
$('#controls').onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn||btn.disabled||busy)return
  const {action:path,rank}=btn.dataset
  if(rank!==undefined){
    pinned=true
    claim=ranks[Number(rank)]
    drawControls()
    if(e.detail===0)$('#controls [data-rank="'+rank+'"]').focus()
    return
  }
  if(path==='group'){
    for(const c of state.hand)if(c.rank===(state.claim||claim))selected.add(c.id)
    updateSelection()
    return
  }
  if(path==='exit')return leaveToMenu()
  action(path,path==='play'||path==='lead'?{cards:[...selected],claim}:undefined)
}

function render(next){
  const previous=state
  if(previous&&next.version<previous.version)return
  state=next
  if(!next.started){show('lobby');renderLobby(next);return}
  show('game')
  const event=next.lastAction
  const me=mySeat()
  if(sheet.open&&!$('#confirmExit').hidden&&next.winner)sheet.close()
  $('#gameCode').textContent=training?'С ботом':'Стол '+next.code
  $('#turnBadge').textContent=next.winner?'Игра окончена':me.place?me.place+'-е место':me.surrendered?'Зритель':isMyTurn()?(next.last?'Ваш ответ':'Ваш ход'):(next.last?'Отвечает ':'Ходит ')+next.players[next.turn].name
  $('#turnBadge').classList.toggle('waiting',!isMyTurn()&&!next.winner)
  $('#pileCount').textContent=next.pile
  drawSeats(next)
  renderStatus(next)
  renderHistory(next.history||[])
  renderReveal(event)
  selected.clear()
  pinned=false
  claim=''
  drawHand()
  drawControls()
  if(event?.type==='start'||event?.type==='restart'){
    if(previous||training)animateDeal(next)
  }else if(previous?.started&&previous.lastAction?.id!==event?.id)animateTransition(previous,next)
  clearTimeout(botTimer)
  if(training&&next.turn===1&&!next.winner){
    const table=training
    botTimer=setTimeout(()=>{
      if(training===table&&state===next)render(table.bot())
    },1550+Math.random()*800)
  }
}
async function action(path,data){
  if(busy||!state)return
  const serial=sessionNumber
  busy=true
  updateHand()
  drawControls()
  try{
    const next=training?training.human(path,data):await post(path,data)
    if(sessionNumber!==serial)return
    busy=false
    render(next)
  }catch(e){
    busy=false
    toast(e.message)
    if(state?.started){updateHand();drawControls()}
    refresh()
  }
}
$('#exitBtn').onclick=()=>{
  if(busy)return
  $('#exitMessage').textContent=training?'Текущая тренировка завершится.':'Карты выйдут из игры. Вы сможете наблюдать за партией или выйти в меню.'
  $('#confirmBtn').textContent=training?'Выйти':'Сдаться'
  openSheet('confirmExit',training?'Выйти в меню?':'Сдаться?')
}
$('#confirmBtn').onclick=()=>{
  sheet.close()
  if(training)cleanUp()
  else if(state&&!state.winner)action('surrender')
}
$('#practiceBtn').onclick=()=>{
  if(busy)return
  training=practiceTable(chosenIcon)
  connection()
  render(training.deal())
}
function pulsePickup(target,count,isLocal){target.classList.remove('receiving-cards');void target.offsetWidth;target.classList.add('receiving-cards');setTimeout(()=>target.classList.remove('receiving-cards'),1250);const note=document.createElement('span');note.className='pickup-note';note.textContent='+'+handCountLabel(count);target.append(note);setTimeout(()=>note.remove(),1450);if(isLocal){const hand=$('#hand');hand.classList.remove('hand-received');void hand.offsetWidth;hand.classList.add('hand-received');setTimeout(()=>hand.classList.remove('hand-received'),1100)}}
function flyCards(from,to,count,kind){const layer=$('#fxLayer');if(!layer||!to||!count)return;const fromRect=(from||$('#hand')).getBoundingClientRect(),toRect=to.getBoundingClientRect(),start={x:fromRect.left+fromRect.width/2,y:fromRect.top+fromRect.height/2},end={x:toRect.left+toRect.width/2,y:toRect.top+toRect.height/2},total=Math.min(8,Math.max(1,count)),arc=Math.min(75,Math.max(38,Math.abs(end.x-start.x)*.09));for(let i=0;i<total;i++){const card=document.createElement('i'),spread=(i-(total-1)/2)*8,rotation=(i-(total-1)/2)*8;card.className=`fx-card ${kind==='deal'?'fx-deal':kind==='play'?'fx-play':'fx-pickup'}`;card.style.left=`${start.x}px`;card.style.top=`${start.y}px`;layer.append(card);const midX=start.x+(end.x-start.x)*.55,midY=start.y+(end.y-start.y)*.55-arc;card.animate([{left:`${start.x+spread/4}px`,top:`${start.y+spread/5}px`,transform:`translate(-50%,-50%) rotate(${rotation}deg) scale(.78)`,opacity:.98,offset:0},{left:`${midX+spread}px`,top:`${midY+spread/3}px`,transform:`translate(-50%,-50%) rotate(${rotation+12}deg) scale(1.05)`,opacity:1,offset:.55},{left:`${end.x+spread}px`,top:`${end.y+spread/2}px`,transform:`translate(-50%,-50%) rotate(${rotation+20}deg) scale(.65)`,opacity:.15,offset:1}],{duration:(590+i*45)*motionMultiplier(),delay:i*70,easing:'cubic-bezier(.18,.72,.26,1)',fill:'both'}).onfinish=()=>card.remove()}}
function renderReveal(event){const box=$('#reveal');if(!event||event.type!=='check'||!event.cards?.length){box.classList.add('hidden');box.innerHTML='';return}const result=event.result==='bluff'?'Блеф раскрыт':'Карты были честными';const cards=event.cards.map((c,index)=>{const style='style="--reveal-delay:'+(Math.min(index*115,730))+'ms"';return c.rank==='Джокер'?'<div class="revealed-card revealed-joker reveal-card" '+style+'>'+jokerIcon()+'</div>':'<div class="revealed-card '+(c.suit==='♥'||c.suit==='♦'?'red':'')+' reveal-card" '+style+'><b>'+(rankGlyph[c.rank]||esc(c.rank))+'</b><span>'+esc(c.suit||'✦')+'</span></div>'}).join('');box.innerHTML='<div class="reveal-title">'+result+' · заявлено «'+esc(claimText(event))+'»</div><div class="reveal-cards">'+cards+'</div>';box.classList.remove('hidden')}
function animateTransition(previous,current){const event=current.lastAction;if(prefs.sounds)playSound(event,current.winner&&current.loser!==current.me);if(!canAnimate())return;const actorId=event?.actorId||previous.players[previous.turn]?.id,actor=document.querySelector('.seat[data-player-id="'+actorId+'"]');if(actor){actor.classList.remove('action-actor');void actor.offsetWidth;actor.classList.add('action-actor');if(event?.type==='surrender')actor.classList.add('surrendered-arrive');setTimeout(()=>actor.classList.remove('action-actor','surrendered-arrive'),850)}const status=$('#status');status.classList.remove('action-arrive');void status.offsetWidth;status.classList.add('action-arrive');setTimeout(()=>status.classList.remove('action-arrive'),850);if(!current.winner&&current.turn!==previous.turn)animateTurnPass(previous,current);if((event?.type==='check'||event?.type==='resolution')&&event.takerId){const taker=current.players.find(p=>p.id===event.takerId),seat=document.querySelector('.seat[data-player-id="'+event.takerId+'"]'),target=event.takerId===current.me?$('.handbox'):seat;if(taker&&target){flyCards($('.pile-area'),target,Math.min(7,Math.max(1,event.count||previous.pile)),'pickup');pulsePickup(target,event.count||previous.pile,event.takerId===current.me);$('.pile-area').classList.remove('pile-lift');void $('.pile-area').offsetWidth;$('.pile-area').classList.add('pile-lift');setTimeout(()=>$('.pile-area').classList.remove('pile-lift'),900)}}else if(event?.type==='play'&&current.pile>previous.pile){const from=event.actorId===current.me?$('#hand'):document.querySelector('.seat[data-player-id="'+event.actorId+'"]');flyCards(from||$('.handbox'),$('.pile-area'),Math.min(5,event.count||1),'play')}if(event?.type==='check'){$('#reveal').classList.remove('hidden');$('#reveal').classList.add('reveal-arrive');setTimeout(()=>$('#reveal').classList.remove('reveal-arrive'),1200)}if(current.winner&&current.winner!==previous.winner&&current.loser!==current.me)animateVictory(current)}
function animateDeal(current){if(prefs.sounds)playSound({type:'start'},false);if(!canAnimate())return;const pile=$('.pile-area'),spacing=Math.round(250*motionMultiplier());pile.classList.remove('deal-shuffle');void pile.offsetWidth;pile.classList.add('deal-shuffle');setTimeout(()=>pile.classList.remove('deal-shuffle'),1100);current.players.forEach((p,index)=>{const target=p.id===current.me?$('.handbox'):document.querySelector('.seat[data-player-id="'+p.id+'"]');if(!target)return;setTimeout(()=>{if(state!==current||!canAnimate())return;flyCards(pile,target,6,'deal');target.classList.remove('deal-arrive');void target.offsetWidth;target.classList.add('deal-arrive');setTimeout(()=>target.classList.remove('deal-arrive'),1000)},index*spacing)})}
function animateTurnPass(previous,current){const fromId=previous.players[previous.turn]?.id,toId=current.players[current.turn]?.id;if(!fromId||!toId||fromId===toId)return;const from=document.querySelector('.seat[data-player-id="'+fromId+'"]'),to=document.querySelector('.seat[data-player-id="'+toId+'"]'),layer=$('#fxLayer'),badge=$('#turnBadge');if(to){to.classList.remove('turn-arrive');void to.offsetWidth;to.classList.add('turn-arrive');setTimeout(()=>to.classList.remove('turn-arrive'),1000)}badge.classList.remove('turn-badge-arrive');void badge.offsetWidth;badge.classList.add('turn-badge-arrive');setTimeout(()=>badge.classList.remove('turn-badge-arrive'),850);if(!from||!to||!layer)return;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),token=document.createElement('span'),duration=Math.round(720*motionMultiplier());token.className='turn-token';token.textContent='✦';token.style.left=(a.left+a.width/2)+'px';token.style.top=(a.top+a.height/2)+'px';layer.append(token);token.animate([{left:(a.left+a.width/2)+'px',top:(a.top+a.height/2)+'px',transform:'translate(-50%,-50%) scale(.45)',opacity:0,offset:0},{left:((a.left+b.left+a.width+b.width)/4)+'px',top:(Math.min(a.top,b.top)-36)+'px',transform:'translate(-50%,-50%) scale(1.15)',opacity:1,offset:.5},{left:(b.left+b.width/2)+'px',top:(b.top+b.height/2)+'px',transform:'translate(-50%,-50%) scale(.75)',opacity:0,offset:1}],{duration:duration,easing:'cubic-bezier(.2,.8,.25,1)'}).onfinish=()=>token.remove()}
function animateVictory(current){const winner=current.players.length===2&&current.players.find(p=>p.id===current.winner),seat=winner&&document.querySelector('.seat[data-player-id="'+winner.id+'"]'),from=$('.pile-area'),layer=$('#fxLayer'),tableNode=$('.table');if(tableNode){tableNode.classList.remove('winner-flash');void tableNode.offsetWidth;tableNode.classList.add('winner-flash','winner-celebration');setTimeout(()=>tableNode.classList.remove('winner-flash','winner-celebration'),1600)}if(seat){const label=document.createElement('span');label.className='winner-label';label.textContent='ПОБЕДА';seat.append(label);setTimeout(()=>label.remove(),4200)}if(!from||!layer)return;const origin=from.getBoundingClientRect(),table=tableNode.getBoundingClientRect(),cx=table.left+table.width/2,cy=table.top+table.height/2,count=prefs.animationIntensity==='vivid'?19:prefs.animationIntensity==='calm'?9:14;for(let i=0;i<5;i++){const card=document.createElement('i'),spread=(i-2)*27;card.className='fx-card fx-win-card';card.style.left=(origin.left+origin.width/2)+'px';card.style.top=(origin.top+origin.height/2)+'px';layer.append(card);card.animate([{left:(origin.left+origin.width/2)+'px',top:(origin.top+origin.height/2)+'px',transform:'translate(-50%,-50%) scale(.35) rotate(0deg)',opacity:0},{left:(cx+spread*.55)+'px',top:(cy-40)+'px',transform:'translate(-50%,-50%) scale(1.05) rotate('+(spread*.4)+'deg)',opacity:1,offset:.58},{left:(cx+spread)+'px',top:(cy-34-Math.abs(i-2)*6)+'px',transform:'translate(-50%,-50%) scale(1) rotate('+(spread*.55)+'deg)',opacity:1}],{duration:Math.round(820*motionMultiplier()),delay:i*55,easing:'cubic-bezier(.18,.72,.26,1)',fill:'both'}).onfinish=()=>setTimeout(()=>card.remove(),800)}for(let i=0;i<count;i++){const spark=document.createElement('i'),rect=(seat||$('.center')).getBoundingClientRect(),angle=(Math.PI*2*i/count),distance=55+(i%4)*23;spark.className='winner-spark';spark.textContent=i%3===0?'✦':'•';spark.style.left=(rect.left+rect.width/2)+'px';spark.style.top=(rect.top+rect.height/2)+'px';layer.append(spark);spark.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:0},{left:(rect.left+rect.width/2+Math.cos(angle)*distance)+'px',top:(rect.top+rect.height/2+Math.sin(angle)*distance)+'px',transform:'translate(-50%,-50%) scale(1.2)',opacity:1,offset:.25},{left:(rect.left+rect.width/2+Math.cos(angle)*(distance+34))+'px',top:(rect.top+rect.height/2+Math.sin(angle)*(distance+34))+'px',transform:'translate(-50%,-50%) scale(.2)',opacity:0}],{duration:Math.round(1100*motionMultiplier()),delay:i*18,easing:'ease-out'}).onfinish=()=>spark.remove()}}

try{
  const savedAvatar=localStorage.getItem('vnv-avatar')
  if(Object.hasOwn(avatarNames,savedAvatar))chosenIcon=savedAvatar
}catch{}
function start(){
  const invite=roomCodeFrom(new URLSearchParams(location.search).get('room')||'')
  const saved=read('session',null)
  connection()
  if(isFile){
    $('#fileNotice').hidden=false
    show('home')
  }else if(invite&&invite!==saved?.room){
    openSetup('join',invite)
  }else if(saved?.room&&saved?.player){
    watch(saved.room,saved.player)
    history.replaceState(null,'','?room='+room)
    show('lobby')
    $('#roomCode').textContent=room
    $('#startBtn').disabled=true
    $('#startBtn').textContent='Возвращаемся за стол…'
    refresh()
  }else show('home')
}
start()
