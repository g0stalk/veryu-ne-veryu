// A private two-seat table in this tab. The bot chooses from its own cards and public information.
function practiceTable(icon) {
  const people = [
    {id:'local',name:'Вы',icon,online:true},
    {id:'bot',name:'Бот',icon:icon==='gentleman'?'cowboy':'gentleman',online:true}
  ]
  let hands, pile, turn, winner, last, round=0, version=0, log=[]
  function view(){
    return {code:'',started:true,turn,version,winner,loser:winner?people.find(p=>p.id!==winner).id:null,endReason:winner?'cards':null,me:'local',hand:[...hands[0]],pile:pile.length,
      claim:last?.claim,last:last && {playerId:people[last.by].id,count:last.cards.length,claim:last.claim},
      players:people.map((p,i)=>({...p,count:hands[i].length,place:winner===p.id?1:null})),history:log,lastAction:log[0],notice:log[0].text}
  }
  function record(by,type,text,extra={}){
    const p=people[by]
    log=[{id:++version,at:Date.now(),type,text,actorId:p.id,actorName:p.name,...extra},...log].slice(0,20)
    return view()
  }
  function deal(){
    const deck=ranks.flatMap(rank=>['♥','♣','♦','♠'].map(suit=>({rank,suit,id:rank+suit})))
    for(let i=1;i<=3;i++)deck.push({rank:'Джокер',suit:'',id:'j'+i})
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[deck[i],deck[j]]=[deck[j],deck[i]]
    }
    hands=[deck.slice(0,6),deck.slice(6,12)]
    turn=round++%2
    pile=[]
    winner=last=null
    return record(turn,round===1?'start':'restart','Раздано по 6 карт. '+(turn?'Начинает бот.':'Ваш ход.'),{round})
  }
  function play(by,ids,claim){
    const cards=hands[by].filter(c=>ids.includes(c.id))
    if(!cards.length||!ranks.includes(claim))throw Error('Выберите карты и значение')
    const mode=last?'support':'lead'
    hands[by]=hands[by].filter(c=>!ids.includes(c.id))
    pile.push(...cards)
    last={by,cards,claim}
    turn=1-by
    return record(by,'play',people[by].name+' · '+roundRules.phrase(claim,cards.length),{mode,claim,count:cards.length})
  }
  function reply(by,check){
    const {cards,claim}=last
    const bluff=cards.some(c=>c.rank!==claim && c.rank!=='Джокер')
    const taker=roundRules.previousTakes(check,bluff)?last.by:by
    const target=people[last.by],receiver=people[taker],count=pile.length
    hands[taker].push(...pile)
    turn=1-taker
    if(!hands[last.by].length)winner=target.id
    pile=[]
    last=null
    return record(by,check?'check':'resolution',people[by].name+' · '+(check?'Проверить':'Верю')+' · '+(bluff?'блеф':'правда')+' · '+receiver.name+' +'+count,
      {count,claim,claimCount:cards.length,place:winner?1:null,loserName:winner?receiver.name:null,takerId:receiver.id,takerName:receiver.name,targetId:target.id,targetName:target.name,
       result:bluff?'bluff':'honest',cards:check?cards:undefined})
  }
  function human(path,data={}){
    if(path==='restart'&&winner)return deal()
    if(turn!==0||winner)throw Error('Сейчас ход бота')
    if(path==='lead'&&!last)return play(0,data.cards,data.claim)
    if(path==='play'&&last&&hands[1].length)return play(0,data.cards,last.claim)
    if(last && ['challenge','believe'].includes(path))return reply(0,path==='challenge')
    throw Error('Выберите ответ на ход')
  }
  function bot(){
    if(turn!==1||winner)return view()
    const hand=hands[1],choose=arr=>arr[Math.floor(Math.random()*arr.length)]
    const matches=rank=>hand.filter(c=>c.rank===rank||c.rank==='Джокер')
    if(!last){
      const best=ranks.slice().sort((a,b)=>matches(b).length-matches(a).length)[0]
      const claim=Math.random()<.30?choose(ranks):best
      const group=matches(claim)
      const cards=group.length?group:hand.slice(0,Math.random()<.35?2:1)
      return play(1,cards.map(c=>c.id),claim)
    }
    const group=matches(last.claim)
    const n=last.cards.length
    if(n>7-group.length)return reply(1,true)
    if(hands[0].length&&Math.random()<(group.length?.63:.15)){
      return play(1,(group.length?group:[choose(hand)]).map(c=>c.id),last.claim)
    }
    return reply(1,Math.random()<Math.min(.88,.4+.13*(n-1)+.09*group.length))
  }
  return {deal,human,bot}
}
