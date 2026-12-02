// The MORPH dictionary and word graph: common English words of four and five letters,
// grouped below by the letter patterns they share so that one-letter ladders are dense.
// Everything else in the game (validation, round building, solvability proofs) reads the
// graph built here; no word outside this list can ever be played or dealt.

const FOUR = `
able acid aged also area army atom aunt auto away axle axis baby back bake bald ball band bank bare
bark barn base bash bath bear beat beef been beer bell belt bend bent best bias bird bite blew blind
blob bloc blog blot blow blue blur boat bold bolt bomb bond bone bong book boom boot bore born boss
both bout bowl bulk bull bump bunch burn bury bush bust busy butt byte cafe cage cake calf call calm
came camp cane cape card care carp cart case cash cast cave cell cent chat chef chew chin chip chop
city clad clam clan clap claw clay clip club clue coal coat code coil coin cold colt comb come cone
cook cool cope copy cord core cork corn cost cozy crab crew crib crop crow cube cuff cult curb cure
curl cute dale dame damp dare dark darn dart dash data date dawn days dead deaf deal dean dear debt
deck deed deep deer deft deny desk dial dice died diet dime dine ding dirt dish disk dive dock does
doll dome done door dose dots dove down doze drag draw drip drop drum dual duck dude dull dumb dump
dune dusk dust duty each earl earn ears ease east easy eats echo edge edit else emit ends envy epic
even ever evil exam exit eyes face fact fade fail fair fake fame fare farm fast fate fear feat feed
feel feet fell felt fern fest feud file fill film find fine firs firm fish fist fits five fizz flag
flap flat flaw flea fled flex flip floe flop flow foam foil fold folk fond font food fool foot ford
fore fork form fort foul four free frog from fuel full fund funk furl fury fuse fuss gain gala gall
game gape gasp gate gave gaze gear gems gent gift gild girl give glad glam glen glib glow glue goal
goat goes gold golf gone good gore gown grab gram gray grid grim grin grip grit grow grub gulf gull
gust guys hack hail hair half hall halt hand hang hard harm harp hash hate haul have hawk haze head
heal heap hear heat heel held helm help herb herd hero hide high hike hill hint hire hiss hits hive
hoax hold hole holy home hone hood hoof hook hoop hope horn hose host hour howl huge hull hunt hurt
hush husk hymn icon idea idle inch info ink iron item jade jazz jeans jeep jest jets jobs join joke
jolt judo jump junk jury just keen keep kept kick kids kind king kiss kite knee knew knit knob knot
know lace lack lady laid lake lamb lame lamp land lane lap large lark lash last late lava lawn laws
lazy lead leaf leak lean leap left legs lend lens lent less liar lick lids life lift like limb lime
limp line link lion lips list live load loaf loan lock loft logo loin lone long look loom loop lord
lore lose loss lost lots loud love luck lump lung lure lurk lush lute mail main make male mall malt
mane many maps mare mark mars mash mask mass mast mate math maze meal mean meat meet melt memo mend
menu mere mesh mess mice mild milk mill mind mine mint mire miss mist mite mode mold mole molt monk
mood moon moor moss most moth move much mule muse mush must mute myth nail name nap navy near neat
neck need nest news next nice nick nine node none noon norm nose note noun nude numb oath obey odds
odor oils okay omen omit once ones only open oral orbit orch ord organ oval oven over owed owls owns
pace pack pact page paid pail pain pair pale palm pane pant park part pass past path pats pave pawn
pays peak pear peas peat peel peer pens pest pets pick pier pies pigs pile pill pine pink pins pint
pipe pity plan play plea plot plug plum plus poem poet poke pole poll pond pony pool poor pope pore
port pose post pots pour pout pray prey prim print prod prom prop prose prow pull pulp pump punt pure
push putt race rack raft rage raid rail rain rake ramp rang rank rant rape rare rash rate rats rave
rays read real reap rear reed reef reel rein rely rend rent rest rice rich ride rift rigs rime rind
ring riot ripe rise risk road roam roar robe rock rode role roll roof rook room root rope rose rosy
rote rots rout rude rugs ruin rule rump rung runs rush rust ruth sack safe sage said sail sale salt
same sand sane sang sank saps sari sash sass save says scan scar seal seam seat seed seek seem seen
seep self sell semi send sent sets sewn shad sham shed shim shin ship shoe shop shot show shut sick
side sigh sign silk sill silo sing sink sins sire site sits size skew skid skin skip slab slam slap
sled slew slim slip slit slot slow slug smug snap snow soak soap soar sock soda sofa soft soil sold
sole solo some song soon soot sore sort soul soup sour span spar sped spin spit spot stab star stay
stem step stew stir stop stub stud stun such suit sulk sum sung sunk sure surf swap sway swim tail
take tale talk tall tame tank tape taps tare tart task taxi teal team tear teas teen tell tend tent
term tern test text than that thaw them then they thin this thud thus tick tide tidy tied tier ties
tile till tilt time tint tiny tire toad toes toil told toll tomb tone tons took tool toot tops tore
torn toss tour town toys trap tray tree trek trim trio trip trot true tuba tube tuck tuft tug tuna
tune turf turn tusk twin twig ugly undo unit unto upon urge used user uses vain vale vans vary vase
vast veal vein vend vent verb very vest veto vial vice view vine visa void volt vote vows wade wage
wail wait wake walk wall wand want ward warm warn warp wars wart wary wash wasp wave wavy ways weak
wear webs weed week weep weld well went were west what when whip whir wide wife wild wile will wilt
wind wine wing wink wins wipe wire wise wish wisp with woke wolf womb wood wool word wore work worm
worn wrap wren yard yarn yawn year yell yoga yoke yolk your yowl zeal zero zest zinc zone zoom
`;

