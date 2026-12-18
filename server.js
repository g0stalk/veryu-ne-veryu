const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = process.env.PORT || 3000;
const rooms = new Map();
const ROOMS_FILE = process.env.ROOMS_FILE || path.join(__dirname, '.data', 'rooms.json');
const DATABASE_URL = process.env.DATABASE_URL;
let database = null;
if (DATABASE_URL) { const {Pool}=require('pg'); database=new Pool({connectionString:DATABASE_URL,ssl:process.env.DATABASE_SSL==='true'?{rejectUnauthorized:true}:undefined}); }
const publicDir = path.join(__dirname, 'public');
const ranks = ['2','3','4','5','6','7','8','9','10','Валет','Дама','Король','Туз'];
const suits = ['♠','♥','♦','♣'];
const avatarTypes = ['dealer','cowboy','lady','gentleman','pro','joker'];
const legacyAvatarIds = {fox:'dealer',owl:'cowboy',cat:'lady',bear:'gentleman',rabbit:'pro',dragon:'joker'};
function avatarId(icon){return avatarTypes.includes(icon)?icon:legacyAvatarIds[icon]||'dealer';}
const uid = () => crypto.randomBytes(12).toString('hex');
const code = () => crypto.randomBytes(3).toString('hex').toUpperCase();
const json = (res, status, value) => { res.writeHead(status, {'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*'}); res.end(JSON.stringify(value)); };
async function loadRooms(){if(database){await database.query('CREATE TABLE IF NOT EXISTS vnv_rooms (code text PRIMARY KEY, data jsonb NOT NULL)');const {rows}=await database.query('SELECT data FROM vnv_rooms');for(const row of rows)rooms.set(row.data.code,row.data);}else{try{for(const r of JSON.parse(fs.readFileSync(ROOMS_FILE,'utf8')))rooms.set(r.code,r);}catch(e){if(e.code!=='ENOENT')throw e;}}console.log(`Restored ${rooms.size} saved room(s)`);}
async function saveRooms(){try{if(database){const client=await database.connect();try{await client.query('BEGIN');for(const r of rooms.values())await client.query('INSERT INTO vnv_rooms(code,data) VALUES($1,$2::jsonb) ON CONFLICT(code) DO UPDATE SET data=EXCLUDED.data',[r.code,JSON.stringify(r)]);await client.query('DELETE FROM vnv_rooms WHERE NOT (code = ANY($1::text[]))',[...rooms.keys()]);await client.query('COMMIT');}catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}return;}fs.mkdirSync(path.dirname(ROOMS_FILE),{recursive:true});const temp=ROOMS_FILE+'.tmp';fs.writeFileSync(temp,JSON.stringify([...rooms.values()]));fs.renameSync(temp,ROOMS_FILE);}catch(e){console.error('Could not save rooms:',e.message);}}
function readBody(req) { return new Promise((resolve,reject)=>{let b='';req.on('data',x=>b+=x);req.on('end',()=>{try{resolve(JSON.parse(b||'{}'))}catch(e){reject(e)}});}); }
function view(room, playerId) {
  const me=room.players.find(p=>p.id===playerId);
  if (!me) return null;
  return {code:room.code, players:room.players.map((p,i)=>({id:p.id,name:p.name,icon:avatarId(p.icon),count:p.surrendered||p.left?0:p.hand.length,online:Date.now()-p.seen<45000,index:i,surrendered:!!p.surrendered,left:!!p.left})), started:room.started, turn:room.turn, pile:room.pile.length, claim:room.claim, last:room.last&&{playerId:room.last.playerId,playerName:room.last.playerName,claim:room.last.claim,count:room.last.cards.length}, hand:me.surrendered||me.left?[]:me.hand, me:me.id, winner:room.winner, notice:room.notice, history:room.history||[], lastAction:room.lastAction||null, version:room.version};
}
function makeDeck(){const d=[];for(const rank of ranks)for(const suit of suits)d.push({id:uid(),rank,suit,label:`${rank}${suit}`});for(let i=0;i<3;i++)d.push({id:uid(),rank:'Джокер',suit:'',label:'Джокер'});return d.sort(()=>Math.random()-.5);}
function activePlayers(room){return room.players.filter(p=>!p.surrendered&&!p.left);}
function next(room,i){for(let step=1;step<=room.players.length;step++){const index=(i+step)%room.players.length;if(!room.players[index].surrendered&&!room.players[index].left)return index;}return i;}
function record(room,event){room.history=room.history||[];const entry={id:room.version+1,at:Date.now(),...event};room.history.unshift(entry);room.history=room.history.slice(0,20);room.lastAction=entry;}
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
      const c=code(),id=uid(),icon=avatarId(b.icon);const room={code:c,players:[{id,name,icon,hand:[],seen:Date.now()}],started:false,round:0,turn:0,pile:[],claim:null,last:null,winner:null,notice:'Комната создана. Поделитесь кодом с друзьями.',history:[],lastAction:null,version:1};rooms.set(c,room);await saveRooms();return json(res,200,{code:c,player:id,state:view(room,id)});
    }
    if(u.pathname==='/api/join'){
      const r=rooms.get(String(b.code||'').toUpperCase()),name=String(b.name||'').trim().slice(0,20);if(!r)return fail(res,'Комната не найдена');if(r.started)return fail(res,'Игра уже началась');if(!name)return fail(res,'Введите имя');if(r.players.length>=6)return fail(res,'В комнате максимум 6 игроков');
      const id=uid(),icon=avatarId(b.icon);r.players.push({id,name,icon,hand:[],seen:Date.now()});r.version++;r.notice=`${name} присоединился к комнате.`;record(r,{type:'join',actorId:id,actorName:name,text:r.notice});await saveRooms();return json(res,200,{code:r.code,player:id,state:view(r,id)});
    }
    const r=rooms.get(String(b.code||'').toUpperCase()),p=r&&r.players.find(x=>x.id===b.player);if(!p)return fail(res,'Комната или игрок не найдены',404);p.seen=Date.now();
    if(u.pathname==='/api/start'){
      if(r.started)return fail(res,'Игра уже началась');if(r.players.length<2)return fail(res,'Нужно хотя бы 2 игрока');const d=makeDeck();r.players.forEach(x=>x.hand=[]);for(let n=0;n<6;n++)for(const x of r.players)x.hand.push(d.pop());r.started=true;r.round=1;r.turn=0;r.notice='Игра началась. Первый ход у '+r.players[0].name+'.';r.version++;record(r,{type:'start',actorId:p.id,actorName:p.name,round:r.round,text:r.notice});await saveRooms();return json(res,200,view(r,p.id));
    }
    if(u.pathname==='/api/restart'){
      if(p.surrendered||p.left)return fail(res,'Вы вышли из этой партии');if(!r.winner)return fail(res,'Новая партия доступна после окончания игры');const remaining=activePlayers(r);if(remaining.length<2)return fail(res,'Нужно хотя бы 2 игрока, чтобы начать новую партию');r.players=remaining;const d=makeDeck();r.players.forEach(x=>x.hand=[]);for(let n=0;n<6;n++)for(const x of r.players)x.hand.push(d.pop());r.round=(r.round||1)+1;r.turn=(r.round-1)%r.players.length;r.pile=[];r.claim=null;r.last=null;r.winner=null;r.started=true;r.notice=`Партия ${r.round} началась заново. Первый ход у ${r.players[r.turn].name}.`;r.version++;record(r,{type:'restart',actorId:p.id,actorName:p.name,round:r.round,text:r.notice});await saveRooms();return json(res,200,view(r,p.id));
    }
    if(u.pathname==='/api/surrender'){
      if(!r.started||r.winner)return fail(res,'Сейчас нельзя сдаться');if(p.surrendered||p.left)return fail(res,'Вы уже вышли из этой партии');const idx=r.players.indexOf(p),wasTurn=r.players[r.turn]?.id===p.id;p.surrendered=true;p.hand=[];if(wasTurn)r.turn=next(r,idx);const remaining=activePlayers(r);if(remaining.length===1){r.winner=remaining[0].id;r.turn=r.players.findIndex(x=>x.id===remaining[0].id);}const winner=remaining.length===1?remaining[0]:null;r.notice=winner?`${p.name} сдался. ${winner.name} победил!`:`${p.name} сдался и больше не участвует. Партия продолжается.`;r.version++;record(r,{type:'surrender',actorId:p.id,actorName:p.name,winnerId:winner?.id||null,winnerName:winner?.name||null,text:r.notice});await saveRooms();return json(res,200,view(r,p.id));
    }
    if(u.pathname==='/api/leave'){
      if(!r.started){const idx=r.players.indexOf(p),turnId=r.players[r.turn]?.id;r.players.splice(idx,1);if(!r.players.length)rooms.delete(r.code);else{if(turnId===p.id)r.turn=idx%r.players.length;else r.turn=Math.max(0,r.players.findIndex(x=>x.id===turnId));r.notice=`${p.name} покинул комнату.`;r.version++;record(r,{type:'leave',actorId:p.id,actorName:p.name,text:r.notice});}await saveRooms();return json(res,200,{ok:true});}
      if(r.winner||p.surrendered){p.left=true;r.version++;await saveRooms();return json(res,200,{ok:true});}return fail(res,'Чтобы выйти из начатой партии, сначала сдавайтесь');
    }
    if(p.surrendered||p.left)return fail(res,'Вы вышли из этой партии');
    if(!r.started||r.winner)return fail(res,'Сейчас нельзя выполнить ход');
    const idx=r.players.indexOf(p);if(idx!==r.turn)return fail(res,'Сейчас ход другого игрока');
    if(u.pathname==='/api/play'){
      const ids=Array.isArray(b.cards)?b.cards:[];if(!ids.length||ids.some(id=>!p.hand.some(c=>c.id===id)))return fail(res,'Выберите карты из своей руки');if(!r.claim)return fail(res,'Сначала должна быть задана карта');if(r.last&&!r.players.find(x=>x.id===r.last.playerId).hand.length)return fail(res,'Сначала нужно решить, верить или проверить последнюю партию');
      const cards=ids.map(id=>p.hand.find(c=>c.id===id));p.hand=p.hand.filter(c=>!ids.includes(c.id));r.pile.push(...cards);r.last={playerId:p.id,playerName:p.name,claim:r.claim,cards,lie:cards.some(c=>c.rank!=='Джокер'&&c.rank!==r.claim)};r.notice=`${p.name} поддержал: ${cards.length} карт(ы), заявлено «${r.claim}».`;r.turn=next(r,idx);if(!p.hand.length)r.notice+=` ${p.name} избавился от карт — можно проверить его партию.`;r.version++;record(r,{type:'play',mode:'support',actorId:p.id,actorName:p.name,claim:r.claim,count:cards.length,text:r.notice});await saveRooms();return json(res,200,view(r,p.id));
    }
    if(u.pathname==='/api/lead'){
      if(r.claim)return fail(res,'Сейчас нужно поверить, проверить или поддержать');const ids=Array.isArray(b.cards)?b.cards:[],claim=String(b.claim||'');if(!ids.length||ids.some(id=>!p.hand.some(c=>c.id===id)))return fail(res,'Выберите карты из своей руки');if(!ranks.includes(claim))return fail(res,'Выберите значение карты');const cards=ids.map(id=>p.hand.find(c=>c.id===id));p.hand=p.hand.filter(c=>!ids.includes(c.id));r.claim=claim;r.pile.push(...cards);r.last={playerId:p.id,playerName:p.name,claim,cards,lie:cards.some(c=>c.rank!=='Джокер'&&c.rank!==claim)};r.turn=next(r,idx);r.notice=`${p.name} выложил ${cards.length} карт(ы) и заявил «${claim}».`;if(!p.hand.length)r.notice+=` ${p.name} избавился от карт — можно проверить его партию.`;r.version++;record(r,{type:'play',mode:'lead',actorId:p.id,actorName:p.name,claim,count:cards.length,text:r.notice});await saveRooms();return json(res,200,view(r,p.id));
    }
    if(u.pathname==='/api/believe'){
      if(!r.claim||!r.last)return fail(res,'Нечего проверять или поддерживать');const last=r.last;const pileCount=r.pile.length;const taker=last.lie?p:r.players.find(x=>x.id===last.playerId);taker.hand.push(...r.pile);r.notice=last.lie?`${p.name} поверил. ${p.name} забирает стопку (${pileCount} карт) и пропускает ход.`:`${p.name} поверил. ${last.playerName} забирает стопку (${pileCount} карт) и пропускает ход.`;r.pile=[];r.claim=null;r.last=null;r.turn=next(r,r.players.indexOf(taker));const lastPlayer=r.players.find(x=>x.id===last.playerId);if(last.lie&&!lastPlayer.surrendered&&!lastPlayer.left&&!lastPlayer.hand.length){r.winner=last.playerId;r.notice+=` ${last.playerName} избавился от всех карт и победил!`;}r.version++;record(r,{type:'resolution',mode:'believe',result:last.lie?'bluff':'honest',actorId:p.id,actorName:p.name,targetId:last.playerId,targetName:last.playerName,takerId:taker.id,takerName:taker.name,claim:last.claim,count:pileCount,text:r.notice});await saveRooms();return json(res,200,view(r,p.id));
    }
    if(u.pathname==='/api/challenge'){
      if(!r.last)return fail(res,'Нет партии для проверки');const last=r.last;const pileCount=r.pile.length;const exposed=last.cards.map(c=>({rank:c.rank,suit:c.suit,label:c.label}));const taker=last.lie?r.players.find(x=>x.id===last.playerId):p;taker.hand.push(...r.pile);const revealed=exposed.map(c=>c.label).join(', ');r.notice=last.lie?`${p.name} поймал ${last.playerName} на блефе: открыто ${revealed}. ${last.playerName} забирает стопку (${pileCount} карт) и пропускает ход.`:`${p.name} ошибся: партия ${last.playerName} была правдивой (${revealed}). ${p.name} забирает стопку (${pileCount} карт) и пропускает ход.`;
      r.pile=[];r.claim=null;r.last=null;r.turn=next(r,r.players.indexOf(taker));const lastPlayer=r.players.find(x=>x.id===last.playerId);if(!last.lie&&last.playerId!==taker.id&&!lastPlayer.surrendered&&!lastPlayer.left&&!lastPlayer.hand.length)r.winner=last.playerId;if(r.winner)r.notice+=` Победил ${r.players.find(x=>x.id===r.winner).name}!`;r.version++;record(r,{type:'check',result:last.lie?'bluff':'honest',actorId:p.id,actorName:p.name,targetId:last.playerId,targetName:last.playerName,takerId:taker.id,takerName:taker.name,claim:last.claim,count:pileCount,cards:exposed,text:r.notice});await saveRooms();return json(res,200,view(r,p.id));
    }
    return fail(res,'Неизвестное действие',404);
  }
  const file=u.pathname==='/'?'index.html':u.pathname.slice(1);const full=path.resolve(publicDir,file);if(!full.startsWith(publicDir)){res.writeHead(403);return res.end();}fs.readFile(full,(e,data)=>{if(e){res.writeHead(404);res.end('Not found');return;}const contentType=full.endsWith('.css')?'text/css; charset=utf-8':full.endsWith('.js')?'text/javascript; charset=utf-8':full.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8';res.writeHead(200,{'content-type':contentType});res.end(data);});
});
loadRooms().then(()=>server.listen(PORT,'0.0.0.0',()=>console.log(`Server listening on ${PORT}`))).catch(e=>{console.error('Could not initialize room storage:',e);process.exitCode=1;});
