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
const roundRules = require('./public/round.js');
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
  const me = room.players.find(p => p.id === playerId);
  if (!me) return null;
  return {
    code: room.code,
    players: room.players.map((p,index)=>({
      id:p.id, name:p.name, icon:avatarId(p.icon), index, place:p.place || null,
      count:p.surrendered || p.left ? 0 : p.hand.length,
      online:Date.now()-p.seen < 45000, surrendered:!!p.surrendered, left:!!p.left
    })),
    started:room.started, turn:room.turn, pile:room.pile.length, claim:room.claim,
    last:room.last && {playerId:room.last.playerId, playerName:room.last.playerName,
      claim:room.last.claim, count:room.last.cards.length},
    hand:me.surrendered || me.left ? [] : me.hand, me:me.id, winner:room.winner,
    loser:room.loser || null, endReason:room.endReason || null,
    notice:room.notice, history:room.history || [], lastAction:room.lastAction || null, version:room.version
  };
}
function seated(room) {
  return room.players.filter(p => !p.surrendered && !p.left);
}
function next(room, index) {
  const following = roundRules.queue(room.players, (index + 1) % room.players.length)[0];
  return room.players.indexOf(following);
}
function resetPile(room) {
  room.pile = [];
  room.claim = room.last = null;
}
function deal(room) {
  const deck = makeDeck();
  room.players = seated(room);
  for (const p of room.players) {
    p.hand = [];
    p.place = null;
  }
  for (let n=0; n<6; n++) for (const p of room.players) p.hand.push(deck.pop());
  room.round = (room.round || 0) + 1;
  room.turn = (room.round - 1) % room.players.length;
  room.started = true;
  room.winner = room.loser = room.endReason = null;
  resetPile(room);
  room.notice = 'Раздача ' + room.round + '. Первый ход у ' + room.players[room.turn].name + '.';
}
// The legacy winner field signals the end to older tabs. Individual places never end a round.
function settle(room, responder, check) {
  const last = room.last;
  const author = room.players.find(p => p.id === last.playerId);
  const taker = roundRules.previousTakes(check, last.lie) ? author : responder;
  const count = room.pile.length;
  const event = {
    type:check?'check':'resolution', mode:check?'challenge':'believe',
    result:last.lie?'bluff':'honest', actorId:responder.id, actorName:responder.name,
    targetId:author.id, targetName:author.name, takerId:taker.id, takerName:taker.name,
    claim:last.claim, claimCount:last.cards.length, count
  };
  if (check) event.cards = last.cards.map(({rank,suit,label})=>({rank,suit,label}));
  if (roundRules.playing(taker)) taker.hand.push(...room.pile);
  resetPile(room);
  room.notice = responder.name + (check?' · Проверить':' · Верю') + ' · ' +
    roundRules.phrase(last.claim, event.claimCount) + ' · ' + (last.lie?'блеф':'правда') +
    '. ' + taker.name + ' забирает стопку и пропускает ход.';
  if (!author.hand.length && roundRules.playing(author)) {
    author.place = 1 + room.players.filter(p => p.place).length;
    event.place = author.place;
    room.notice += ' ' + author.name + ' занимает ' + author.place + '-е место.';
  }
  // Skip the taker and all players who already went out, even across the end of the array.
  room.turn = next(room, room.players.indexOf(taker));
  const remaining = room.players.filter(roundRules.playing);
  if (remaining.length === 1) {
    const loser = remaining[0];
    room.loser = loser.id;
    room.winner = room.players.find(p => p.place === 1).id;
    room.endReason = 'cards';
    event.loserName = loser.name;
    room.notice += ' Партия окончена. С картами остался игрок ' + loser.name + '.';
  }
  return event;
}
function surrender(room, p) {
  const index = room.players.indexOf(p);
  p.surrendered = true;
  p.hand = [];
  if (room.turn === index) room.turn = next(room,index);
  const remaining = room.players.filter(roundRules.playing);
  room.notice = p.name + ' сдаётся и выходит из очереди.';
  if (remaining.length === 1) {
    // Conceding the head-to-head ending gives the other player the win.
    room.winner = remaining[0].id;
    room.loser = p.id;
    room.endReason = 'surrender';
    room.turn = room.players.indexOf(remaining[0]);
    resetPile(room);
    room.notice += ' Партия окончена. ' + remaining[0].name + ' побеждает.';
  }
}
function makeDeck(){const d=[];for(const rank of ranks)for(const suit of suits)d.push({id:uid(),rank,suit,label:`${rank}${suit}`});for(let i=0;i<3;i++)d.push({id:uid(),rank:'Джокер',suit:'',label:'Джокер'});return d.sort(()=>Math.random()-.5);}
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
      const c=code(),id=uid(),icon=avatarId(b.icon);const room={code:c,players:[{id,name,icon,hand:[],seen:Date.now()}],started:false,round:0,turn:0,pile:[],claim:null,last:null,winner:null,loser:null,endReason:null,notice:'Комната создана. Поделитесь кодом с друзьями.',history:[],lastAction:null,version:1};rooms.set(c,room);await saveRooms();return json(res,200,{code:c,player:id,state:view(room,id)});
    }
    if(u.pathname==='/api/join'){
      const r=rooms.get(String(b.code||'').toUpperCase()),name=String(b.name||'').trim().slice(0,20);if(!r)return fail(res,'Комната не найдена');if(r.started)return fail(res,'Игра уже началась');if(!name)return fail(res,'Введите имя');if(r.players.length>=6)return fail(res,'В комнате максимум 6 игроков');
      const id=uid(),icon=avatarId(b.icon);r.players.push({id,name,icon,hand:[],seen:Date.now()});r.version++;r.notice=`${name} присоединился к комнате.`;record(r,{type:'join',actorId:id,actorName:name,text:r.notice});await saveRooms();return json(res,200,{code:r.code,player:id,state:view(r,id)});
    }
    const r=rooms.get(String(b.code||'').toUpperCase()),p=r&&r.players.find(x=>x.id===b.player);if(!p)return fail(res,'Комната или игрок не найдены',404);p.seen=Date.now();
    async function commit(event) {
      r.version++;
      record(r, {actorId:p.id,actorName:p.name,text:r.notice,...event});
      await saveRooms();
      return json(res,200,view(r,p.id));
    }
    if (u.pathname==='/api/start' || u.pathname==='/api/restart') {
      const restart = u.pathname==='/api/restart';
      if (p.surrendered || p.left) return fail(res,'Вы вышли из этой партии');
      if (restart && !r.winner) return fail(res,'Дождитесь окончания партии');
      if (!restart && r.started) return fail(res,'Игра уже началась');
      if (seated(r).length < 2) return fail(res,'Нужно хотя бы 2 игрока');
      deal(r);
      return commit({type:restart?'restart':'start',round:r.round});
    }
    if (u.pathname==='/api/leave') {
      if (!r.started) {
        r.players.splice(r.players.indexOf(p),1);
        if (!r.players.length) rooms.delete(r.code);
        else {
          r.notice = p.name + ' покидает стол.';
          r.version++;
          record(r,{type:'leave',actorId:p.id,actorName:p.name,text:r.notice});
        }
      } else {
        if (!r.winner && roundRules.playing(p)) return fail(res,'Сначала нужно сдаться');
        p.left = true;
        r.version++;
      }
      await saveRooms();
      return json(res,200,{ok:true});
    }
    if (!r.started || r.winner) return fail(res,'Сейчас нельзя выполнить ход');
    if (!roundRules.playing(p)) return fail(res,'Вы наблюдаете за игрой');
    if (u.pathname==='/api/surrender') {
      surrender(r,p);
      return commit({type:'surrender',winnerId:r.winner,loserName:r.loser?p.name:null});
    }
    const idx = r.players.indexOf(p);
    if (idx !== r.turn) return fail(res,'Сейчас ход другого игрока');
    if (u.pathname==='/api/play' || u.pathname==='/api/lead') {
      const support = u.pathname==='/api/play';
      if (!support && r.claim) return fail(res,'Сейчас нужно поверить, проверить или поддержать');
      if (support && !r.last) return fail(res,'Сначала нужно объявить значение');
      if (support && !r.players.find(x=>x.id===r.last.playerId).hand.length)
        return fail(res,'Последние карты можно только принять или проверить');
      const ids = Array.isArray(b.cards) ? b.cards : [];
      const cards = p.hand.filter(c=>ids.includes(c.id));
      if (!ids.length || cards.length!==ids.length) return fail(res,'Выберите разные карты из своей руки');
      const claim = support ? r.claim : String(b.claim||'');
      if (!ranks.includes(claim)) return fail(res,'Выберите значение карты');
      p.hand = p.hand.filter(c=>!ids.includes(c.id));
      r.pile.push(...cards);
      r.claim = claim;
      r.last = {playerId:p.id,playerName:p.name,claim,cards,lie:cards.some(c=>c.rank!=='Джокер' && c.rank!==claim)};
      r.turn = next(r,idx);
      r.notice = p.name + (support?' · Поддержка · ':' · Заявка · ') + roundRules.phrase(claim,cards.length);
      if (!p.hand.length) r.notice += '. Последние карты. Ждём ответа.';
      return commit({type:'play',mode:support?'support':'lead',claim,count:cards.length});
    }
    if (u.pathname==='/api/challenge' || u.pathname==='/api/believe') {
      if (!r.last) return fail(res,'Нечего проверять');
      return commit(settle(r,p,u.pathname==='/api/challenge'));
    }
    return fail(res,'Неизвестное действие',404);
  }
  const file=u.pathname==='/'?'index.html':u.pathname.slice(1);const full=path.resolve(publicDir,file);if(!full.startsWith(publicDir)){res.writeHead(403);return res.end();}fs.readFile(full,(e,data)=>{if(e){res.writeHead(404);res.end('Not found');return;}const contentType=full.endsWith('.css')?'text/css; charset=utf-8':full.endsWith('.js')?'text/javascript; charset=utf-8':full.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8';res.writeHead(200,{'content-type':contentType});res.end(data);});
});
loadRooms().then(()=>server.listen(PORT,'0.0.0.0',()=>console.log(`Server listening on ${PORT}`))).catch(e=>{console.error('Could not initialize room storage:',e);process.exitCode=1;});