const FIVE = `
about above abuse actor acute admit adopt adore adorn adult after again agent agile agree ahead alarm
album alert alien align alike alive alley allow alloy alone aloud alpha altar alter amber amend ample
amuse angel angle angry ankle annex annoy antic anvil apart apple apply apron arbor ardor arena argue
arise armor aroma arose array arrow arson ashen aside askew aspen asset atlas atoll atone audio audit
avail avert avoid awake award aware awash awful awoke axiom azure bacon badge badly bagel baggy baker
balmy banal banjo barge baron basal basic basil basin basis bask batch bathe baton batty bawdy bayou
beach beady beam bean bear beard beast beech began beget begin begun beige being belch belle belly below
bench beret berry berth beset best bevel beware bezel bible bicep bidet bigot bijou biker bilge billy
bingo biome biped birch birth bison bitch bitty blab black blade blame bland blank blare blast blaze
bleak bleat bleed bleep blend bless blimp blind blink bliss blitz bloat block blood bloom blot blues
bluff blunt blurt blush board boast bobby bogey boggy bogus boil bola bold bole boll bolt bomb bond
bone bong bonny bonus bony booby book boom boon boor boost boot booth booze borax bore born boron bosom
boss both bother bottle bottom bough bound bowed bowel bower bowl boxer brace brad brag braid brain
brake brand brash brass brave bravo brawl brawn bread break breed breve brew briar bribe brick bride
brief brine bring brink briny brisk broad broil broke brood brook broom broth brown brow bruise brume
brunt brush brute bubbly buck budge buff bugle build built bulb bulk bulky bull bully bunch bunk bunny
bunt buoy burden bureau burgh burl burly burn burp burr burst bury bush busk buss bust busy butch butte
buxom buyer bylaw byre byte cabal cabby cabin cable cacao cache cacti caddy cadet cadre cage cagey cairn
cajole cake calix calk call calm calve camel cameo camp canal candy cane caner canid canna canny canon
canto canyon caper capon carat card care cargo caries carina carnage carnal carob carol carom carpal
carpel carpet carry cart carte carve casa cascade case cash casino cask casque cast caste castle casual
catch cater catfish cation catkin catnap catnip catsup cattle catty catwalk caucus caudal caught caul
caulk causal cause caution cave caveat cavern caviar cavil cavity cavort cayenne cayman cease cedar
celery cell cellar cellist cello celt cement censer censor census cent centaur central centre century
cereal cerise certain certify cervix cess chafe chain chair chalk champ chant chaos chard chare charm
chart chase chasm cheap cheat check cheek cheer cheese chess chest chewy chick chide chief child chill
chime chimp china chine chink chino chip chirp chisel chit chitin chiton chits chive choice choir choke
choline chomp choose chooser choosy chop chord chore chorus chose chosen chow chowder chunk churn chute
cider cigar cinch cinder cinema cipher circa circle circus cirrus cistern citadel cite citizen city
civic civil clack clad claim clam clamber clamor clamp clan clang clank clap claque clare clarify clarion
light night right sight tight fight might eight snake shake flake brake stake awake quake drake scale
shale stale whale flame frame blame shame plane crane shape grape drape share stare glare flare scare
spare shark spark stark charm alarm swarm flash slash crash trash brash clash smash stash blast coast
toast roast boast least beast yeast feast plate slate grate crate state skate brave grave shave slave
drawn prawn spawn beach teach reach peach leach bread tread dread stead plead break steak sneak creak
freak bleak speak tweak wreak steal steam dream cream gleam clean glean clear spear smear shear tease
lease cease wheat cheat treat great bleat pleat sweat weave leave heave speed bleed breed creed greed
steed tweed freed creek sleek cheek steel wheel kneel green queen sheen preen sheep sleep sweep creep
steep bleep cheep cheer sheer steer sneer queer sweet sheet fleet greet theft cleft weigh neigh reign
feign deign stein their heist seize field wield yield shelf shell smell spell swell dwell whelm whelp
dwelt delve ember bench wench blend spend trend dense tense sense spent scent slept crept river liver
giver water later cater paper caper taper tiger sober cover hover mover rover wider cider miner liner
diner finer baker maker taker rider elder other utter outer inner under super hyper layer payer sayer
mayor prior major minor tutor motor rotor vigor rigor humor tumor rumor armor valor favor savor labor
arbor error chest crest wrest guest quest fetch teeth price slice spice twice slide glide pride bride
knife drift swift spike smile while skill drill grill quilt crime grime prime crimp blimp shine twine
bring sting swing thing cling fling sling wring blink drink think stink flint glint print stint strip
spire swirl twirl squirm skirt flirt shirt swish frisk brisk whisk bliss twist wrist white spite smite
unite quite drive olive alive shoal groan board hoard float gloat bloat globe probe block clock flock
shock stock crock smock abode erode aloft spoil broil groin smoke broke stoke spoke scold stole whole
troll droll gnome stone phone clone drone prone shone atone alone ozone wrong among along thong prong
blood flood stood brood brook crook shook stool drool bloom groom broom spoon swoon croon swoop troop
sloop stoop droop floor shoot scoot slope grope chord sword shore store score spore snore swore adore
stork storm thorn scorn shorn sworn acorn short snort sport abort close those chose prose goose loose
moose ghost cloth broth froth sloth proud cloud ghoul wound bound found hound mound pound round sound
flour scour house mouse louse douse souse shout spout stout trout scout snout clout flout stove above
glove shove clove grove prove trove scowl growl prowl grown brown crown drown frown clown pluck truck
stuck cluck chuck bluff scuff stuff gruff snuff fluff fluke skull stump clump plump thump trump slump
grump flung clung slung wrung stung swung young chunk drunk skunk spunk trunk flunk plunk blunt stunt
grunt shunt blurb azure churn spurn spurt blurt abuse amuse brush crush flush plush slush crust trust
daddy daily dairy daisy dale dally dame damp dance dandy dare dark darn dart dash data date datum daub
daunt dawn daze dazed dazzle deacon dead deaf deal dean dear dearth death debacle debar debark debase
debate debit debris debt debug debut decade decay decease deceit deceive decent decide deck declare
eager eagle earl early earn earth easel east easy eater eaten eatery eating ebbed ebbing ebony ebook
`;

