// Content for the Khaan six-glass pairing. Structure scores are 0–5 (0 = none), my reading of
// the style, not lab numbers. ABV figures are typical for the wine, so treat them as approximate.
window.WINES = [
  {
    id: 'uivo', n: 1, glass: '#d9827f',
    name: 'UIVO PT NAT Renegado', vintage: '2021',
    producer: 'Folias de Baco (Tiago Sampaio)', region: 'Douro', sub: 'Cima Corgo, near Alijó', country: 'Portugal',
    course: 'Amuse-bouche · Sraeng wa', dish: 'Jellyfish, roselle, herbs',
    grapes: 'Field blend of 25+ native varieties, red and white together', style: 'Sparkling rosé-red, pét-nat',
    abv: 11.5, s: { acidity: 4, tannin: 1, body: 1, sweetness: 0, alcohol: 1 }, bubbles: true,
    aromas: [['Red fruit', 'primary'], ['Cranberry', 'primary'], ['Balsamic', 'secondary'], ['Yeasty', 'secondary']],
    menu: 'Crafted from an 80-year-old traditional field blend, this Pét-Nat offers delicate bubbles, vibrant red fruit, subtle balsamic notes and bright, refreshing acidity with an elegant finish.',
    place: `High in the Douro, around 650 m up, on schist and granite. Old Douro vineyards were planted as a jumble: dozens of red and white varieties side by side in the same row. Nobody separated them, so they were picked and fermented together. That is a <b>field blend</b>, and "Renegado" is Folias de Baco's name for wine from these old mixed plots.`,
    making: `<b>Pét-nat</b> is short for <i>pétillant naturel</i>, "naturally sparkling". The juice is bottled <i>before</i> its first fermentation finishes. The yeast keeps eating sugar inside the sealed bottle and the CO₂ has nowhere to go, so it dissolves into the wine as bubbles. This is the oldest way to make sparkling wine (the <i>méthode ancestrale</i>). Champagne is different: it ferments a dry still wine first, then adds sugar and yeast for a second fermentation in bottle. Look at the photo: a <b>crown cap</b> like a beer bottle, and a slightly hazy wine. Both are pét-nat tells.`,
    decode: [
      ['delicate bubbles', 'Lower pressure than Champagne, so a softer, frothier fizz.'],
      ['vibrant red fruit', 'Primary aromas from the red grapes in the blend: think cranberry, redcurrant, sour cherry.'],
      ['subtle balsamic notes', 'A faint sweet-sour vinegar edge. Common in natural wines with minimal sulphur.'],
      ['bright, refreshing acidity', 'Makes your mouth water. High-altitude vineyards keep acid high because nights are cool.'],
    ],
    pairing: `Sraeng wa is a sharp, herby Thai salad. Here it is jellyfish (all texture, little flavour) with roselle, which is a tart hibiscus. Roselle and the wine share the same tart red-fruit flavour, so they echo each other. Bubbles and acid act like a squeeze of lime, and the low alcohol won't fight any chilli.`,
    somm: `"It's a palhete-style field blend made as a pét-nat, so it's light, fizzy and tart, like a sparkling rosé with more grip."`,
    remember: 'Pét-nat = bottled mid-fermentation, crown cap, soft bubbles.',
    climate: `The Douro is hot, but these vines sit high on the Alijó plateau, around 650 m, where it's cooler. That height is how a Douro wine stays this tart and light.`,
    layers: {
      grape: [2, 'Red and white grapes fermented together give the pink-red colour and tart red fruit.'],
      region: [2, 'Vines 650 m up keep the acid high, and planting dozens of varieties together is an old Douro tradition.'],
      maker: [3, 'Bottling it mid-fermentation is what makes it a fizzy pét-nat. Grapes like these could have made a still red or even Port (see glass 6).'],
      vineyard: [1, '80-year-old vines add concentration, but the style choice matters far more here.'],
    },
  },
  {
    id: 'transistor', n: 2, glass: '#e8d27a',
    name: 'El Transistor', vintage: '2023',
    producer: 'Telmo Rodríguez', region: 'Rueda', sub: 'La Seca, on the Duero', country: 'Spain',
    course: 'Earth & Sea · Squid with Nam Prik Pao', dish: 'Cabbage, scallop, caviar → squid, ginger, calamansi',
    grapes: 'Verdejo, old bush vines', style: 'Dry white, textured',
    abv: 13, s: { acidity: 4, tannin: 0, body: 3, sweetness: 0, alcohol: 3 },
    aromas: [['Citrus', 'primary'], ['Green apple', 'primary'], ['White flowers', 'primary'], ['Fennel / herbs', 'primary'], ['Saline', 'primary'], ['Creamy lees', 'secondary'], ['Bitter almond', 'primary']],
    menu: 'Delicate citrus, green apple, and white floral aromas with mineral and spicy nuances. Dry and elegant, with a silky texture, vibrant acidity, and a long, layered finish of subtle spice, salinity, and gentle bitterness.',
    place: `Rueda sits on a high, flat plateau (about 700–800 m) in Castilla y León. Summers are hot by day and cold at night, and that swing keeps acidity in the grapes. Look at the map: the river here is the <b>Duero</b>, which becomes the <b>Douro</b> once it crosses into Portugal. Glasses one, two and six all come from the same river.`,
    making: `Wild yeast, fermented in a mix of concrete, small barrels and big foudres (large old casks), then about six months resting on its <b>lees</b>. Lees are the spent yeast cells. Leaving the wine on them adds a creamy, silky texture without making it taste oaky. That's where the "silky texture" on the card comes from. The name comes from radios left playing in the vineyard to scare off animals.`,
    decode: [
      ['mineral', 'Not literally rocks. Somms use it for a wet-stone, flinty, salty impression.'],
      ['silky texture', 'From time on lees: the wine feels smoother and rounder than a plain crisp white.'],
      ['long, layered finish', 'Flavour hangs on after you swallow. Count the seconds. 8+ is long.'],
      ['gentle bitterness', "Verdejo's signature: a bitter-almond, grapefruit-pith twist at the end."],
    ],
    pairing: `Squid with nam prik pao (roasted chilli paste, sweet and smoky) plus calamansi, a sour little citrus. The rule is <b>acid with acid</b>: a dish this sour makes a soft wine taste flat, so you need a wine at least as zingy. The salinity matches the seafood and the bitter finish cuts the paste's sweetness.`,
    somm: `"Old-vine Verdejo, wild-fermented with lees ageing, so you get Rueda's citrus and fennel but with real texture, and that classic bitter-almond finish."`,
    remember: 'Verdejo = citrus, fennel, and a bitter-almond finish.',
    climate: `Look at the day–night swing: the biggest of the six. Hot afternoons build ripeness and cold plateau nights hold on to acid. There's very little summer rain either, because the mountains to the north catch it.`,
    layers: {
      grape: [3, 'Citrus, fennel and the bitter-almond finish are pure Verdejo.'],
      region: [2, 'Hot days and cold nights on the high plateau keep it fresh instead of flabby.'],
      maker: [3, 'Old vines, wild yeast and time on the lees turn a usually simple wine into a textured one. Most Rueda is cold steel and quick.'],
      vineyard: [1, 'Particular old plots around La Seca. You would need bottles side by side to taste the difference.'],
    },
  },
  {
    id: 'stodden', n: 3, glass: '#b8434a',
    name: 'Spätburgunder', vintage: '2023',
    producer: 'Jean Stodden', region: 'Ahr', sub: 'Rech', country: 'Germany',
    course: 'Kaeng Hongsa', dish: 'Smoked pork, salted plum, tomato, clear broth',
    grapes: 'Pinot Noir (called Spätburgunder in Germany)', style: 'Light, cool-climate red',
    abv: 13, s: { acidity: 4, tannin: 2, body: 2, sweetness: 0, alcohol: 3 },
    aromas: [['Red berries', 'primary'], ['Cherry', 'primary'], ['Earthy', 'tertiary'], ['Forest floor', 'tertiary'], ['Old oak (subtle)', 'secondary']],
    menu: "A pure Pinot Noir from Germany's renowned Ahr Valley, aged in large old oak casks. Showing vibrant red berries, juicy cherry fruit and subtle earthy notes, it is balanced by silky tannins, bright acidity and an elegant finish.",
    place: `The Ahr is a tiny valley just south of Bonn at about 50.5°N, the northernmost of tonight's wines and close to the limit where red grapes ripen at all. It works because the vines sit on steep slate slopes facing the sun, and the dark rock holds heat. Despite being so far north it is mostly a red-wine region. In July 2021 a flood tore through the valley. Stodden's cellar was underwater with barrels floating, and the estate rebuilt from there.`,
    making: `<b>Spätburgunder</b> literally means "late Burgundian": the Pinot Noir of Burgundy, which ripens late. Aged in <b>large old casks</b>, which let the wine breathe slowly but add little oak flavour. So the fruit stays front and centre, with no vanilla or toast.`,
    decode: [
      ['pure', 'Fruit-forward, not masked by new oak.'],
      ['vibrant red berries, juicy cherry', 'Pinot Noir is red fruit: raspberry, cherry, strawberry. Black fruit would mean a different grape or a hotter place.'],
      ['subtle earthy notes', 'Mushroom, damp leaves, forest floor. Classic Pinot as it develops.'],
      ['silky tannins', 'Pinot has thin skins, so it makes little tannin and the wine feels smooth, not drying.'],
    ],
    pairing: `Kaeng hongsa is a clear, sour broth with smoked pork and salted plum. A light red with high acid suits a light sour dish, and Pinot's earthy side loves smoke. A big tannic red would flatten the broth and turn the pork chewy. This shows the rule <b>match weight with weight</b>.`,
    somm: `"Cool-climate Spätburgunder from the Ahr's slate, so it's pale, red-fruited and earthy, with fine tannin and lots of acid."`,
    remember: 'Spätburgunder = Pinot Noir. Thin skin → pale colour, low tannin.',
    climate: `The coolest of the six, right at the edge of where red grapes ripen. That's where the pale colour, tart red fruit and modest alcohol come from.`,
    extra: {
      title: 'The Pinot family',
      html: `Pinot mutates unusually easily, so one grape comes in several skin colours. The DNA is almost identical. What changes is the skin colour, and that changes everything in the glass:
        <ul><li><b>Pinot Noir</b>: dark skin, so it makes reds like this one. In Germany it's <i>Spätburgunder</i>.</li>
        <li><b>Pinot Gris / Pinot Grigio</b>: greyish-pink skin, made as a white. Same grape, two label styles: "Grigio" usually means light, crisp and picked early (the Italian way), "Gris" means richer and rounder (the Alsace way). German: <i>Grauburgunder</i>.</li>
        <li><b>Pinot Blanc</b>: white skin, soft gentle whites. German: <i>Weissburgunder</i>.</li>
        <li><b>Pinot Meunier</b>: a relative with dusty-looking leaves, mostly blended into Champagne.</li></ul>
        So: one grape to a botanist, but treat them as different grapes when you drink, because skin colour decides whether you get colour and tannin. Two traps: <b>Pinotage</b> is a separate South African grape (Pinot Noir × Cinsault), and <b>Chardonnay</b> is Pinot's offspring (Pinot × Gouais Blanc).`,
    },
    layers: {
      grape: [3, 'Thin Pinot skins: pale, silky and red-fruited.'],
      region: [3, 'At 50.5°N the cool Ahr keeps it light and tart. A warm-climate Pinot would be riper and darker.'],
      maker: [2, 'Big old casks keep the fruit pure, with no vanilla or toast from new oak.'],
      vineyard: [2, 'Steep slate slopes that soak up heat are the reason red grapes ripen this far north at all.'],
    },
  },
  {
    id: 'vietti', n: 4, glass: '#a3383f',
    name: "Langhe Nebbiolo 'Perbacco'", vintage: '2022',
    producer: 'Vietti', region: 'Piedmont', sub: 'Langhe, Barolo vineyards', country: 'Italy',
    course: 'Wild or Unwild', dish: 'Crocodile or beef tongue, yogurt, aloe vera',
    grapes: 'Nebbiolo', style: 'Medium-bodied, high-tannin red',
    abv: 14, s: { acidity: 4, tannin: 4, body: 3, sweetness: 0, alcohol: 4 },
    aromas: [['Red cherry', 'primary'], ['Rose', 'primary'], ['Tar', 'tertiary'], ['Earthy', 'tertiary'], ['Spice (oak)', 'secondary']],
    menu: 'An organic Nebbiolo from selected Barolo vineyards, aged 18–20 months in oak. Vibrant red cherry, floral aromas and subtle earthy notes are balanced by refined tannins, bright acidity and a long, elegant finish.',
    place: `The Langhe hills of Piedmont, below the Alps. Vietti is in Castiglione Falletto, in the heart of Barolo. Fog (<i>nebbia</i>) rolls through the hills in autumn when the grape is picked, which may be where the name Nebbiolo comes from.`,
    making: `Perbacco is often called a "baby Barolo": Nebbiolo from Barolo vineyards, bottled as the broader <b>Langhe Nebbiolo DOC</b>. Real Barolo is a <b>DOCG</b> (Italy's top tier) and must age at least 38 months before release. This wine has had 18–20 months in oak, so it is more approachable but still built like its big brother.`,
    decode: [
      ['red cherry, floral', 'Nebbiolo\'s famous calling card is "tar and roses": rose petals and cherry when young, tar and leather with age.'],
      ['refined tannins', 'Nebbiolo is pale in the glass but has a lot of tannin. Feel your gums dry out. Never judge tannin by colour.'],
      ['bright acidity', 'High acid plus high tannin is why Nebbiolo ages for decades.'],
      ['aged 18–20 months in oak', 'Softens the tannins and adds a little spice.'],
    ],
    pairing: `Tongue is rich, fatty protein. Tannin binds to protein and fat, so the meat makes the wine feel softer and the wine cleans the fat off your palate. That's why steakhouses push tannic reds. Yogurt and aloe add a cooling sourness that the wine's acid matches.`,
    somm: `"Langhe Nebbiolo from Barolo fruit, so it's pale garnet but very grippy, with rose, cherry and a hint of tar."`,
    remember: 'Nebbiolo = pale but grippy. "Tar and roses."',
    climate: 'The warmest spot on the grid. Hot continental summers and a long autumn let late-ripening Nebbiolo get fully ripe. The high acid comes from the grape itself.',
    layers: {
      grape: [3, 'Pale but grippy, rose and cherry: Nebbiolo announces itself.'],
      region: [2, 'The Barolo hills give the classic tar-and-roses version. Nebbiolo rarely does as well anywhere else.'],
      maker: [2, 'Vietti releases Barolo-vineyard fruit younger as Langhe Nebbiolo, so it is softer and ready sooner.'],
      vineyard: [2, 'The fruit comes from Barolo vineyards, hence "baby Barolo".'],
    },
  },
  {
    id: 'fonrazade', n: 5, glass: '#6e1f33',
    name: "Château la Grâce Fonrazade 'Persevero'", vintage: '2020',
    producer: 'Château la Grâce Fonrazade', region: 'Saint-Émilion', sub: 'Bordeaux, Right Bank', country: 'France',
    course: 'Kaeng Tor Maeh Satun', dish: 'Halibut, khao mun, roti',
    grapes: 'Merlot (organic)', style: 'Full-bodied red',
    abv: 14.5, s: { acidity: 3, tannin: 3, body: 4, sweetness: 0, alcohol: 4 },
    aromas: [['Black fruit', 'primary'], ['Plum', 'primary'], ['Graphite', 'tertiary'], ['Oak / cedar', 'secondary'], ['Savoury', 'tertiary']],
    menu: 'An organic Merlot from Saint-Émilion Grand Cru, aged extensively before release. Elegant black fruits, graphite and subtle oak are supported by refined tannins, rich structure and a long, savoury finish.',
    place: `Bordeaux is split by its rivers. The <b>Left Bank</b> (Médoc) has gravel soils and is Cabernet Sauvignon country. The <b>Right Bank</b> (Saint-Émilion, Pomerol) has cooler clay and limestone, which suit Merlot. That's why this wine is Merlot. Persevero is the estate's second wine, from an organic property that was fully replanted and rebuilt.`,
    making: `A trap for beginners: in Saint-Émilion, <b>"Grand Cru" is an appellation</b> (an area with stricter rules on yield and ageing), not a ranking. The real classification is <i>Grand Cru Classé</i> and <i>Premier Grand Cru Classé</i>. So "Saint-Émilion Grand Cru" means good, but not famous château. Oak ageing adds cedar and spice and softens the tannins.`,
    decode: [
      ['black fruits', 'Plum, blackberry, black cherry. Merlot ripens to darker, richer fruit than Pinot.'],
      ['graphite', 'Pencil lead. A classic Bordeaux note, half mineral and half oak.'],
      ['rich structure', 'More body and alcohol: it feels heavier in the mouth.'],
      ['savoury finish', 'Less fruit at the end, more earth, herbs and meat.'],
    ],
    pairing: `Red with fish? The old rule is about the fish. The better rule: <b>pair the sauce, not the protein</b>. This is a rich southern curry with rice cooked in fat and roti to mop it up. A meaty fish like halibut in that sauce has the weight for a soft-tannin Merlot. A high-tannin red with oily fish can taste metallic, which is why it's Merlot and not Nebbiolo here.`,
    somm: `"Right-Bank Merlot on clay-limestone, so it's plush black fruit and graphite with softer tannins than Cabernet."`,
    remember: 'Right Bank = Merlot. St-Émilion "Grand Cru" is an area, not a rank.',
    climate: `Middling warmth and the most summer rain: that's the Atlantic. Merlot ripens early, a safe bet before the autumn rain arrives.`,
    layers: {
      grape: [2, 'Merlot gives the plum and black fruit, with softer tannin than Cabernet.'],
      region: [3, 'Right Bank clay and limestone are why it is Merlot in the first place, and the warm 2020 summer added ripeness.'],
      maker: [2, 'Organic farming and long oak ageing bring the graphite, cedar and savoury finish.'],
      vineyard: [1, 'It is the second wine: parcels not picked for the estate\'s main wine.'],
    },
  },
  {
    id: 'manoella', n: 6, glass: '#a8622c',
    name: 'Manoella 10 Years Old Tawny Port', vintage: 'NV',
    producer: 'Wine & Soul', region: 'Douro', sub: 'Pinhão valley', country: 'Portugal',
    course: 'Intense or Mild', dish: 'Durian or corn, tapioca sago, salted coconut',
    grapes: 'Field blend of 30+ old-vine varieties', style: 'Fortified, sweet, oxidative',
    abv: 20, s: { acidity: 3, tannin: 1, body: 4, sweetness: 5, alcohol: 5 },
    aromas: [['Dried fig', 'tertiary'], ['Dates / raisin', 'tertiary'], ['Toasted nuts', 'tertiary'], ['Caramel', 'tertiary'], ['Warm spice', 'secondary'], ['Red fruit (faint)', 'primary']],
    menu: 'A 10-Year-Old Tawny Port crafted from a field blend of over 30 indigenous old-vine varieties. Extended oak ageing reveals layers of dried fruits, toasted nuts and warm spice, balanced by silky texture, vibrant freshness and a long, elegant finish.',
    place: `Back to the Douro where the meal started, at Quinta da Manoella in the Pinhão valley, a family property for five generations. The same old-school mixed planting as glass one, but turned into something completely different.`,
    making: `<b>Fortified</b>: partway through fermentation, neutral grape spirit is added. The alcohol kills the yeast, so the leftover grape sugar stays in the wine. That's why Port is sweet <i>and</i> about 20% alcohol. <b>Tawny</b> then spends years in old casks (here chestnut) where slow oxygen contact turns it from purple to amber-brown and fruit into nuts and caramel. "10 Years Old" is a <i>style average</i> of a blend, not a vintage.`,
    decode: [
      ['dried fruits, toasted nuts', 'Tertiary aromas: they come from age and oxygen, not the grape.'],
      ['warm spice', 'Partly the alcohol, partly the wood.'],
      ['vibrant freshness', 'Acid keeps sweet wine from feeling syrupy.'],
      ['10-Year-Old', 'An average age of the blend. Vintage Port is a single year aged mostly in bottle and stays red.'],
    ],
    pairing: `The dessert rule: <b>the wine must be at least as sweet as the dessert</b>, or the wine tastes sour and thin. Tawny's nutty caramel bridges to toasted coconut and sago, and with durian its intensity can stand up to one of the loudest flavours there is.`,
    somm: `"A ten-year tawny from an old field blend, oxidatively aged in cask, so it's all dried fig, walnut and caramel, with enough acid to stay fresh."`,
    remember: 'Port = fortified mid-ferment. Tawny = cask-aged, amber, nutty.',
    climate: `The grid calls it intermediate, but down on the Pinhão valley floor it's much hotter (see the note). That heat gives the very ripe, sugary grapes Port needs.`,
    layers: {
      grape: [1, 'Thirty-plus varieties blended. After ten years in cask no single grape stands out.'],
      region: [3, 'Port can only come from the Douro and must be fortified. The local rules set the style.'],
      maker: [3, 'Fortifying it, then a decade in old chestnut casks, made the figs, nuts and caramel.'],
      vineyard: [1, 'Old vines at Quinta da Manoella add depth, but age covers most of it.'],
    },
  },
];

