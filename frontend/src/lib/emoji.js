// Automatic product pictures: no images, API keys or downloads needed.
// First matching rule wins, so specific words come before general ones.
const RULES = [
  [/hair oil|baby oil/, '🧴'], [/shaving cream/, '🪒'], [/peanut butter|^peanuts/, '🥜'], [/roasted chana/, '🥜'],
  [/cream biscuit|biscuit|parle|good day|bourbon|oreo/, '🍪'],
  [/instant poha|instant upma|ready-to-eat|instant soup|soup/, '🍲'],
  [/electrical tape|^tape/, '📦'], [/water bottle/, '🚰'], [/baking|yeast|vanilla|custard|cocoa|cake mix|chocolate chips/, '🧁'],
  [/milk powder|buttermilk|^milk|curd|^cream/, '🥛'], [/paneer|cheese/, '🧀'], [/ghee|^butter|vanaspati/, '🧈'],
  [/\boil\b/, '🛢️'], [/basmati|^rice$/, '🍚'], [/poha|sabudana/, '🍚'], [/flour|atta|maida|besan|sooji|rava|dalia/, '🌾'],
  [/dal\b|rajma|chana|moong|vatana|peas|kabuli/, '🫘'],
  [/pickle/, '🥒'], [/ketchup/, '🍅'], [/sauce|vinegar/, '🍶'], [/mayonnaise/, '🥫'], [/jam$/, '🍓'], [/chocolate spread/, '🍫'],
  [/salt/, '🧂'], [/jaggery/, '🟤'], [/honey/, '🍯'], [/sugar/, '🍬'],
  [/turmeric|chilli|coriander|cumin|mustard seeds|masala|pepper|\bhing\b|cardamom|cloves|cinnamon|bay leaf|fenugreek|ajwain|fennel|kasuri/, '🌶️'],
  [/green tea|tea powder/, '🍵'], [/coffee/, '☕'], [/horlicks|bournvita|boost|drinking chocolate|glucose|soda|soft drink/, '🥤'],
  [/packaged water/, '💧'], [/juice/, '🧃'],
  [/chips|kurkure|cheetos/, '🍟'], [/popcorn/, '🍿'], [/bhujia|mixture|chivda|papad|fryums/, '🥨'],
  [/lollipop/, '🍭'], [/gems|eclairs|candy|jelly/, '🍬'], [/dairy milk|5 star|kitkat|munch|perk|chocolate/, '🍫'],
  [/maggi|yippee|noodles|pasta|macaroni|vermicelli/, '🍜'],
  [/dishwash|vim bar|scrub|cloth|mop/, '🧽'], [/detergent|laundry|washing soap|fabric/, '🧺'], [/freshener/, '🌸'],
  [/floor cleaner|glass cleaner|phenyl|toilet cleaner/, '🧴'], [/garbage/, '🗑️'], [/broom|dustpan/, '🧹'],
  [/bath soap|handwash|baby soap/, '🧼'], [/toothpaste|toothbrush/, '🪥'], [/razor/, '🪒'], [/comb/, '💈'],
  [/nail cutter|scissors/, '✂️'], [/cotton|ear buds/, '🤍'], [/sanitary/, '🩹'], [/tissue|toilet paper/, '🧻'],
  [/diaper|baby wipes|baby food/, '👶'], [/baby/, '🍼'],
  [/shampoo|conditioner|face wash|lotion|talcum|deodorant|mouthwash/, '🧴'],
  [/notebook/, '📓'], [/\bpen\b/, '🖊️'], [/pencil|eraser|sharpener/, '✏️'], [/ruler/, '📏'],
  [/marker|highlighter|sketch|crayons/, '🖍️'], [/glue|fevicol/, '🧴'], [/stapler|staple/, '📎'], [/a4 paper/, '📄'],
  [/matchbox|lighter/, '🔥'], [/candle/, '🕯️'], [/batter/, '🔋'], [/led bulb/, '💡'], [/thread/, '🧵'], [/safety pins/, '🧷'],
  [/rubber bands/, '⭕'], [/shoe/, '👞'], [/mosquito/, '🦟'], [/umbrella/, '☂️'], [/bucket/, '🪣'], [/mug/, '☕'],
  [/lunch box/, '🍱'], [/foil|cling film/, '🎞️'], [/plates/, '🍽️'], [/cups/, '🥤'], [/spoons/, '🥄'], [/zip lock/, '🛍️'],
];

const CATEGORY = [
  ['grains', '🌾'], ['pulses', '🫘'], ['oil', '🛢️'], ['spices', '🌶️'], ['sugar', '🍬'], ['dairy', '🥛'], ['tea', '🍵'],
  ['biscuits', '🍪'], ['chocolates', '🍫'], ['instant', '🍜'], ['pickles', '🥒'], ['baking', '🧁'], ['household', '🧽'],
  ['personal', '🧴'], ['baby', '🍼'], ['stationery', '✏️'],
];

const TINTS = ['#FFE380', '#A8E6A3', '#C9BBFF', '#FFC48A', '#FFB3B3', '#9EDCF0', '#F6D1F0'];

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function emojiFor(name = '', category = '') {
  const n = name.toLowerCase();
  const hit = RULES.find(([re]) => re.test(n));
  if (hit) return hit[1];
  const c = category.toLowerCase();
  return CATEGORY.find(([k]) => c.startsWith(k))?.[1] || '🛒';
}

export const tintFor = (category = '') => TINTS[hash(category) % TINTS.length];