function parseWords(block, length) {
  const out = [];
  const seen = new Set();
  for (const raw of block.split(/\s+/)) {
    const w = raw.trim().toUpperCase();
    if (w.length === length && /^[A-Z]+$/.test(w) && !seen.has(w)) {
      seen.add(w);
      out.push(w);
    }
  }
  return out;
}

export const WORDS4 = parseWords(FOUR, 4);
export const WORDS5 = parseWords(FIVE, 5);
export const DICTIONARY = new Set([...WORDS4, ...WORDS5]);

/** Words of one length, in dictionary order. */
export function wordsOfLength(length) {
  return length === 4 ? WORDS4 : WORDS5;
}

/** True when `word` is a playable dictionary word. */
export function inDictionary(word) {
  return DICTIONARY.has(word);
}

/** Every dictionary word one letter away from `word`, in dictionary order. */
export function morphNeighbors(word) {
  const out = [];
  for (const other of wordsOfLength(word.length)) {
    if (other === word) continue;
    let diff = 0;
    for (let i = 0; i < word.length; i++) {
      if (word[i] !== other[i]) diff++;
      if (diff > 1) break;
    }
    if (diff === 1) out.push(other);
  }
  return out;
}

const neighborCache = new Map();

/** morphNeighbors with a cache: the graph is fixed for the whole session. */
export function neighborsOf(word) {
  let hit = neighborCache.get(word);
  if (!hit) {
    hit = morphNeighbors(word);
    neighborCache.set(word, hit);
  }
  return hit;
}

/**
 * Shortest one-letter ladder from `start` to `target` (both included), or null when the
 * graph has no path. Breadth-first over the dictionary graph, so the length is the par.
 */
export function findLadder(start, target) {
  if (start === target) return [start];
  const prev = new Map([[start, null]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const word = queue[head];
    for (const next of neighborsOf(word)) {
      if (prev.has(next)) continue;
      prev.set(next, word);
      if (next === target) {
        const path = [target];
        let at = word;
        while (at !== null) {
          path.push(at);
          at = prev.get(at);
        }
        return path.reverse();
      }
      queue.push(next);
    }
  }
  return null;
}

/** BFS distance (moves) from `start` to every reachable word of the same length. */
export function ladderDistances(start) {
  const dist = new Map([[start, 0]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const word = queue[head];
    const d = dist.get(word);
    for (const next of neighborsOf(word)) {
      if (!dist.has(next)) {
        dist.set(next, d + 1);
        queue.push(next);
      }
    }
  }
  return dist;
}
