// Shared by the room server, the table and practice mode.
const roundRules = (() => {
  const names = {
    '2': ['двойка','двойки','двоек'],
    '3': ['тройка','тройки','троек'],
    '4': ['четвёрка','четвёрки','четвёрок'],
    '5': ['пятёрка','пятёрки','пятёрок'],
    '6': ['шестёрка','шестёрки','шестёрок'],
    '7': ['семёрка','семёрки','семёрок'],
    '8': ['восьмёрка','восьмёрки','восьмёрок'],
    '9': ['девятка','девятки','девяток'],
    '10': ['десятка','десятки','десяток'],
    'Валет': ['валет','валета','валетов'],
    'Дама': ['дама','дамы','дам'],
    'Король': ['король','короля','королей'],
    'Туз': ['туз','туза','тузов'],
    'Джокер': ['джокер','джокера','джокеров']
  }
  const plural = new Intl.PluralRules('ru')
  function phrase(rank, count) {
    if (!Object.hasOwn(names, rank)) return ''
    if (!Number.isInteger(count)) return names[rank][0]
    const form = {one:0, few:1, many:2}[plural.select(count)]
    return count + ' ' + names[rank][form]
  }
  // An empty hand awaiting a reply is still in play until its last claim is resolved.
  function playing(p) {
    return !p.place && !p.surrendered && !p.left
  }
  function queue(players, start) {
    return players.slice(start).concat(players.slice(0,start)).filter(playing)
  }
  function previousTakes(check, bluff) {
    return check === bluff
  }
  return {phrase, playing, queue, previousTakes}
})()
if (typeof module !== 'undefined') module.exports = roundRules
