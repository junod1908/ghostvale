// The vale atlas. Coordinates are shared by travel, schedules and cartography.
const ValeWorldData = (() => {
  "use strict"
  const span = 1800,
    width = span * 6,
    height = span * 3
  const hash = (n) => {
    let v = Math.sin(n * 117.41 + 53) * 43178.34
    return v - Math.floor(v)
  }
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const regionAt = (p) => Math.floor(p.x / span) + 6 * Math.floor(p.y / span)
  const atlas = [
    "Frosthorn|Summit Bell|Ice Mill|North Hospice|Wolf Pass|Last Cairn|Blue Quarry",
    "Thornwood|Stag Chapel|Fox Lodge|Green Abbey|Hollow Elm|Moth Farm|Nine Oaks",
    "Black Manor|Widow Hall|Glass House|Mourner Court|Hound Gate|Red Stable|Thistle Keep",
    "Veil Peaks|Sky Needle|Eagle Rest|Glass Lift|Snow Seat|Iron Mine|Cold Steps",
    "Pale Ruins|Fallen Crown|Sunken Baths|Oracle Wall|Salt Arch|Broken Court|Vigil Vault",
    "Ash Desert|Ember Spire|Dust Well|Cinder Camp|Bone Furnace|Shroud Post|Amber Dunes",
    "Bell Moor|Reed Church|Fen Inn|Drift Tower|Mist House|Crows Nest|Weaver Hut",
    "Greyhaven|West Clock|Coal House|Sail Loft|Quay Inn|Tin Market|Grey Pier",
    "Hush Village|All Souls|Dawn Bakery|Burnt School|Black Ferry|Penny Inn|Rose Mill",
    "Mirror Lake|Brine Abbey|Pearl Fishery|Twin Pines|Loon Lodge|Star Jetty|Moon Pier",
    "Rot Marsh|Bog Beacon|Toad Mill|Heron House|Fever Shed|Spore Farm|Red Moss",
    "Lost City|Ivory Gate|Clay Palace|Sand Arcade|Lion Court|Copper Baths|Key Bazaar",
    "Silent Coast|Low Light|Gull Chapel|Tide Inn|Last Harbor|Kelp Yard|Shell Pier",
    "Briar Vale|Briar Keep|Rose Garden|Wasp Hive|Green Mill|Root Cellar|Apple Barn",
    "Old Graves|Marble Bell|Ossuary|Lily Shrine|Crow Gate|Stone Lodge|Grey Crypt",
    "Deepwild|Antler Hall|Pine Shack|Whisper Hut|Fern Mill|Swan Rock|Hare Lodge",
    "Hidden Fold|Secret Sun|Silk Maze|Velvet Cave|Mask Hall|Lost Well|Pearl Gate",
    "Night’s End|Final Watch|Dust Chapel|Last Station|Empty Throne|Black Library|Keeper Home",
  ]
  const landmarks = [],
    routes = [],
    tasks = [],
    lanterns = []
  const offsets = [
    [0, 0],
    [-470, -510],
    [348, -575],
    [645, 0],
    [163, 565],
    [-626, 203],
  ]
  const regions = atlas.map((row, id) => {
    let [name, ...sites] = row.split("|"),
      x = (id % 6) * span + 900,
      y = Math.floor(id / 6) * span + 900
    sites.forEach((name, i) => {
      let [dx, dy] = offsets[i]
      let spot = {
        id: id * 6 + i,
        region: id,
        name,
        x: x + dx + Math.round(164 * (hash(id * 6 + i) - 0.5)),
        y: y + dy + Math.round(158 * (hash(145 + id * 6 + i) - 0.5)),
        kind: i,
      }
      landmarks.push(spot)
      if (!i) lanterns.push(spot)
    })
    return {
      id,
      x,
      y,
      name,
      color: [
        "#506776",
        "#26504a",
        "#435265",
        "#587685",
        "#62616a",
        "#956450",
        "#445654",
        "#42686a",
        "#346254",
        "#386474",
        "#426353",
        "#876452",
        "#355466",
        "#52485c",
        "#414757",
        "#274b47",
        "#514a69",
        "#542c40",
      ][id],
    }
  })
  function link(a, b, moon = false) {
    routes.push({
      id: routes.length,
      name: landmarks[a].name + " – " + landmarks[b].name + " Road",
      a: landmarks[a],
      b: landmarks[b],
      moon,
    })
  }
  for (let { id: r } of regions) {
    let b = r * 6
    for (let i = 1; i <= 5; i++) link(b, b + i)
    link(b + 1, b + 2, true)
    if (r % 6 < 5) link(b + 3, b + 11)
    if (r < 12) link(b + 4, b + 7)
    if (r % 2 === 0) link(b + 4, b + 5, true)
  }
  const people = [
    "Una|Climber|My rope still pulls from below.",
    "Orson|Miner|We tapped back. It was a mistake.",
    "Rin|Forester|I count the rings by ear.",
    "Fern|Hunter|I follow my own tracks home.",
    "Iris|Heiress|I locked the doors to keep the plague out.",
    "Kip|Butler|Dinner for twelve. Eleven empty chairs.",
    "Tess|Pilot|Up here the stars have voices.",
    "Hale|Liftman|My last passenger had no weight.",
    "Sol|Mason|I carved the king without a mouth.",
    "Juno|Oracle|I saw you once, a hundred years from now.",
    "Kai|Stoker|The coal remembers being trees.",
    "Aya|Glassblower|My children live inside the glass.",
    "Lark|Weaver|I spun the fog to hide my son.",
    "Eva|Shepherd|I whistle and the reeds answer.",
    "Pip|Sailor|We brought the fever home in silk.",
    "Bess|Trader|A penny for the name I lost.",
    "Mara|Baker|I bake for the school. Nobody comes for bread.",
    "Eli|Pupil|The bell rang once. Then the stairs caught fire.",
    "Silas|Ferryman|Only one fare ever had a heartbeat.",
    "Lin|Diver|I can hear the drowned choir under the ice.",
    "Moss|Doctor|I stitched their shadows to their feet.",
    "Reva|Herbalist|No cure grows here twice.",
    "Otis|Locksmith|Every door opens onto that classroom.",
    "Mina|Queen|I traded a city for one more day.",
    "Finn|Keeper|My light led the ships onto the rocks.",
    "Ada|Fisher|I catch the same wedding ring each tide.",
    "Nell|Gardener|The roses bloom where he fell.",
    "Rowan|Beekeeper|The hive hums her lullaby.",
    "Vera|Sexton|I buried a hundred empty coats.",
    "Kit|Florist|One white lily for every lie.",
    "Leo|Ranger|My compass points to my mother.",
    "Dove|Scout|Even the wolves fear the bell.",
    "Rue|Tailor|I made the veil from borrowed years.",
    "Noor|Singer|My last note is still out there.",
    "Ivo|Archivist|Your name is already in the book.",
    "May|Teacher|I rang the bell to stop time. It worked.",
  ]
  const npcs = people.map((line, id) => {
    let [name, job, personality] = line.split("|"),
      region = id >> 1,
      b = region * 6
    let [dawn, day, dusk, night] =
      id === 18 ? [b + 5, b - 3, b + 5, b - 3] : id % 2 ? [b + 4, b + 2, b + 3, b] : [b + 1, b, b + 5, b + 4]
    // The three river towns risk their east bridge. Elsewhere the east spoke is at stake.
    let bridge = region % 6 === 2 && id % 2 === 0
    let route = routes.find((e) =>
      bridge ? e.a.id === b + 3 && e.b.id === b + 11 : e.a.id === b && e.b.id === b + (id % 2 ? 1 : 3),
    ).id
    return { id, route, region, name, job, personality, routine: { dawn, day, dusk, night } }
  })
  const ghosts = npcs
  const types = ["Recover", "Deliver", "Ward", "Remember", "Pursue", "Escort"]
  const relics =
    "rope acorn key feather seal glass spindle coin schoolbell oar vial crown compass thorn lily antler veil register".split(
      " ",
    )
  for (let site of landmarks) {
    for (let slot = 0; slot < 3; slot++) {
      let r = site.region,
        i = site.kind,
        type = types[(r + i + slot * 2) % 6]
      tasks.push({
        id: tasks.length,
        type,
        region: r,
        origin: site.id,
        target: 6 * r + ((i + slot + 1) % 6),
        owner: r * 2 + (slot % 2),
        item: relics[r],
      })
    }
  }
  const vehicles = ["Phantom hearse", "Spectral motorcycle", "Mourning balloon", "Ghost ferry"]
  const charms = [
    "Fleet soles|Walk 45% faster",
    "Iron mind|Half wound damage",
    "Bright wick|Double flare damage",
    "Far star|Wider flare",
    "Quick match|Faster casting",
    "Warm tea|Recover in daylight",
    "Salt knot|Slow the hunt",
    "Blood pearl|Heal on kills",
    "Silver purse|Extra ash per errand",
    "Moon key|Open fog roads",
    "Hourglass|Delay Long Night",
    "Wind rose|Faster flight",
  ].map((s, id) => {
    let [name, effect] = s.split("|")
    return { name, effect, id, cost: 2 + (id % 4) }
  })
  const endings = [
    ["The Quiet", "The last bell cracks. Eighteen empty towns watch you walk home alone."],
    ["The New Keeper", "Some sleep. Others stay. You take the morning shift, ringing the bell by hand."],
    [
      "Morning Bread",
      "Time starts again. The children cross the square and Mara finally sells her last loaf.",
    ],
  ]
  // The testimony at each lantern reconstructs the day time stopped.
  const memories = [
    "A warning echoed down the shaft too late.",
    "The trees grew a hundred rings in one afternoon.",
    "The manor sent its sick to the village school.",
    "The lift brought one survivor above the smoke.",
    "The court ordered the school doors sealed.",
    "By sunset its ash had reached the desert.",
    "A mother hid her child in a blanket of fog.",
    "A ship brought the sickness in a bolt of silk.",
    "When the school burned, May rang the bell to stop time.",
    "The ferryman carried you from the burning shore.",
    "The doctors needed one more day to find a cure.",
    "The queen gave May a bell that could buy one day.",
    "The lighthouse mistook the flames for dawn.",
    "For a century the bees have worked one blossom.",
    "The graves are empty. Their owners still walk.",
    "Every path in the forest leads back to that day.",
    "The veil will tear when eighteen lights shine.",
    "May saved you. Now only you can end the lesson.",
  ]
  return {
    span,
    hash,
    distance,
    regionAt,
    landmarks,
    regions,
    npcs,
    ghosts,
    types,
    relics,
    vehicles,
    charms,
    endings,
    memories,
    width,
    height,
    tasks,
    lanterns,
    routes,
  }
})()
// Named CommonJS exports for offline Node verification.
if (typeof exports !== "undefined") {
  exports.span = ValeWorldData.span
  exports.hash = ValeWorldData.hash
  exports.distance = ValeWorldData.distance
  exports.regionAt = ValeWorldData.regionAt
  exports.landmarks = ValeWorldData.landmarks
  exports.regions = ValeWorldData.regions
  exports.npcs = ValeWorldData.npcs
  exports.ghosts = ValeWorldData.ghosts
  exports.types = ValeWorldData.types
  exports.relics = ValeWorldData.relics
  exports.vehicles = ValeWorldData.vehicles
  exports.charms = ValeWorldData.charms
  exports.endings = ValeWorldData.endings
  exports.memories = ValeWorldData.memories
  exports.width = ValeWorldData.width
  exports.height = ValeWorldData.height
  exports.tasks = ValeWorldData.tasks
  exports.lanterns = ValeWorldData.lanterns
  exports.routes = ValeWorldData.routes
}