window.LAYERS = [
  ['grape', 'Grape', 'Sets the outline: colour, tannin, acid, signature flavours.'],
  ['region', 'Climate & region', 'Pushes it riper or leaner, and brings local rules and traditions.'],
  ['maker', 'Maker', 'Picks the style and the methods: yeast, oak, lees, bubbles, fortifying.'],
  ['vineyard', 'Vineyard & year', 'The fine print: one slope, vine age, that year\'s weather.'],
];
window.LAYER_WORDS = ['', 'Minor', 'Strong', 'Shapes it most'];

window.LESSONS = [
  {
    id: 'layers', title: 'What shapes a wine',
    body: `There's no fixed split, but somms think in layers, and each one narrows what the layer above allows:
      <ol><li><b>Grape</b> sets the outline. Pinot is pale wherever it grows, and Nebbiolo is always grippy. Blind tasters name the grape first.</li>
      <li><b>Climate & region</b> push it one way or the other. Heat means riper, darker and stronger, cool means leaner and tarter. Regions add rules: Port must be fortified, Barolo must age 38 months.</li>
      <li><b>The maker</b> decides inside those limits: picking, yeast, oak, lees, bubbles. You taste it in the winemaking aromas, the balance and the finish.</li>
      <li><b>Vineyard & year</b> are the fine detail: one slope against the next, old vines, a hot summer or a flood.</li></ol>
      Rule of thumb: in everyday wine, grape plus climate explains most of what's in the glass. The more you pay, the more you're paying for maker and vineyard.
      <div id="layers-demo"></div>`,
    try: 'Compare glasses 1 and 6: same region, same old mixed vineyards. The maker turned one into a light fizz and the other into a sweet 20% tawny.',
  },
  {
    id: 'structure', title: 'Five dials of structure',
    body: `Aromas get the attention, but structure is what you actually taste. A sommelier can call a grape blind largely from structure. There are five dials:
      <ul><li><b>Acidity</b> — how much your mouth waters. Tilt your head forward after sipping: drool means high acid.</li>
      <li><b>Tannin</b> — the drying, gripping feel on your gums and tongue, like over-steeped tea. Reds only, mostly.</li>
      <li><b>Body</b> — weight on the tongue. Skim milk (light) vs whole milk vs cream (full).</li>
      <li><b>Sweetness</b> — actual sugar. Fruity is not sweet. All five dinner wines here are dry. Only the Port is sweet.</li>
      <li><b>Alcohol</b> — warmth at the back of the throat. More alcohol also adds body.</li></ul>`,
    try: 'Compare glasses 3 and 4: similar colour, very different tannin.',
  },
  {
    id: 'tiers', title: 'Three tiers of aroma',
    body: `Every smell comes from one of three places, and naming the tier tells you how the wine was made:
      <ul><li><b>Primary</b> — from the grape: fruit, flowers, herbs. (Verdejo's fennel, Pinot's cherry.)</li>
      <li><b>Secondary</b> — from winemaking: yeast and lees (bread, cream), oak (vanilla, toast, cedar, spice).</li>
      <li><b>Tertiary</b> — from age and oxygen: nuts, dried fruit, leather, mushroom, tar.</li></ul>
      Tonight runs from almost all primary (glass 1) to almost all tertiary (glass 6).`,
    try: 'Smell glass 1 then glass 6. Same river, opposite ends of the scale.',
  },
  {
    id: 'climate', title: 'Climate writes the style',
    body: `Heat ripens grapes: more sugar (so more alcohol and body), less acid, darker fruit. Cool places give lighter, tarter wines with red fruit. Wine people measure it with <b>growing-season warmth</b>: the average temperature from April to October.
      <ul><li><b>Cool, 13–15 °C</b>: Pinot Noir, Riesling, sparkling. The Ahr.</li>
      <li><b>Intermediate, 15–17 °C</b>: Merlot, Chardonnay. Bordeaux.</li>
      <li><b>Warm, 17–19 °C</b>: Nebbiolo, Tempranillo. Piedmont.</li>
      <li><b>Hot, 19 °C and up</b>: Grenache, Port grapes. The Douro valley floor.</li></ul>
      Two more things matter: <b>rain</b> (too much brings rot, too little stresses vines) and the <b>day–night swing</b>. Hot days build sugar and cold nights preserve acid. Latitude, altitude, mountains and seas push all three around.
      <div id="climate-compare"></div>`,
    try: 'On the map, turn on Warmth, then tap around: Porto against the Douro, Bordeaux against Paris.',
  },
  {
    id: 'order', title: 'Why this order',
    body: `The pairing follows the classic order of service: <b>sparkling → white → light red → structured red → full red → sweet</b>. Each glass is a bit bigger than the last, so nothing gets drowned out by what came before. If you drank the Port first, the Pinot would taste thin and sour. The dishes rise along with the wines.`,
    try: 'Look at the "arc of the meal" charts below: body climbs and sweetness lands at the end.',
  },
  {
    id: 'pairing', title: 'Six pairing rules from tonight',
    body: `<ol><li><b>Acid with acid</b> — sour food needs a wine at least as sour (glass 2 with calamansi).</li>
      <li><b>Match weight</b> — light dish, light wine (glass 3 with clear broth).</li>
      <li><b>Tannin loves protein and fat</b> — (glass 4 with tongue).</li>
      <li><b>Pair the sauce, not the protein</b> — (glass 5 red with fish curry).</li>
      <li><b>Wine as sweet or sweeter than dessert</b> — (glass 6).</li>
      <li><b>Chilli hates alcohol and tannin</b> — both make heat burn more. Spicy food likes low-alcohol, fruity, or off-dry wines (glass 1).</li></ol>`,
    try: 'Take a bite, then a sip. Then sip without food. Notice what changes.',
  },
];

