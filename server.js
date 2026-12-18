const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = process.env.PORT || 3000;
const rooms = new Map();
const publicDir = path.join(__dirname, 'public');
const ranks = ['2','3','4','5','6','7','8','9','10','Валет','Дама','Король','Туз'];
const suits = ['♠','♥','♦','♣'];
const uid = () => crypto.randomBytes(12).toString('hex');
const code = () => crypto.randomBytes(3).toString('hex').toUpperCase();
const json = (res, status, value) => { res.writeHead(status, {'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*'}); res.end(JSON.stringify(value)); };
function readBody(req) { return new Promise((resolve,reject)=>{let b='';req.on('data',x=>b+=x);req.on('end',()=>{try{resolve(JSON.parse(b||'{}'))}catch(e){reject(e)}});}); }
function view(room, playerId) {
  const me=room.players.find(p=>p.id===playerId);
  if (!me) return null;
  return {code:room.code, players:room.players.map((p,i)=>({id:p.id,name:p.name,count:p.hand.length,online:Date.now()-p.seen<45000,index:i})), started:room.started, turn:room.turn, pile:room.pile.length, claim:room.claim, last:room.last&&{playerId:room.last.playerId,playerName:room.last.playerName,claim:room.last.claim,count:room.last.cards.length}, hand:me.hand, me:me.id, winner:room.winner, notice:room.notice, version:room.version};
}
function makeDeck(){const d=[];for(const rank of ranks)for(const suit of suits)d.push({id:uid(),rank,suit,label:`${rank}${suit}`});for(let i=0;i<3;i++)d.push({id:uid(),rank:'Джокер',suit:'',label:'Джокер'});return d.sort(()=>Math.random()-.5);}
function next(room,i){return (i+1)%room.players.length;}
function fail(res,msg,status=400){json(res,status,{error:msg});}
const server=http.createServer(async(req,res)=>{
  if(req.method==='OPTIONS'){res.writeHead(204,{'access-control-allow-origin':'*','access-control-allow-headers':'content-type','access-control-allow-methods':'GET,POST,OPTIONS'});return res.end();}
  const u=new URL(req.url,'http://localhost');
  if(req.method==='GET' && u.pathname==='/api/state'){
    const r=rooms.get((u.searchParams.get('room')||'').toUpperCase());const p=r&&r.players.find(x=>x.id===u.searchParams.get('player'));
    if(!p)return fail(res,'Комната или игрок не найдены',404);p.seen=Date.now();return json(res,200,view(r,p.id));
  }
  if(req.method==='POST' && u.pathname.startsWith('/api/')){
    let b;try{b=await readBody(req)}catch{return fail(res,'Некорректный запрос');}
    if(u.pathname==='/api/create'){
      const name=String(b.name||'').trim().slice(0,20);if(!name)return fail(res,'Введите имя');
      const c=code(),id=uid();const room={code:c,players:[{id,name,hand:[],seen:Date.now()}],started:false,turn:0,pile:[],claim:null,last:null,winner:null,notice:'Комната создана. Поделитесь кодом с друзьями.',version:1};rooms.set(c,room);return json(res,200,{code:c,player:id,state:view(room,id)});
    }
    if(u.pathname==='/api/join'){
      const r=rooms.get(String(b.code||'').toUpperCase()),name=String(b.name||'').trim().slice(0,20);if(!r)return fail(res,'Комната не найдена');if(r.started)return fail(res,'Игра уже началась');if(!name)return fail(res,'Введите имя');if(r.players.length>=6)return fail(res,'В комнате максимум 6 игроков');
      const id=uid();r.players.push({id,name,hand:[],seen:Date.now()});r.version++;r.notice=`${name} присоединился к комнате.`;return json(res,200,{code:r.code,player:id,state:view(r,id)});
    }
    const r=rooms.get(String(b.code||'').toUpperCase()),p=r&&r.players.find(x=>x.id===b.player);if(!p)return fail(res,'Комната или игрок не найдены',404);p.seen=Date.now();
    if(u.pathname==='/api/start'){
      if(r.started)return fail(res,'Игра уже началась');if(r.players.length<2)return fail(res,'Нужно хотя бы 2 игрока');const d=makeDeck();r.players.forEach(x=>x.hand=[]);for(let n=0;n<6;n++)for(const x of r.players)x.hand.push(d.pop());r.started=true;r.turn=0;r.notice='Игра началась. Первый ход у '+r.players[0].name+'.';r.version++;return json(res,200,view(r,p.id));
    }
    if(!r.started||r.winner)return fail(res,'Сейчас нельзя выполнить ход');
    const idx=r.players.indexOf(p);if(idx!==r.turn)return fail(res,'Сейчас ход другого игрока');
    if(u.pathname==='/api/play'){
      const ids=Array.isArray(b.cards)?b.cards:[];if(!ids.length||ids.some(id=>!p.hand.some(c=>c.id===id)))return fail(res,'Выберите карты из своей руки');if(!r.claim)return fail(res,'Сначала должна быть задана карта');if(r.last&&!r.players.find(x=>x.id===r.last.playerId).hand.length)return fail(res,'Сначала нужно решить, верить или проверить последнюю партию');
      const cards=ids.map(id=>p.hand.find(c=>c.id===id));p.hand=p.hand.filter(c=>!ids.includes(c.id));r.pile.push(...cards);r.last={playerId:p.id,playerName:p.name,claim:r.claim,cards,lie:cards.some(c=>c.rank!=='Джокер'&&c.rank!==r.claim)};r.notice=`${p.name} поддержал: ${cards.length} карт(ы), заявлено «${r.claim}».`;r.turn=next(r,idx);if(!p.hand.length)r.notice+=` ${p.name} избавился от карт — можно проверить его партию.`;r.version++;return json(res,200,view(r,p.id));
    }
    if(u.pathname==='/api/lead'){
      if(r.claim)return fail(res,'Сейчас нужно поверить, проверить или поддержать');const ids=Array.isArray(b.cards)?b.cards:[],claim=String(b.claim||'');if(!ids.length||ids.some(id=>!p.hand.some(c=>c.id===id)))return fail(res,'Выберите карты из своей руки');if(!ranks.includes(claim))return fail(res,'Выберите значение карты');const cards=ids.map(id=>p.hand.find(c=>c.id===id));p.hand=p.hand.filter(c=>!ids.includes(c.id));r.claim=claim;r.pile.push(...cards);r.last={playerId:p.id,playerName:p.name,claim,cards,lie:cards.some(c=>c.rank!=='Джокер'&&c.rank!==claim)};r.turn=next(r,idx);r.notice=`${p.name} выложил ${cards.length} карт(ы) и заявил «${claim}».`;if(!p.hand.length)r.notice+=` ${p.name} избавился от карт — можно проверить его партию.`;r.version++;return json(res,200,view(r,p.id));
    }
    if(u.pathname==='/api/believe'){
      if(!r.claim||!r.last)return fail(res,'Нечего проверять или поддерживать');const last=r.last;const taker=last.lie?p:r.players.find(x=>x.id===last.playerId);taker.hand.push(...r.pile);r.notice=last.lie?`${p.name} поверил. ${p.name} забирает стопку (${r.pile.length} карт) и пропускает ход.`:`${p.name} поверил. ${last.playerName} забирает стопку (${r.pile.length} карт) и пропускает ход.`;r.pile=[];r.claim=null;r.last=null;r.turn=next(r,r.players.indexOf(taker));if(last.lie&& !r.players.find(x=>x.id===last.playerId).hand.length){r.winner=last.playerId;r.notice+=` ${last.playerName} избавился от всех карт и победил!`;}r.version++;return json(res,200,view(r,p.id));
    }
    if(u.pathname==='/api/challenge'){
      if(!r.last)return fail(res,'Нет партии для проверки');const last=r.last;const taker=last.lie?r.players.find(x=>x.id===last.playerId):p;taker.hand.push(...r.pile);const revealed=last.cards.map(c=>c.label).join(', ');r.notice=last.lie?`${p.name} поймал ${last.playerName} на блефе: открыто ${revealed}. ${last.playerName} забирает стопку (${r.pile.length} карт) и пропускает ход.`:`${p.name} ошибся: партия ${last.playerName} была правдивой (${revealed}). ${p.name} забирает стопку (${r.pile.length} карт) и пропускает ход.`;
      r.pile=[];r.claim=null;r.last=null;r.turn=next(r,r.players.indexOf(taker));if(!last.lie&&last.playerId!==taker.id&&!r.players.find(x=>x.id===last.playerId).hand.length)r.winner=last.playerId;if(r.winner)r.notice+=` Победил ${r.players.find(x=>x.id===r.winner).name}!`;r.version++;return json(res,200,view(r,p.id));
    }
    if(u.pathname==='/api/leave') { r.players=r.players.filter(x=>x.id!==p.id);if(!r.players.length)rooms.delete(r.code);else{r.turn%=r.players.length;r.version++;}return json(res,200,{ok:true}); }
    return fail(res,'Неизвестное действие',404);
  }
  const file=u.pathname==='/'?'index.html':u.pathname.slice(1);const full=path.resolve(publicDir,file);if(!full.startsWith(publicDir)){res.writeHead(403);return res.end();}fs.readFile(full,(e,data)=>{if(e){res.writeHead(404);res.end('Not found');return;}res.writeHead(200,{'content-type':full.endsWith('.css')?'text/css; charset=utf-8':full.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8'});res.end(data);});
});
server.listen(PORT,'0.0.0.0',()=>console.log(`Server listening on ${PORT}`));