window.AROMAS = {
  'Fruit': ['Red berries', 'Cherry', 'Cranberry', 'Black fruit', 'Plum', 'Citrus', 'Green apple', 'Stone fruit', 'Dried fig', 'Dates / raisin'],
  'Floral & herbal': ['White flowers', 'Rose', 'Fennel / herbs', 'Mint', 'Tea'],
  'Earth & mineral': ['Earthy', 'Forest floor', 'Saline', 'Wet stone', 'Graphite', 'Tar'],
  'Winemaking & age': ['Yeasty', 'Creamy lees', 'Balsamic', 'Old oak (subtle)', 'Oak / cedar', 'Spice (oak)', 'Warm spice', 'Toasted nuts', 'Caramel', 'Savoury', 'Bitter almond'],
};

window.QUIZ = [
  { q: 'The UIVO came with a crown cap like a beer. Why?', a: ['It was bottled mid-fermentation (pét-nat)', 'It is cheap wine', 'It is meant to be drunk warm', 'Champagne corks are banned in Portugal'], c: 0,
    why: 'Pét-nats finish fermenting in the bottle. A crown cap holds the pressure, and many are never disgorged, which is why it looks a bit hazy.' },
  { q: 'What is a "field blend"?', a: ['Different varieties grown mixed together and fermented together', 'Wine blended in the vineyard by hand', 'Grapes from many regions', 'Red wine with water added'], c: 0,
    why: 'Old Douro plots mix dozens of varieties in one row. Glasses 1 and 6 are both field blends.' },
  { q: 'Which two wines grew on the same river?', a: ['Rueda and the Douro wines', 'Ahr and Piedmont', 'Saint-Émilion and Rueda', 'Ahr and Bordeaux'], c: 0,
    why: "Spain's Duero becomes Portugal's Douro. Rueda sits on its banks near Tordesillas." },
  { q: "Verdejo's signature finish is…", a: ['A gentle bitter-almond twist', 'Sweet honey', 'Vanilla from oak', 'Smoky bacon'], c: 0,
    why: 'The card even says "gentle bitterness". Learn it and you can spot Verdejo blind.' },
  { q: 'What does "Spätburgunder" mean?', a: ['Pinot Noir (literally "late Burgundian")', 'A late-harvest sweet wine', 'Sparkling Burgundy', 'A German grape unrelated to Pinot'], c: 0,
    why: 'Germany is the third-biggest Pinot Noir grower in the world.' },
  { q: 'Glass 4 (Nebbiolo) is pale. What does that tell you about tannin?', a: ['Nothing: Nebbiolo is pale but very tannic', 'It must be low tannin', 'It must be a rosé', 'It was watered down'], c: 0,
    why: 'Colour comes from pigment, tannin from skins and seeds. Nebbiolo has lots of tannin and little pigment.' },
  { q: 'Why does a tannic red work with beef tongue?', a: ['Tannin binds with protein and fat, so each softens the other', 'Red always goes with red meat', 'Tannin adds sweetness', 'It hides the texture'], c: 0,
    why: 'Fat and protein soak up tannin, so the wine feels smoother. The wine scrubs the fat off your palate.' },
  { q: '"Saint-Émilion Grand Cru" on a label means…', a: ['An appellation with stricter rules, not a ranking', 'One of the top ten châteaux', 'Premier Grand Cru Classé', 'Aged 10 years'], c: 0,
    why: 'The real ranking is Grand Cru Classé and Premier Grand Cru Classé. Plain "Grand Cru" is a step up from basic Saint-Émilion.' },
  { q: 'Why is Saint-Émilion mostly Merlot?', a: ['Right Bank clay and limestone suit Merlot', 'Cabernet is banned there', 'It is the hottest part of France', 'Merlot was invented there'], c: 0,
    why: 'Left Bank gravel warms up and drains well, which suits late-ripening Cabernet Sauvignon. Right Bank clay stays cool and suits Merlot.' },
  { q: 'How does Port end up sweet and strong?', a: ['Grape spirit stops fermentation, leaving sugar', 'Sugar is added at bottling', 'Grapes are dried first', 'It is distilled'], c: 0,
    why: 'Spirit kills the yeast midway, so leftover sugar stays and alcohol reaches about 20%.' },
  { q: 'What does "10 Years Old" mean on a tawny?', a: ['The average style age of a blend', 'Every drop is exactly 10 years old', 'It was bottled 10 years ago', 'It needs 10 more years'], c: 0,
    why: 'It is a blend matched to a 10-year house style. Vintage Port is a single year.' },
  { q: "Order of service: what's the logic?", a: ['Light to heavy, dry to sweet, so nothing is overshadowed', 'Cheapest to most expensive', 'Alphabetical by country', 'Oldest to youngest'], c: 0,
    why: "A big wine first makes a delicate one taste thin. That's why the Port comes last." },
  { q: 'Fruity means sweet. True?', a: ['False: fruit aroma and sugar are different things', 'True', 'Only for whites', 'Only for reds'], c: 0,
    why: 'Glasses 1–5 were all dry but full of fruit aromas. Sweetness is sugar you taste on the tip of your tongue.' },
  { q: 'Which aroma tier is "dried fig and walnut"?', a: ['Tertiary (age and oxygen)', 'Primary (grape)', 'Secondary (yeast)', 'None of these'], c: 0,
    why: 'Fruit turns dried and nutty with years in cask, the way glass 6 did.' },
];
