const APP_VERSION = 'V2.52';
const ROOT_STORE_KEY = 'puppy_step_village_v3';
const STEP_TO_KM = 0.00072;
const STEP_TO_KCAL = 0.036;

const TABS = [
  { id: 'home', icon: '🌿', label: '冒險' },
  { id: 'achievements', icon: '🏆', label: '成就' },
  { id: 'pk', icon: '🤝', label: '互動' },
  { id: 'shop', icon: '🛍️', label: '商城' },
  { id: 'collection', icon: '💖', label: '收藏' },
  { id: 'settings', icon: '⚙️', label: '設定' }
];

// 5x Expanded Map: 5 Regions × 6 Checkpoints = 30 Stops (0 -> 1,500,000 steps!)
const REGIONS = [
  {
    id: 0, name: '草原篇', icon: '🌼',
    stops: [
      { steps: 0, icon: '🏠', name: '小狗窩起點' },
      { steps: 5000, icon: '🌼', name: '向陽草地' },
      { steps: 12000, icon: '🦋', name: '蝴蝶花圃' },
      { steps: 22000, icon: '🧺', name: '野餐大草原' },
      { steps: 35000, icon: '🌻', name: '向日葵迷宮' },
      { steps: 50000, icon: '🌉', name: '微風木橋' }
    ]
  },
  {
    id: 1, name: '森谷篇', icon: '🍄',
    stops: [
      { steps: 75000, icon: '💧', name: '小雛菊溪畔' },
      { steps: 100000, icon: '🍄', name: '蘑菇森林' },
      { steps: 130000, icon: '🦌', name: '精靈鹿徑' },
      { steps: 165000, icon: '🌊', name: '翠綠瀑布' },
      { steps: 200000, icon: '♨️', name: '暖暖溫泉谷' },
      { steps: 240000, icon: '🌳', name: '千年世界樹' }
    ]
  },
  {
    id: 2, name: '雪茶篇', icon: '🍵',
    stops: [
      { steps: 285000, icon: '🍵', name: '雲端茶園' },
      { steps: 330000, icon: '⛩️', name: '紅葉鳥居' },
      { steps: 380000, icon: '🎋', name: '幽靜竹海' },
      { steps: 430000, icon: '❄️', name: '初雪山道' },
      { steps: 480000, icon: '⛄', name: '雪人小村' },
      { steps: 530000, icon: '🏔️', name: '冰晶峰頂' }
    ]
  },
  {
    id: 3, name: '天空篇', icon: '🏰',
    stops: [
      { steps: 590000, icon: '☁️', name: '綿綿雲海' },
      { steps: 650000, icon: '🌈', name: '彩虹浮橋' },
      { steps: 715000, icon: '🎈', name: '風車空島' },
      { steps: 780000, icon: '🔔', name: '鐘鳴神殿' },
      { steps: 845000, icon: '🕊️', name: '白羽聖廊' },
      { steps: 910000, icon: '🏰', name: '星輝天空城' }
    ]
  },
  {
    id: 4, name: '奇幻篇', icon: '🌌',
    stops: [
      { steps: 990000, icon: '🔥', name: '炎龍峽谷' },
      { steps: 1080000, icon: '💎', name: '百萬水晶洞' },
      { steps: 1180000, icon: '🔮', name: '占星高塔' },
      { steps: 1280000, icon: '🌙', name: '銀月沙海' },
      { steps: 1390000, icon: '☄️', name: '彗星迴廊' },
      { steps: 1500000, icon: '👑', name: '星界王座' }
    ]
  }
];
const ALL_STOPS = REGIONS.flatMap(r => r.stops);
const BASE_KINGDOM_MAX = ALL_STOPS[ALL_STOPS.length - 1].steps; // 1,500,000


const BADGE_ITEMS = [
  { id: 'badge_2027_taipei101', name: '2027 新年限定紀念徽章', price: 0, exclusive: true, tag: '2027 登入限定', tagCls: 'bg-goldLight text-[#9E5B08] border border-gold/70', desc: '以台北 101 璀璨跨年煙火為背景、中央鑲嵌金色 2027 的精雕紀念徽章，專屬頒發給在 2027 年度登入步步小狗村的散步旅人！' },
  { id: 'badge_chosen_dog', name: '天選之狗・奇蹟徽章', price: 0, exclusive: true, tag: '1% 奇蹟限定', tagCls: 'bg-royalLight text-royal border border-royal/40', desc: '戴上王者金冠與星空披風、迎來黃金橡果雨的傳說奇蹟徽章，唯有在每日小任務寶箱抽中 1%（8,800 🌰）大獎的天選之狗才能擁有！' },
  { id: 'badge_intimacy_ahq', name: '阿Q・永遠的小寶貝', price: 0, exclusive: true, tag: '榮譽滿級限定', tagCls: 'bg-peachLight text-berry border border-peach/60', desc: '陪伴榮譽小寶貝「貴賓阿Q」散步達 300,000 步滿級親密度解鎖！調皮吐舌的小阿Q永遠是你最貼心的散步夥伴。' },
  { id: 'badge_intimacy_yoyo', name: 'Yoyo・永遠的小寶貝', price: 0, exclusive: true, tag: '榮譽滿級限定', tagCls: 'bg-peachLight text-berry border border-peach/60', desc: '陪伴榮譽小寶貝「柴犬Yoyo」散步達 300,000 步滿級親密度解鎖！戴著荷葉花朵領圈溫柔微笑的Yoyo永遠陪你同行。' },
  { id: 'badge_intimacy_duoduo', name: '多多・永遠的小妹妹', price: 0, exclusive: true, tag: '榮譽滿級限定', tagCls: 'bg-peachLight text-berry border border-peach/60', desc: '陪伴榮譽小寶貝「小杜賓多多」散步達 300,000 步滿級親密度解鎖！戴著寶石皇冠與金線星空紅披風、有著招牌大立耳與小短尾的多多，永遠是最疼愛的小妹妹。' },
  { id: 'badge_ahq_yoyo', name: '阿Q＆Yoyo 牽手紀念章', price: 6800, tag: '情侶限定', tagCls: 'bg-peachLight text-berry border border-peach/60', desc: '刻著貴賓阿Q與柴犬Yoyo並肩微笑的愛心琺瑯章，紀念兩個人與毛孩一起走過的每一段溫柔日子。' },
  { id: 'badge_sakura', name: '春日櫻花鳥居徽章', price: 5600, tag: '風景收藏', tagCls: 'bg-[#FDECEF] text-[#B84A6A]', desc: '微風吹落粉紅花瓣，戴著紅圍巾的小狗走過木造鳥居，把春天散步最柔軟的風景別在收藏櫃裡。' },
  { id: 'badge_camping', name: '星空帳篷露營布章', price: 5800, tag: '刺繡款', tagCls: 'bg-royalLight text-royal', desc: '精緻刺繡邊框的夜空小帳篷，陪著睡著的小狗在星星與營燈下做個甜美的散步夢。' },
  { id: 'badge_coffee', name: '晨光拿鐵可頌徽章', price: 5200, tag: '日常療癒', tagCls: 'bg-goldLight text-[#9E6E0C]', desc: '熱呼呼肉球拉花拿鐵配酥脆可頌，獻給喜歡早起散步、順便買份早餐的每個悠閒早晨。' },
  { id: 'badge_acorn', name: '秋日豐收橡果徽章', price: 5400, tag: '紀念章', tagCls: 'bg-[#FFF0E0] text-[#B8611B]', desc: '小金毛緊緊抱著發亮大橡果，周圍飄著暖橘色楓葉，記錄你們一步一腳印存下的成就。' },
  { id: 'badge_rainbow_paw', name: '彩虹雲朵肉球徽章', price: 6000, tag: '榮譽章', tagCls: 'bg-skySoft text-[#316883]', desc: '粉嫩小肉球落在軟綿綿雲朵上，迎接著彩虹與小雛菊，雨過天晴的日子最適合出門走走。' },
  { id: 'badge_corgi_picnic', name: '柯基春日野餐徽章', price: 5500, tag: '日常療癒', tagCls: 'bg-goldLight text-[#9E6E0C]', desc: '粉紅格紋野餐墊配新鮮草莓與冰檸檬水，短腿柯基笑咪咪邀請你們一起在草地偷閒。' },
  { id: 'badge_umbrella_walk', name: '雨天小黃傘散步章', price: 5800, tag: '風景收藏', tagCls: 'bg-skySoft text-[#316883]', desc: '立體刺繡邊框的小黃雨衣狗狗，撐著小傘踩水窪，就算下雨天也擋不住散步的好心情。' },
  { id: 'badge_world_passport', name: '環球護照印章徽章', price: 6500, tag: '長征紀念', tagCls: 'bg-sageLight text-sageDark', desc: '薄荷綠狗狗小護照貼滿櫻花、紙飛機與肉球戳章，獻給立志走遍世界地圖的散步旅人。' },
  { id: 'badge_couple_moon', name: '雙犬望月愛心徽章', price: 7200, tag: '情侶限定', tagCls: 'bg-peachLight text-berry border border-peach/60', desc: '金色愛心框裡兩隻毛茸茸小狗並肩坐在山坡上看著滿月，靜靜陪伴就是最甜的日常。' }
];

// World Tour Regions (Long-march: 450k - 600k steps per region ≈ 1.5 - 2 months each, infinite loop!)
const WORLD_TOUR_REGIONS = [
  {
    id: 'wt_kyoto', idx: 0, name: '京都櫻花步道', shortName: '京都櫻花', icon: '🌸',
    offset: 0, length: 450000,
    cardBg: 'linear-gradient(135deg, #FFF5F8 0%, #FFFFFF 60%, #FDE8F0 100%)',
    heroOverlay: 'linear-gradient(to top, rgba(255,244,248,0.95), rgba(255,244,248,0.08), rgba(255,244,248,0.22))',
    pillCls: 'bg-[#FDE8F0] text-[#A84463]',
    postcardTitle: '京都・櫻花石板路明信片',
    postcardDesc: '走過 45 萬步的春日長征，在滿開的粉紅櫻花樹下聽見微風吹過木造鳥居的聲音。',
    stops: [
      { delta: 0, icon: '🌸', name: '哲學之道入口' },
      { delta: 90000, icon: '🍡', name: '花見茶屋小歇' },
      { delta: 180000, icon: '⛩️', name: '朱紅小鳥居' },
      { delta: 270000, icon: '🏮', name: '石燈籠櫻花巷' },
      { delta: 360000, icon: '🌉', name: '鴨川微風跳石' },
      { delta: 450000, icon: '🏯', name: '櫻雪五重塔' }
    ]
  },
  {
    id: 'wt_hanriver', idx: 1, name: '韓國漢江公園', shortName: '漢江公園', icon: '🌇',
    offset: 450000, length: 500000,
    cardBg: 'linear-gradient(135deg, #FFF4EC 0%, #FFFFFF 55%, #F2ECFA 100%)',
    heroOverlay: 'linear-gradient(to top, rgba(255,244,236,0.95), rgba(242,236,250,0.08), rgba(255,244,236,0.22))',
    pillCls: 'bg-[#F2ECFA] text-[#6B5CA5]',
    postcardTitle: '首爾・漢江暮色野餐明信片',
    postcardDesc: '晚霞把江面染成溫柔的蜜桃薰衣草色，鋪開野餐墊吹著微風，和喜歡的人慢慢散步。',
    stops: [
      { delta: 0, icon: '🚲', name: '汝矣島自行車道' },
      { delta: 100000, icon: '🧺', name: '草地野餐墊區' },
      { delta: 200000, icon: '🍜', name: '漢江拉麵小站' },
      { delta: 300000, icon: '✨', name: '仙女燈串草坪' },
      { delta: 400000, icon: '🌉', name: '彩虹大橋畔' },
      { delta: 500000, icon: '🌇', name: '夕陽展望平台' }
    ]
  },
  {
    id: 'wt_hokkaido', idx: 2, name: '北海道雪地', shortName: '北海道雪地', icon: '❄️',
    offset: 950000, length: 550000,
    cardBg: 'linear-gradient(135deg, #F0F8FC 0%, #FFFFFF 55%, #E3F0F8 100%)',
    heroOverlay: 'linear-gradient(to top, rgba(240,248,252,0.95), rgba(240,248,252,0.08), rgba(227,240,248,0.25))',
    pillCls: 'bg-[#E3F0F8] text-[#2F6482]',
    postcardTitle: '北海道・雪國小木屋明信片',
    postcardDesc: '在軟綿綿的粉雪山丘留下兩串小腳印，遠方的小木屋亮著暖黃燈光等著你們回家。',
    stops: [
      { delta: 0, icon: '🌲', name: '白雪松林入口' },
      { delta: 110000, icon: '📮', name: '紅色雪地郵筒' },
      { delta: 220000, icon: '⛄', name: '小狗雪人廣場' },
      { delta: 330000, icon: '🧣', name: '暖呼呼圍巾道' },
      { delta: 440000, icon: '❄️', name: '星光冰湖畔' },
      { delta: 550000, icon: '🏡', name: '煙囪小木屋' }
    ]
  },
  {
    id: 'wt_beach', idx: 3, name: '海島沙灘', shortName: '海島沙灘', icon: '🏝️',
    offset: 1500000, length: 600000,
    cardBg: 'linear-gradient(135deg, #E8F8F7 0%, #FFFFFF 55%, #FFF7E5 100%)',
    heroOverlay: 'linear-gradient(to top, rgba(255,249,235,0.94), rgba(232,248,247,0.08), rgba(232,248,247,0.2))',
    pillCls: 'bg-[#E1F5F3] text-[#237A74]',
    postcardTitle: '海島・碧海白沙木棧道明信片',
    postcardDesc: '浪花輕輕拍打奶白細沙，椰子樹在海風裡搖曳，為一整趟環遊世界長征畫下燦爛句點。',
    stops: [
      { delta: 0, icon: '🐚', name: '貝殼白沙灣' },
      { delta: 120000, icon: '🌴', name: '椰林搖曳小徑' },
      { delta: 240000, icon: '🏖️', name: '條紋陽傘休憩站' },
      { delta: 360000, icon: '🍹', name: '木棧道果汁吧' },
      { delta: 480000, icon: '🌊', name: '翡翠海浪礁石' },
      { delta: 600000, icon: '🏝️', name: '環球終點燈塔' }
    ]
  }
];
const WORLD_TOUR_LAP_STEPS = 2100000; // 450k + 500k + 550k + 600k

const COOP_WEEKLY_STAGES = [
  { id: 's1', target: 100000, reward: 2000, icon: '🥉', label: '10萬步' },
  { id: 's2', target: 125000, reward: 1500, icon: '🥈', label: '12.5萬步' },
  { id: 's3', target: 150000, reward: 1500, icon: '🥇', label: '15萬步' }
];
const COOP_WEEKLY_TARGET = COOP_WEEKLY_STAGES[COOP_WEEKLY_STAGES.length - 1].target;
const PK_WEEKLY_WINNER_REWARD = 1000;
const PK_WEEKLY_RUNNERUP_REWARD = 800;
const CHEER_DAILY_SEND_CAP = 3;
const CHEER_SEND_REWARD_ACORNS = 10;
const CHEER_DAILY_REWARD_CAP = 3;
const CHEER_REWARD_ACORNS = 10;

// V2.51: Streak Shield, Weekend 3x & Taiwan National Holiday 8x Bonus
const STREAK_SHIELD_PRICE = 250;
const WEEKEND_COIN_MULTIPLIER = 3;
const HOLIDAY_COIN_MULTIPLIER = 8;
const TAIWAN_CALENDAR_CDN_URL = year => `https://cdn.jsdelivr.net/gh/ruyut/TaiwanCalendar/data/${year}.json`;
const TAIWAN_CALENDAR_FALLBACK_URL = year => `https://raw.githubusercontent.com/ruyut/TaiwanCalendar/master/data/${year}.json`;
// 離線或隔年資料尚未公布時的固定國定假日備援（農曆節日與連假補假由 TaiwanCalendar 每年自動同步）
const TAIWAN_FIXED_HOLIDAYS = {
  '01-01': '開國紀念日',
  '02-28': '和平紀念日',
  '04-04': '兒童節',
  '05-01': '勞動節',
  '09-28': '教師節',
  '10-10': '國慶日',
  '10-25': '臺灣光復節',
  '12-25': '行憲紀念日'
};

// V2.50: Daily Mini-Quests Pool (自由增減或修改這裡即可調整每日任務！)
// tier: 'easy' | 'medium' | 'goal'（每天會從三個級距各抽 1 個，共 3 個小任務）
const DAILY_QUEST_POOL = [
  { id: 'dq_steps_2000', tier: 'easy', icon: '🐾', title: '輕鬆暖身走一走', desc: '今日步數達到 2,000 步', metric: 'todaySteps', target: 2000 },
  { id: 'dq_cheer_1', tier: 'easy', icon: '💌', title: '給夥伴一個愛的打氣', desc: '今日在互動頁送出 1 次汪汪打氣', metric: 'todayCheersSent', target: 1 },
  { id: 'dq_pet_3', tier: 'easy', icon: '🤍', title: '摸摸小狗撒嬌時間', desc: '今日在首頁摸摸小狗 3 次', metric: 'todayPets', target: 3 },
  { id: 'dq_steps_5000', tier: 'medium', icon: '🌿', title: '半日散步元氣滿分', desc: '今日步數達到 5,000 步', metric: 'todaySteps', target: 5000 },
  { id: 'dq_steps_6500', tier: 'medium', icon: '🌻', title: '陽光午後健走趣', desc: '今日步數達到 6,500 步', metric: 'todaySteps', target: 6500 },
  { id: 'dq_cheer_3', tier: 'medium', icon: '📣', title: '今日專屬啦啦隊長', desc: '今日送滿 3 次汪汪打氣', metric: 'todayCheersSent', target: 3 },
  { id: 'dq_goal_hit', tier: 'goal', icon: '🎯', title: '達成個人每日目標', desc: '今日完成設定的每日步數目標', metric: 'todayGoalHit', target: 1 },
  { id: 'dq_steps_8000', tier: 'goal', icon: '⭐', title: '健康八千步達陣', desc: '今日步數達到 8,000 步', metric: 'todaySteps', target: 8000 },
  { id: 'dq_steps_10000', tier: 'goal', icon: '🔥', title: '萬步小英雄挑戰', desc: '今日步數達到 10,000 步', metric: 'todaySteps', target: 10000 }
];

// V2.50: Daily Quest Treasure Chest Rewards (Total prob = 1.00; 1% Jackpot = 8,800 acorns + 天選之狗)
const DAILY_CHEST_REWARDS = [
  { tier: 'jackpot', prob: 0.01, coins: 8800, icon: '👑', label: '1% 傳說大獎・天選之狗' },
  { tier: 'super',   prob: 0.04, coins: 888,  icon: '💎', label: '超級幸運大寶箱' },
  { tier: 'great',   prob: 0.10, coins: 300,  icon: '🌟', label: '閃亮亮大寶箱' },
  { tier: 'good',    prob: 0.25, coins: 150,  icon: '✨', label: '豐盛橡果袋' },
  { tier: 'normal',  prob: 0.60, coins: 80,   icon: '🌰', label: '散步小寶箱' }
];

// V2.50: Tiered Dog Intimacy Targets (按稀有度等級區分，未來若要客製特定狗狗可直接寫在 DOG_INTIMACY_OVERRIDES)
const DOG_INTIMACY_TIERS = {
  free:    20000,  // 🍓 我行我素（最普通，最容易滿級）
  soft:    35000,  // ☁️ 迷糊軟糖
  curious: 50000,  // 🍊 好奇寶寶
  good:    75000,  // 🎀 乖寶寶
  model:   100000, // 🌟 模範生
  monitor: 150000, // 👑 小小班長
  honor:   300000  // 💖 榮譽小寶貝（阿Q / Yoyo，最珍貴、需要最多陪伴）
};
const DOG_INTIMACY_OVERRIDES = {
  // 範例：ah_q: 300000
};
const HONOR_DOG_BADGE_MAP = {
  ah_q: 'badge_intimacy_ahq',
  yoyo: 'badge_intimacy_yoyo',
  minpin: 'badge_intimacy_duoduo'
};
const CHEER_STICKERS = [
  { type: 'frisbee', emoji: '🥏', label: '丟飛盤', msg: '丟了一個超遠飛盤給你，快來追～' },
  { type: 'pat', emoji: '🤍', label: '摸摸頭', msg: '隔空給你一個軟綿綿的摸摸頭！' },
  { type: 'treat', emoji: '🍖', label: '給肉乾', msg: '偷偷塞了一塊香噴噴肉乾給你吃～' },
  { type: 'hug', emoji: '💪', label: '抱抱加油', msg: '抱抱你！今天也要一起開心散步！' }
];

const RARITY_ORDER = { honor: 7, monitor: 6, model: 5, good: 4, curious: 3, soft: 2, free: 1 };
const DOG_BADGE_STYLES = {
  honor:   { label: '💖 榮譽小寶貝', cls: 'bg-peachLight text-berry border border-peach/60' },
  monitor: { label: '👑 小小班長',   cls: 'bg-goldLight text-[#9E6E0C]' },
  model:   { label: '🌟 模範生',     cls: 'bg-royalLight text-royal' },
  good:    { label: '🎀 乖寶寶',     cls: 'bg-[#FDECEF] text-[#B84A6A]' },
  curious: { label: '🍊 好奇寶寶',   cls: 'bg-[#FFF0E0] text-[#B8611B]' },
  soft:    { label: '☁️ 迷糊軟糖',   cls: 'bg-skySoft text-[#316883]' },
  free:    { label: '🍓 我行我素',   cls: 'bg-[#F0EBE4] text-cocoaSoft' }
};

// Shop: Cute Doodle Dog Breeds (Kindergarten Sticker Classification!)
const SHOP_ITEMS = [
  // 💖 榮譽小寶貝 (Exclusive: 阿Q, Yoyo & 小杜賓多多)
  { id: 'ah_q', group: 'small', breed: '貴賓阿Q', badge: 'honor', tier: '', rank: 0, name: '貴賓阿Q·鋪棉小背心', price: 1102, desc: '穿著米灰色鋪棉小背心、調皮舔著鼻子的雲朵毛小阿Q，專屬榮譽小寶貝！' },
  { id: 'yoyo', group: 'medium', breed: '柴犬Yoyo', badge: 'honor', tier: '', rank: 1, name: '柴犬Yoyo·荷葉花朵領圈', price: 1102, desc: '戴著奶油白緞面荷葉邊花朵頸圈與淡藍蝴蝶結、溫柔微笑的氣質淑女赤柴Yoyo！' },
  { id: 'minpin', group: 'small', breed: '小杜賓多多', badge: 'honor', tier: '', rank: 2, name: '小杜賓多多·金鈴紅結項圈', price: 1102, desc: '有著招牌大立耳、暖紅棕亮毛與可愛小短尾，戴著黃色金鈴鐺與小紅蝴蝶結，最疼愛的小妹妹多多！' },

  // 👑 小小班長 (S Tier)
  { id: 'border_collie', group: 'large', breed: '邊境牧羊犬', badge: 'monitor', tier: 'S', rank: 1, name: '邊境牧羊犬·雛菊項圈', price: 1098, desc: '智商第1名！黑白經典毛色戴著小雛菊花圈，聰明伶俐' },
  { id: 'poodle', group: 'small', breed: '貴賓犬', badge: 'monitor', tier: 'S', rank: 2, name: '貴賓犬·粉紅蝴蝶結', price: 1076, desc: '捲捲杏棕色泰迪毛配上粉紅蝴蝶結，聰明又俏皮' },
  { id: 'white_poodle', group: 'small', breed: '小貴賓（白）', badge: 'monitor', tier: 'S', rank: 2, name: '小貴賓（白色）·蜜桃髮夾', price: 1076, desc: '像雲朵一樣的純白迷你貴賓，頭戴蜜桃小蝴蝶結' },
  { id: 'standard_poodle', group: 'large', breed: '大貴賓', badge: 'monitor', tier: 'S', rank: 2, name: '大貴賓·天空藍緞帶', price: 1087, desc: '修剪出可愛球球造型的優雅奶油白大貴賓' },
  { id: 'gsd', group: 'large', breed: '德國牧羊犬', badge: 'monitor', tier: 'S', rank: 3, name: '德國牧羊犬·橄欖綠領巾', price: 1066, desc: '聰明忠誠的黑背牧羊犬，戴上橄欖綠領巾陪你探險' },
  { id: 'classic_golden', group: 'large', breed: '黃金獵犬', badge: 'monitor', tier: 'S', rank: 4, name: '小金毛（黃金獵犬）', price: 0, desc: '暖呼呼奶油黃垂耳小狗，搖著尾巴陪你出門' },
  { id: 'doberman', group: 'large', breed: '杜賓犬', badge: 'monitor', tier: 'S', rank: 5, name: '杜賓犬·乾燥玫瑰圍巾', price: 1055, desc: '俐落修長的黑褐杜賓，配上溫柔乾燥玫瑰圍巾反差超萌' },

  // 🌟 模範生 (A Tier + Native Companions)
  { id: 'sheltie', group: 'medium', breed: '喜樂蒂牧羊犬', badge: 'model', tier: 'A', rank: 6, name: '喜樂蒂·小雛菊胸針', price: 922, desc: '毛絨絨圍脖的喜樂蒂牧羊犬，氣質溫柔又聰明' },
  { id: 'labrador', group: 'large', breed: '拉布拉多', badge: 'model', tier: 'A', rank: 7, name: '拉布拉多·天空藍領巾', price: 911, desc: '圓滾滾黃色小拉布拉多，天生樂觀的散步大吃貨' },
  { id: 'papillon', group: 'small', breed: '蝴蝶犬', badge: 'model', tier: 'A', rank: 8, name: '蝴蝶犬·薰衣草蝴蝶結', price: 900, desc: '有著蓬鬆蝴蝶翅膀大耳朵的小優雅派對犬' },
  { id: 'rottweiler', group: 'large', breed: '羅威納', badge: 'model', tier: 'A', rank: 9, name: '羅威納·芥末黃領巾', price: 889, desc: '圓圓小眉毛與大笑容的羅威納，其實是超級黏人精' },
  { id: 'cattle_dog', group: 'medium', breed: '澳洲牧牛犬', badge: 'model', tier: 'A', rank: 10, name: '澳洲牧牛犬·磚紅領巾', price: 889, desc: '藍灰斑點活力滿點的牧牛犬，陪你衝刺每日步數目標' },
  { id: 'taiwan_dog', group: 'medium', breed: '台灣土狗', badge: 'model', tier: '', rank: 91, name: '台灣土狗·森綠領巾', price: 900, desc: '精神抖擻的台灣犬綁上鼠尾草綠葉子領巾，在地好夥伴' },
  { id: 'thai_ridgeback', group: 'large', breed: '泰皇犬', badge: 'model', tier: '', rank: 92, name: '泰皇犬·珊瑚橘領巾', price: 911, desc: '立耳銀灰毛色的泰國脊背犬，帥氣又獨立的散步夥伴' },
  { id: 'gaoshan', group: 'large', breed: '台灣高山犬', badge: 'model', tier: '', rank: 93, name: '台灣高山犬·米白冒險巾', price: 922, desc: '忠厚穩重的台灣高山犬，陪你征服每一座步道' },

  // 🎀 乖寶寶 (B Tier + Popular Favorites)
  { id: 'yorkie', group: 'small', breed: '約克夏', badge: 'good', tier: 'B', rank: 27, name: '約克夏·粉紅髮夾', price: 745, desc: '嬌小可愛的絲滑毛約克夏，綁著俏皮沖天炮蝴蝶結' },
  { id: 'schnauzer', group: 'large', breed: '巨型雪納瑞', badge: 'good', tier: 'B', rank: 28, name: '巨型雪納瑞·紅格領結', price: 745, desc: '濃密鬍子與大眉毛的老爺爺風雪納瑞，紳士感十足' },
  { id: 'samoyed', group: 'large', breed: '薩摩耶', badge: 'good', tier: 'B', rank: 33, name: '薩摩耶·暖黃圍巾', price: 767, desc: '毛絨絨微笑天使薩摩耶圍上太陽黃針織圍巾，超治癒' },
  { id: 'dalmatian', group: 'large', breed: '大麥町', badge: 'good', tier: 'B', rank: 39, name: '大麥町·珊瑚紅項圈', price: 724, desc: '黑白圓點經典造型配銀色吊牌，跑跳活力滿分' },
  { id: 'shiba', group: 'medium', breed: '柴犬', badge: 'good', tier: '', rank: 94, name: '柴犬·湖水綠圍巾', price: 756, desc: '捲尾巴微笑赤柴圍上軟綿綿湖水綠針織圍巾，人氣滿分' },
  { id: 'american_bully', group: 'medium', breed: '美國惡霸犬', badge: 'good', tier: '', rank: 95, name: '美國惡霸犬·薄荷愛心項圈', price: 756, desc: '笑得超開心的壯壯呆萌藍灰惡霸犬，反差萌第一名' },
  { id: 'great_dane', group: 'large', breed: '大丹狗', badge: 'good', tier: '', rank: 96, name: '大丹狗·薰衣草領結', price: 767, desc: '溫柔巨人淺棕大丹狗，戴著紫色小領結超級乖巧' },

  // 🍊 好奇寶寶 (C Tier)
  { id: 'husky', group: 'large', breed: '哈士奇', badge: 'curious', tier: 'C', rank: 45, name: '哈士奇·紅領巾', price: 590, desc: '帥氣又帶點傻氣的微笑哈士奇，披上元氣紅領巾' },
  { id: 'bichon', group: 'small', breed: '比熊犬', badge: 'curious', tier: 'C', rank: 45, name: '比熊犬·草莓髮夾', price: 590, desc: '圓滾滾棉花糖白毛加上小草莓髮夾，甜度滿分' },
  { id: 'westie', group: 'small', breed: '西高地白梗', badge: 'curious', tier: 'C', rank: 47, name: '西高地白梗·森綠格紋巾', price: 580, desc: '雪白蓬鬆的小西高地，立耳笑容超討喜' },
  { id: 'malamute', group: 'large', breed: '阿拉斯加雪橇犬', badge: 'curious', tier: 'C', rank: 50, name: '阿拉斯加·條紋圍巾', price: 601, desc: '毛量爆棚的大型雪橇犬，吐舌笑臉讓人融化' },
  { id: 'sharpei', group: 'medium', breed: '沙皮犬', badge: 'curious', tier: 'C', rank: 51, name: '沙皮犬·杏桃針織圍巾', price: 569, desc: '臉上滿滿軟綿綿皺褶的沙皮小可愛，摸起來超療癒' },

  // ☁️ 迷糊軟糖 (D Tier)
  { id: 'pug', group: 'small', breed: '巴哥', badge: 'soft', tier: 'D', rank: 57, name: '巴哥·金鈴鐺', price: 425, desc: '皺巴巴臉龐配上小金鈴鐺項圈，走起路來叮噹響' },
  { id: 'frenchie', group: 'small', breed: '法鬥', badge: 'soft', tier: 'D', rank: 58, name: '法鬥·天空藍領結', price: 436, desc: '蝙蝠耳小法鬥打上天空藍小領結，呆萌可愛' },
  { id: 'classic_white', group: 'small', breed: '馬爾濟斯', badge: 'soft', tier: 'D', rank: 59, name: '小白（馬爾濟斯）', price: 0, desc: '蓬鬆白毛吐舌笑臉小狗，元氣滿滿陪你散步' },
  { id: 'onsen', group: 'small', breed: '馬爾濟斯', badge: 'soft', tier: 'D', rank: 59, name: '馬爾濟斯·溫泉橘子', price: 436, desc: '頂著大橘子與白毛巾的療癒放鬆造型' },
  { id: 'oes', group: 'large', breed: '古代牧羊犬', badge: 'soft', tier: 'D', rank: 63, name: '古代牧羊犬·奶油黃領巾', price: 446, desc: '長毛遮眼的大毛球古牧，走起來像一團可愛的雲' },
  { id: 'chihuahua', group: 'small', breed: '吉娃娃', badge: 'soft', tier: 'D', rank: 67, name: '吉娃娃·漁夫帽', price: 403, desc: '戴著可愛鵝黃色漁夫帽的大眼睛小吉娃娃' },

  // 🍓 我行我素 (E Tier)
  { id: 'shihtzu', group: 'small', breed: '西施犬', badge: 'free', tier: 'E', rank: 70, name: '西施犬·薄荷綠髮夾', price: 313, desc: '長垂耳小圓臉的撒嬌西施，頭頂綁著可愛薄荷小蝴蝶結' },
  { id: 'beagle', group: 'medium', breed: '米格魯', badge: 'free', tier: 'E', rank: 72, name: '米格魯·格紋圍巾', price: 324, desc: '長垂耳三色米格魯圍上奶油格紋圍巾，悠閒散步' },
  { id: 'chowchow', group: 'medium', breed: '鬆獅犬', badge: 'free', tier: 'E', rank: 76, name: '鬆獅犬·天空藍蝴蝶結', price: 335, desc: '蓬成小獅子一樣的肉桂金鬆獅，憨厚又超級軟萌' },
  { id: 'afghan', group: 'large', breed: '阿富汗獵犬', badge: 'free', tier: 'E', rank: 79, name: '阿富汗獵犬·紫丁香緞帶', price: 346, desc: '擁有柔順飄逸長耳毛的貴族系美犬，散步像走伸展台' },

  // V2.3 Newly Added Popular Breeds (6)
  { id: 'corgi', group: 'medium', breed: '柯基犬', badge: 'model', tier: 'A', rank: 11, name: '柯基犬·吐司小背包', price: 911, desc: '背著奶油吐司小背包的微笑短腿柯基，扭著圓滾滾屁股陪你散步' },
  { id: 'pomeranian', group: 'small', breed: '博美犬', badge: 'good', tier: 'B', rank: 23, name: '博美犬·蜜桃小皇冠', price: 756, desc: '圓成一顆蓬鬆小雲朵的奶油博美，頭戴蜜桃小皇冠超愛撒嬌' },
  { id: 'dachshund', group: 'small', breed: '臘腸犬', badge: 'good', tier: 'B', rank: 49, name: '臘腸犬·紅格小圍巾', price: 745, desc: '巧克力棕長身短腿小臘腸，圍上紅格紋圍巾搖尾巴超有精神' },
  { id: 'cavalier', group: 'small', breed: '查理士王小獵犬', badge: 'good', tier: 'B', rank: 44, name: '查理士王小獵犬·珍珠蝴蝶結', price: 734, desc: '擁有絲滑長垂耳與溫柔大眼睛的甜心小獵犬，耳邊別著珍珠粉緞帶' },
  { id: 'akita', group: 'large', breed: '秋田犬', badge: 'curious', tier: 'C', rank: 54, name: '秋田犬·唐草綠領巾', price: 590, desc: '臉頰肉嘟嘟的微笑大秋田，綁著日系唐草綠領巾穩重又憨厚' },
  { id: 'jack_russell', group: 'small', breed: '傑克羅素梗', badge: 'curious', tier: 'C', rank: 48, name: '傑克羅素梗·藍色小領結', price: 580, desc: '歪頭賣萌的活力派傑克羅素梗，戴著天空藍小領結陪你衝刺步數' },

  // V2.4 Foreign & Rare Breeds (45)
  { id: 'jindo', group: 'medium', breed: '珍島犬', badge: 'model', tier: 'A', rank: 16, name: '珍島犬·韓國奶油寶', price: 900, desc: '來自韓國珍島的忠誠國寶犬，方向感超強又沉穩溫柔' },
  { id: 'icelandic_sheepdog', group: 'medium', breed: '冰島牧羊犬', badge: 'model', tier: 'A', rank: 17, name: '冰島牧羊犬·極光笑臉', price: 911, desc: '來自冰島的蓬鬆微笑小牧羊，不怕冷也不怕風雨超開朗' },
  { id: 'peruvian_hairless', group: 'medium', breed: '秘魯無毛犬', badge: 'curious', tier: 'C', rank: 54, name: '秘魯無毛犬·印加暖暖', price: 590, desc: '頭頂有一撮俏皮小毛的秘魯古老守護犬，體溫暖呼呼最愛撒嬌' },
  { id: 'basenji', group: 'small', breed: '巴辛吉犬', badge: 'curious', tier: 'C', rank: 55, name: '巴辛吉犬·剛果歌劇家', price: 601, desc: '來自中非剛果、像貓咪一樣愛理毛的機靈小犬，會唱獨特約德爾調' },
  { id: 'australian_shepherd', group: 'large', breed: '澳洲牧羊犬', badge: 'monitor', tier: 'S', rank: 7, name: '澳洲牧羊犬·藍隕石星', price: 1076, desc: '披著夢幻藍隕石斑紋的聰明活力王，耐力爆棚陪你衝步數' },
  { id: 'borzoi', group: 'large', breed: '蘇俄牧羊犬', badge: 'curious', tier: 'C', rank: 56, name: '蘇俄牧羊犬·雪國貴族', price: 580, desc: '來自俄羅斯的優雅長鼻貴族犬，絲滑捲毛隨風飄逸超仙氣' },
  { id: 'saluki', group: 'large', breed: '薩路基獵犬', badge: 'curious', tier: 'C', rank: 57, name: '薩路基獵犬·沙漠微風', price: 590, desc: '中東最古老的皇室視覺獵犬，飄逸長耳毛跑起來像陣輕風' },
  { id: 'pharaoh_hound', group: 'medium', breed: '法老王獵犬', badge: 'good', tier: 'B', rank: 38, name: '法老王獵犬·馬爾他琥珀', price: 756, desc: '馬爾他國犬，開心時耳朵和鼻頭會害羞泛紅的神秘紅棕大耳犬' },
  { id: 'xolo', group: 'medium', breed: '墨西哥無毛犬', badge: 'curious', tier: 'C', rank: 58, name: '墨西哥無毛犬·阿茲特克', price: 580, desc: '墨西哥千年古犬，擁有超帥大立耳與絲絨般溫熱肌膚' },
  { id: 'bernese', group: 'large', breed: '伯恩山犬', badge: 'model', tier: 'A', rank: 18, name: '伯恩山犬·瑞士暖男', price: 922, desc: '瑞士阿爾卑斯三色蓬鬆大暖男，最喜歡靠著你一起慢步' },
  { id: 'st_bernard', group: 'large', breed: '聖伯納犬', badge: 'good', tier: 'B', rank: 39, name: '聖伯納犬·雪山小木桶', price: 767, desc: '脖子掛著可愛小木桶的阿爾卑斯救難巨犬，憨厚溫柔又可靠' },
  { id: 'newfoundland', group: 'large', breed: '紐芬蘭犬', badge: 'good', tier: 'B', rank: 40, name: '紐芬蘭犬·黑糖大熊', price: 756, desc: '加拿大水域救難大熊狗，全身厚實黑毛抱起來超有安全感' },
  { id: 'great_pyrenees', group: 'large', breed: '大白熊犬', badge: 'good', tier: 'B', rank: 41, name: '大白熊犬·庇里牛斯雲', price: 745, desc: '法國庇里牛斯山的純白雲朵守護犬，氣質沉穩像雪山王子' },
  { id: 'tibetan_mastiff', group: 'large', breed: '西藏獒犬', badge: 'soft', tier: 'D', rank: 68, name: '西藏獒犬·高原小獅子', price: 436, desc: '頂著威風黑棕獅子鬃毛的高原巨犬，其實對家人超級撒嬌' },
  { id: 'kangal', group: 'large', breed: '坎高犬', badge: 'good', tier: 'B', rank: 42, name: '坎高犬·安納托利亞', price: 734, desc: '土耳其國寶牧羊守護犬，招牌黑面罩下藏著一顆溫柔的心' },
  { id: 'leonberger', group: 'large', breed: '蘭伯格犬', badge: 'model', tier: 'A', rank: 19, name: '蘭伯格犬·德國金獅', price: 889, desc: '德國皇室鍾愛的溫柔金獅犬，蓬鬆圍脖散步回頭率百分百' },
  { id: 'irish_wolfhound', group: 'large', breed: '愛爾蘭獵狼犬', badge: 'good', tier: 'B', rank: 43, name: '愛爾蘭獵狼犬·長鬍紳士', price: 745, desc: '世界最高挑的溫柔巨人，灰褐粗毛配可愛鬍子超有老派紳士感' },
  { id: 'kuvasz', group: 'large', breed: '庫瓦茲犬', badge: 'curious', tier: 'C', rank: 59, name: '庫瓦茲犬·匈牙利白羽', price: 569, desc: '匈牙利古老純白宮廷守護犬，微捲雪白長毛優雅又忠心' },
  { id: 'komondor', group: 'large', breed: '可蒙犬', badge: 'soft', tier: 'D', rank: 69, name: '可蒙犬·行走白拖把', price: 425, desc: '匈牙利招牌繩狀白毛巨犬，走起路來毛毛一晃一晃超療癒' },
  { id: 'puli', group: 'medium', breed: '普利犬', badge: 'good', tier: 'B', rank: 44, name: '普利犬·彈跳黑拖把', price: 734, desc: '身手矯健的匈牙利黑色繩毛牧羊犬，跳起來像顆蓬鬆小黑球' },
  { id: 'bedlington', group: 'small', breed: '貝林登梗', badge: 'curious', tier: 'C', rank: 60, name: '貝林登梗·英倫小綿羊', price: 590, desc: '來自英國、長得像純白小綿羊的捲毛萌梗，溫馴又愛跑跳' },
  { id: 'chinese_crested', group: 'small', breed: '中國冠毛犬', badge: 'soft', tier: 'D', rank: 70, name: '中國冠毛犬·粉嫩羽毛', price: 414, desc: '頭頂與腳踝長著雪白羽毛飾毛的迷你珍稀犬，最愛窩在懷裡' },
  { id: 'portuguese_water', group: 'medium', breed: '葡萄牙水犬', badge: 'model', tier: 'A', rank: 20, name: '葡萄牙水犬·大西洋捲捲', price: 900, desc: '葡萄牙漁夫最棒的捲毛航海夥伴，聰明活潑又愛玩水' },
  { id: 'lagotto', group: 'medium', breed: '羅馬涅水犬', badge: 'model', tier: 'A', rank: 21, name: '羅馬涅水犬·義大利松露', price: 911, desc: '義大利國寶級尋松露泰迪熊捲毛犬，嗅覺靈敏超愛尋寶' },
  { id: 'japanese_spitz', group: 'small', breed: '日本狐狸犬', badge: 'good', tier: 'B', rank: 45, name: '日本狐狸犬·雪白小精靈', price: 756, desc: '永遠掛著燦爛笑容的純白蓬鬆狐狸犬，踩著輕快碎步陪你走' },
  { id: 'japanese_chin', group: 'small', breed: '日本狆', badge: 'soft', tier: 'D', rank: 71, name: '日本狆·和風宮廷寶', price: 425, desc: '日本古代皇室捧在手心的黑白大眼宮廷犬，優雅又帶點貓系氣質' },
  { id: 'pekingese', group: 'small', breed: '北京犬', badge: 'free', tier: 'E', rank: 80, name: '北京犬·金毛小獅王', price: 335, desc: '自帶威風小獅鬃的圓臉皇宮犬，步伐從容很有大將之風' },
  { id: 'kai_ken', group: 'medium', breed: '甲斐犬', badge: 'good', tier: 'B', rank: 46, name: '甲斐犬·山梨虎斑武士', price: 745, desc: '日本天然紀念物，披著帥氣黑棕虎斑紋的山林忠心武士' },
  { id: 'kishu', group: 'medium', breed: '紀州犬', badge: 'good', tier: 'B', rank: 47, name: '紀州犬·和歌山白狼', price: 734, desc: '日本紀伊半島純白天然紀念物，氣質沉穩眼神清澈有靈氣' },
  { id: 'shikoku', group: 'medium', breed: '四國犬', badge: 'good', tier: 'B', rank: 48, name: '四國犬·胡麻山林客', price: 745, desc: '日本四國珍稀胡麻色原生犬，敏捷專情又喜歡探索森林步道' },
  { id: 'hokkaido', group: 'medium', breed: '北海道犬', badge: 'model', tier: 'A', rank: 22, name: '北海道犬·白雪飯糰', price: 889, desc: '來自北海道的雪白厚毛忠犬，耐寒滿分最喜歡在雪地裡打滾' },
  { id: 'lhasa_apso', group: 'small', breed: '拉薩犬', badge: 'free', tier: 'E', rank: 81, name: '拉薩犬·雪域小獅', price: 324, desc: '西藏寺院的奶油金長毛守護小獅，個性獨立又帶點小傲嬌' },
  { id: 'tibetan_spaniel', group: 'small', breed: '西藏獵犬', badge: 'soft', tier: 'D', rank: 72, name: '西藏獵犬·高台小瞭望', price: 414, desc: '喜歡趴在高處看風景的紅金毛西藏小犬，機靈溫暖又貼心' },
  { id: 'maltese', group: 'small', breed: '馬爾濟斯', badge: 'curious', tier: 'C', rank: 61, name: '馬爾濟斯·紅緞帶公主', price: 601, desc: '頭綁小紅蝴蝶結的雪白絲滑小甜心，黏人撒嬌功力無人能敵' },
  { id: 'havanese', group: 'small', breed: '哈瓦那犬', badge: 'good', tier: 'B', rank: 49, name: '哈瓦那犬·古巴波浪糖', price: 734, desc: '古巴國犬，披著奶白棕斑波浪長毛的開心果，最愛逗你笑' },
  { id: 'coton', group: 'small', breed: '棉花面紗犬', badge: 'good', tier: 'B', rank: 50, name: '棉花面紗犬·馬達加斯加', price: 745, desc: '來自馬達加斯加的棉花糖純白小狗，摸起來軟綿綿像雲朵' },
  { id: 'belgian_malinois', group: 'large', breed: '比利時瑪利諾犬', badge: 'monitor', tier: 'S', rank: 8, name: '比利時瑪利諾·黑面特勤', price: 1087, desc: '智商與體能雙料滿分的比利時全能犬，步伐俐落像專業陪跑教練' },
  { id: 'vizsla', group: 'large', breed: '維茲拉犬', badge: 'model', tier: 'A', rank: 23, name: '維茲拉犬·匈牙利金紅', price: 900, desc: '外號魔鬼氈狗狗的匈牙利金紅獵犬，散步時一步都不想離開你' },
  { id: 'weimaraner', group: 'large', breed: '威瑪犬', badge: 'model', tier: 'A', rank: 24, name: '威瑪犬·德國銀灰幽靈', price: 911, desc: '擁有絲絨銀灰短毛與迷人淺灰眼的德國優雅獵犬，氣場十足' },
  { id: 'rhodesian', group: 'large', breed: '羅德西亞背脊犬', badge: 'good', tier: 'B', rank: 51, name: '羅德西亞背脊犬·南非勇者', price: 756, desc: '來自南非、背上有獨特逆毛紋的紅麥色帥氣獵犬，沉著又忠誠' },
  { id: 'whippet', group: 'medium', breed: '惠比特犬', badge: 'curious', tier: 'C', rank: 62, name: '惠比特犬·英倫流線風', price: 590, desc: '英國溫柔短跑小健將，在家安靜愛窩沙發、出門健步如飛' },
  { id: 'italian_greyhound', group: 'small', breed: '義大利靈緹', badge: 'soft', tier: 'D', rank: 73, name: '義大利靈緹·文藝小精靈', price: 436, desc: '大眼睛細長腿的義大利貴族迷你靈緹，最愛穿毛衣跟你散步' },
  { id: 'scottish_terrier', group: 'small', breed: '蘇格蘭梗', badge: 'soft', tier: 'D', rank: 74, name: '蘇格蘭梗·黑鬍子爵士', price: 425, desc: '留著濃密大鬍子與招牌眉毛的蘇格蘭小紳士，個性超有原則' },
  { id: 'bull_terrier', group: 'medium', breed: '牛頭梗', badge: 'soft', tier: 'D', rank: 75, name: '牛頭梗·蛋頭單眼斑', price: 436, desc: '擁有招牌蛋形頭與呆萌單眼黑斑的英倫諧星，散步充滿歡笑' },
  { id: 'finnish_lapphund', group: 'medium', breed: '芬蘭拉普獵犬', badge: 'model', tier: 'A', rank: 25, name: '芬蘭拉普獵犬·北極毛球', price: 922, desc: '來自芬蘭北極圈的蓬鬆馴鹿牧羊犬，毛絨絨笑臉超級治癒' },
];

const RARITY_STYLES = {
  common: { label: '普通', cls: 'bg-[#F0EBE4] text-cocoaSoft' },
  rare: { label: '稀有', cls: 'bg-skySoft text-[#316883]' },
  epic: { label: '史詩', cls: 'bg-peachLight text-berry' },
  legend: { label: '傳說', cls: 'bg-goldLight text-[#9E6E0C]' },
  mythic: { label: '神話', cls: 'bg-royalLight text-royal' }
};

// 98 Achievements (100% genuine manual walking & habits — zero fake sync!)
const ACHIEVEMENTS = [
  // Daily (17)
  { id: 'd_1k', cat: 'daily', rarity: 'common', icon: '🌱', title: '伸個懶腰小狗勾', desc: '單日步數達 1,000 步', target: 1000, reward: 30, metric: 'maxDay' },
  { id: 'd_3k', cat: 'daily', rarity: 'common', icon: '🐾', title: '搖尾巴出門囉', desc: '單日步數達 3,000 步', target: 3000, reward: 50, metric: 'maxDay' },
  { id: 'd_5k', cat: 'daily', rarity: 'common', icon: '🌼', title: '散步小可愛', desc: '單日步數達 5,000 步', target: 5000, reward: 80, metric: 'maxDay' },
  { id: 'd_8k', cat: 'daily', rarity: 'rare', icon: '🎯', title: '乖寶寶達標囉', desc: '單日步數達 8,000 步', target: 8000, reward: 120, metric: 'maxDay' },
  { id: 'd_10k', cat: 'daily', rarity: 'rare', icon: '🌟', title: '萬步亮晶晶', desc: '單日步數達 10,000 步', target: 10000, reward: 180, metric: 'maxDay' },
  { id: 'd_15k', cat: 'daily', rarity: 'epic', icon: '💨', title: '耳朵飛起來', desc: '單日步數達 15,000 步', target: 15000, reward: 260, metric: 'maxDay' },
  { id: 'd_20k', cat: 'daily', rarity: 'legend', icon: '👑', title: '兩萬步小皇冠', desc: '單日步數達 20,000 步', target: 20000, reward: 400, metric: 'maxDay' },
  { id: 'd_22k', cat: 'daily', rarity: 'epic', icon: '🧺', title: '野餐大遠足', desc: '單日步數達 22,000 步', target: 22000, reward: 220, metric: 'maxDay' },
  { id: 'd_25k', cat: 'daily', rarity: 'epic', icon: '🌪️', title: '咻咻飛毛腿', desc: '單日步數達 25,000 步', target: 25000, reward: 260, metric: 'maxDay' },
  { id: 'd_28k', cat: 'daily', rarity: 'legend', icon: '🏔️', title: '軟Q爬山王', desc: '單日步數達 28,000 步', target: 28000, reward: 300, metric: 'maxDay' },
  { id: 'd_30k', cat: 'daily', rarity: 'legend', icon: '🔥', title: '肉球冒煙啦', desc: '單日步數達 30,000 步', target: 30000, reward: 380, metric: 'maxDay' },
  { id: 'd_35k', cat: 'daily', rarity: 'legend', icon: '⚡', title: '閃電小短腿', desc: '單日步數達 35,000 步', target: 35000, reward: 420, metric: 'maxDay' },
  { id: 'd_40k', cat: 'daily', rarity: 'legend', icon: '🎈', title: '氣球飄飄大冒險', desc: '單日步數達 40,000 步', target: 40000, reward: 500, metric: 'maxDay' },
  { id: 'd_45k', cat: 'daily', rarity: 'mythic', icon: '🧁', title: '超甜耐力王', desc: '單日步數達 45,000 步', target: 45000, reward: 580, metric: 'maxDay' },
  { id: 'd_50k', cat: 'daily', rarity: 'mythic', icon: '🦄', title: '五萬步毛茸奇蹟', desc: '單日步數達 50,000 步', target: 50000, reward: 750, metric: 'maxDay' },
  { id: 'd_60k', cat: 'daily', rarity: 'mythic', icon: '☄️', title: '流星小跑汪', desc: '單日步數達 60,000 步', target: 60000, reward: 900, metric: 'maxDay' },
  { id: 'd_100k', cat: 'daily', rarity: 'mythic', icon: '🌌', title: '十萬步宇宙狗勾', desc: '單日步數達 100,000 步', target: 100000, reward: 1500, metric: 'maxDay' },

  // Streak (19)
  { id: 's_2', cat: 'streak', rarity: 'common', icon: '🔥', title: '連續兩天汪汪叫', desc: '連續 2 天達成每日目標', target: 2, reward: 60, metric: 'bestStreak' },
  { id: 's_3', cat: 'streak', rarity: 'rare', icon: '✨', title: '三天乖乖小習慣', desc: '連續 3 天達成每日目標', target: 3, reward: 100, metric: 'bestStreak' },
  { id: 's_7', cat: 'streak', rarity: 'epic', icon: '🗓️', title: '滿分一週抱抱', desc: '連續 7 天達成每日目標', target: 7, reward: 250, metric: 'bestStreak' },
  { id: 's_14', cat: 'streak', rarity: 'legend', icon: '🌙', title: '半個月甜甜約定', desc: '連續 14 天達成每日目標', target: 14, reward: 450, metric: 'bestStreak' },
  { id: 's_21', cat: 'streak', rarity: 'rare', icon: '🌿', title: '三週小草發芽啦', desc: '連續 21 天達成每日目標', target: 21, reward: 260, metric: 'bestStreak' },
  { id: 's_30', cat: 'streak', rarity: 'epic', icon: '🌕', title: '圓滾滾滿月全勤', desc: '連續 30 天達成每日目標', target: 30, reward: 400, metric: 'bestStreak' },
  { id: 's_45', cat: 'streak', rarity: 'epic', icon: '🌻', title: '向日葵笑咪咪', desc: '連續 45 天達成每日目標', target: 45, reward: 450, metric: 'bestStreak' },
  { id: 's_60', cat: 'streak', rarity: 'epic', icon: '🍂', title: '雙月散步貼貼', desc: '連續 60 天達成每日目標', target: 60, reward: 550, metric: 'bestStreak' },
  { id: 's_75', cat: 'streak', rarity: 'legend', icon: '☔', title: '撐小傘也要走', desc: '連續 75 天達成每日目標', target: 75, reward: 600, metric: 'bestStreak' },
  { id: 's_90', cat: 'streak', rarity: 'legend', icon: '🍁', title: '一整季的毛孩陪伴', desc: '連續 90 天達成每日目標', target: 90, reward: 750, metric: 'bestStreak' },
  { id: 's_100', cat: 'streak', rarity: 'legend', icon: '💯', title: '一百天滿分貼紙', desc: '連續 100 天達成每日目標', target: 100, reward: 900, metric: 'bestStreak' },
  { id: 's_120', cat: 'streak', rarity: 'legend', icon: '🌸', title: '四月櫻花小約定', desc: '連續 120 天達成每日目標', target: 120, reward: 850, metric: 'bestStreak' },
  { id: 's_150', cat: 'streak', rarity: 'legend', icon: '🎀', title: '五月超黏人小可愛', desc: '連續 150 天達成每日目標', target: 150, reward: 950, metric: 'bestStreak' },
  { id: 's_180', cat: 'streak', rarity: 'mythic', icon: '🌈', title: '半年彩虹大獎章', desc: '連續 180 天達成每日目標', target: 180, reward: 1200, metric: 'bestStreak' },
  { id: 's_210', cat: 'streak', rarity: 'mythic', icon: '🔮', title: '星星枕頭好夥伴', desc: '連續 210 天達成每日目標', target: 210, reward: 1100, metric: 'bestStreak' },
  { id: 's_240', cat: 'streak', rarity: 'mythic', icon: '🍭', title: '八月棒棒糖達人', desc: '連續 240 天達成每日目標', target: 240, reward: 1200, metric: 'bestStreak' },
  { id: 's_270', cat: 'streak', rarity: 'mythic', icon: '🧸', title: '三季暖呼呼抱枕', desc: '連續 270 天達成每日目標', target: 270, reward: 1350, metric: 'bestStreak' },
  { id: 's_300', cat: 'streak', rarity: 'mythic', icon: '👑', title: '三百天乖狗狗王', desc: '連續 300 天達成每日目標', target: 300, reward: 1500, metric: 'bestStreak' },
  { id: 's_365', cat: 'streak', rarity: 'mythic', icon: '🎊', title: '一整年甜甜奇蹟', desc: '連續 365 天達成每日目標', target: 365, reward: 2500, metric: 'bestStreak' },

  // Total Cumulative (30)
  { id: 't_10k', cat: 'total', rarity: 'common', icon: '🌼', title: '踩出第一朵小花', desc: '累積總步數達 10,000 步', target: 10000, reward: 80, metric: 'totalSteps' },
  { id: 't_30k', cat: 'total', rarity: 'common', icon: '🌻', title: '追著向日葵跑', desc: '累積總步數達 30,000 步', target: 30000, reward: 110, metric: 'totalSteps' },
  { id: 't_50k', cat: 'total', rarity: 'rare', icon: '🌉', title: '走過微風小木橋', desc: '累積總步數達 50,000 步', target: 50000, reward: 150, metric: 'totalSteps' },
  { id: 't_100k', cat: 'total', rarity: 'rare', icon: '🍄', title: '蘑菇森林野餐日', desc: '累積總步數達 100,000 步', target: 100000, reward: 190, metric: 'totalSteps' },
  { id: 't_150k', cat: 'total', rarity: 'rare', icon: '🌊', title: '翠綠瀑布甩甩毛', desc: '累積總步數達 150,000 步', target: 150000, reward: 220, metric: 'totalSteps' },
  { id: 't_200k', cat: 'total', rarity: 'epic', icon: '♨️', title: '溫泉泡泡頭頂橘', desc: '累積總步數達 200,000 步', target: 200000, reward: 260, metric: 'totalSteps' },
  { id: 't_250k', cat: 'total', rarity: 'rare', icon: '🌳', title: '大樹下打瞌睡', desc: '累積總步數達 250,000 步', target: 250000, reward: 240, metric: 'totalSteps' },
  { id: 't_300k', cat: 'total', rarity: 'rare', icon: '🍵', title: '雲端茶園聞聞香', desc: '累積總步數達 300,000 步', target: 300000, reward: 260, metric: 'totalSteps' },
  { id: 't_400k', cat: 'total', rarity: 'epic', icon: '🎋', title: '竹林小徑搖尾巴', desc: '累積總步數達 400,000 步', target: 400000, reward: 300, metric: 'totalSteps' },
  { id: 't_500k', cat: 'total', rarity: 'epic', icon: '⛄', title: '堆隻胖胖雪小狗', desc: '累積總步數達 500,000 步', target: 500000, reward: 360, metric: 'totalSteps' },
  { id: 't_600k', cat: 'total', rarity: 'epic', icon: '☁️', title: '綿綿雲朵踩踩樂', desc: '累積總步數達 600,000 步', target: 600000, reward: 380, metric: 'totalSteps' },
  { id: 't_750k', cat: 'total', rarity: 'epic', icon: '🗺️', title: '寶島散步大滿貫', desc: '累積總步數達 750,000 步', target: 750000, reward: 420, metric: 'totalSteps' },
  { id: 't_910k', cat: 'total', rarity: 'legend', icon: '🏰', title: '閃亮亮天空城堡', desc: '累積總步數達 910,000 步', target: 910000, reward: 560, metric: 'totalSteps' },
  { id: 't_1m', cat: 'total', rarity: 'legend', icon: '💎', title: '百萬步閃耀肉球', desc: '累積總步數達 1,000,000 步', target: 1000000, reward: 650, metric: 'totalSteps' },
  { id: 't_1200k', cat: 'total', rarity: 'legend', icon: '🔮', title: '星星塔頂望風景', desc: '累積總步數達 1,200,000 步', target: 1200000, reward: 600, metric: 'totalSteps' },
  { id: 't_1400k', cat: 'total', rarity: 'legend', icon: '🚲', title: '環島散步超人汪', desc: '累積總步數達 1,400,000 步', target: 1400000, reward: 700, metric: 'totalSteps' },
  { id: 't_1500k', cat: 'total', rarity: 'mythic', icon: '👑', title: '全地圖30站畢業啦', desc: '走完 30 站全地圖（1,500,000 步）', target: 1500000, reward: 1200, metric: 'totalSteps' },
  { id: 't_1800k', cat: 'total', rarity: 'legend', icon: '🕊️', title: '雲朵上的小腳印', desc: '累積總步數達 1,800,000 步', target: 1800000, reward: 600, metric: 'totalSteps' },
  { id: 't_2m', cat: 'total', rarity: 'legend', icon: '🌟', title: '雙百萬步金牌汪', desc: '累積總步數達 2,000,000 步', target: 2000000, reward: 800, metric: 'totalSteps' },
  { id: 't_2500k', cat: 'total', rarity: 'legend', icon: '🏡', title: '森林小村大明星', desc: '累積總步數達 2,500,000 步', target: 2500000, reward: 750, metric: 'totalSteps' },
  { id: 't_3m', cat: 'total', rarity: 'mythic', icon: '🐶', title: '三百萬步毛孩隊長', desc: '累積總步數達 3,000,000 步', target: 3000000, reward: 1000, metric: 'totalSteps' },
  { id: 't_3500k', cat: 'total', rarity: 'mythic', icon: '🌌', title: '銀河撒歡小狗勾', desc: '累積總步數達 3,500,000 步', target: 3500000, reward: 850, metric: 'totalSteps' },
  { id: 't_4m', cat: 'total', rarity: 'mythic', icon: '🍩', title: '四百萬步甜甜圈', desc: '累積總步數達 4,000,000 步', target: 4000000, reward: 950, metric: 'totalSteps' },
  { id: 't_4500k', cat: 'total', rarity: 'mythic', icon: '🌠', title: '星空搖尾散步團', desc: '累積總步數達 4,500,000 步', target: 4500000, reward: 1000, metric: 'totalSteps' },
  { id: 't_5m', cat: 'total', rarity: 'mythic', icon: '🏆', title: '五百萬步超級萌主', desc: '累積總步數達 5,000,000 步', target: 5000000, reward: 1200, metric: 'totalSteps' },
  { id: 't_6m', cat: 'total', rarity: 'mythic', icon: '🌞', title: '太陽蛋暖暖微笑', desc: '累積總步數達 6,000,000 步', target: 6000000, reward: 1100, metric: 'totalSteps' },
  { id: 't_7m', cat: 'total', rarity: 'mythic', icon: '🌙', title: '月亮餅乾漫步家', desc: '累積總步數達 7,000,000 步', target: 7000000, reward: 1200, metric: 'totalSteps' },
  { id: 't_8m', cat: 'total', rarity: 'mythic', icon: '🍓', title: '永遠走不累草莓汪', desc: '累積總步數達 8,000,000 步', target: 8000000, reward: 1300, metric: 'totalSteps' },
  { id: 't_9m', cat: 'total', rarity: 'mythic', icon: '💫', title: '雲端軟綿遠足隊', desc: '累積總步數達 9,000,000 步', target: 9000000, reward: 1400, metric: 'totalSteps' },
  { id: 't_10m', cat: 'total', rarity: 'mythic', icon: '🦄', title: '千萬步傳說毛球神', desc: '累積總步數達 10,000,000 步', target: 10000000, reward: 2000, metric: 'totalSteps' },

  // Goal Days (15)
  { id: 'g_1', cat: 'goal', rarity: 'common', icon: '✅', title: '第一次蓋好乖章', desc: '累計達標 1 天', target: 1, reward: 40, metric: 'goalDays' },
  { id: 'g_5', cat: 'goal', rarity: 'common', icon: '🍀', title: '五朵幸運小草', desc: '累計達標 5 天', target: 5, reward: 70, metric: 'goalDays' },
  { id: 'g_10', cat: 'goal', rarity: 'common', icon: '📅', title: '十張可愛貼紙', desc: '累計達標 10 天', target: 10, reward: 100, metric: 'goalDays' },
  { id: 'g_15', cat: 'goal', rarity: 'rare', icon: '🌷', title: '鬱金香小花園', desc: '累計達標 15 天', target: 15, reward: 130, metric: 'goalDays' },
  { id: 'g_25', cat: 'goal', rarity: 'rare', icon: '🎁', title: '小狗最愛點心盒', desc: '累計達標 25 天', target: 25, reward: 180, metric: 'goalDays' },
  { id: 'g_30', cat: 'goal', rarity: 'rare', icon: '🏅', title: '一個月好棒棒', desc: '累計達標 30 天', target: 30, reward: 240, metric: 'goalDays' },
  { id: 'g_50', cat: 'goal', rarity: 'epic', icon: '🌟', title: '五十顆小星星', desc: '累計達標 50 天', target: 50, reward: 320, metric: 'goalDays' },
  { id: 'g_75', cat: 'goal', rarity: 'epic', icon: '🔔', title: '項圈叮噹跑不停', desc: '累計達標 75 天', target: 75, reward: 380, metric: 'goalDays' },
  { id: 'g_100', cat: 'goal', rarity: 'legend', icon: '🏆', title: '百次乖乖摸摸頭', desc: '累計達標 100 天', target: 100, reward: 550, metric: 'goalDays' },
  { id: 'g_150', cat: 'goal', rarity: 'legend', icon: '🍪', title: '餅乾罐滿到爆', desc: '累計達標 150 天', target: 150, reward: 650, metric: 'goalDays' },
  { id: 'g_200', cat: 'goal', rarity: 'legend', icon: '🎀', title: '兩百個蝴蝶結獎', desc: '累計達標 200 天', target: 200, reward: 800, metric: 'goalDays' },
  { id: 'g_250', cat: 'goal', rarity: 'mythic', icon: '🔮', title: '閃亮星光好寶寶', desc: '累計達標 250 天', target: 250, reward: 900, metric: 'goalDays' },
  { id: 'g_300', cat: 'goal', rarity: 'mythic', icon: '💎', title: '三百顆寶石肉球', desc: '累計達標 300 天', target: 300, reward: 1100, metric: 'goalDays' },
  { id: 'g_365', cat: 'goal', rarity: 'mythic', icon: '👑', title: '年度最棒毛小孩', desc: '累計達標 365 天', target: 365, reward: 1800, metric: 'goalDays' },
  { id: 'g_500', cat: 'goal', rarity: 'mythic', icon: '🌌', title: '五百日超級甜心', desc: '累計達標 500 天', target: 500, reward: 2200, metric: 'goalDays' },

  // Collection & Manual Logging Habits (17)
  { id: 'f_shop1', cat: 'fun', rarity: 'common', icon: '🛍️', title: '第一隻新室友', desc: '在商城領養 1 隻新狗狗', target: 1, reward: 100, metric: 'ownedCount' },
  { id: 'f_shop3', cat: 'fun', rarity: 'rare', icon: '🎀', title: '熱鬧小小狗窩', desc: '在商城領養 5 隻新狗狗', target: 5, reward: 220, metric: 'ownedCount' },
  { id: 'f_shop6', cat: 'fun', rarity: 'epic', icon: '🧺', title: '毛絨絨大家庭', desc: '在商城領養 10 隻新狗狗', target: 10, reward: 360, metric: 'ownedCount' },
  { id: 'f_shop10', cat: 'fun', rarity: 'legend', icon: '🎒', title: '狗狗點名小老師', desc: '在商城領養 15 隻新狗狗', target: 15, reward: 500, metric: 'ownedCount' },
  { id: 'f_shop15', cat: 'fun', rarity: 'rare', icon: '🍊', title: '橘子泡湯放空日', desc: '單日步數達 800 步', target: 800, reward: 100, metric: 'maxDay' },
  { id: 'f_shopAll', cat: 'fun', rarity: 'mythic', icon: '👑', title: '元氣滿滿散步王', desc: '單日步數達 12,000 步', target: 12000, reward: 300, metric: 'maxDay' },
  { id: 'f_arm1', cat: 'fun', rarity: 'epic', icon: '🐾', title: '犬種百科小隊長', desc: '收集 20 隻以上可購買狗狗', target: 20, reward: 600, metric: 'ownedCount' },
  { id: 'f_arm3', cat: 'fun', rarity: 'legend', icon: '💖', title: '百變毛孩收藏家', desc: '收集 28 隻以上可購買狗狗', target: 28, reward: 850, metric: 'ownedCount' },
  { id: 'f_arm6', cat: 'fun', rarity: 'mythic', icon: '✨', title: '萌犬大家族圓滿', desc: '收集 38 隻以上可購買可愛狗狗', target: 38, reward: 1200, metric: 'ownedCount' },
  { id: 'f_arm9', cat: 'fun', rarity: 'rare', icon: '🐾', title: '早安打個小卡', desc: '累積紀錄 3 天步數', target: 3, reward: 90, metric: 'loggedDays' },
  { id: 'f_arm12', cat: 'fun', rarity: 'epic', icon: '🌟', title: '半年可愛小手帳', desc: '累積紀錄 180 天步數', target: 180, reward: 700, metric: 'loggedDays' },
  { id: 'f_log1', cat: 'fun', rarity: 'common', icon: '✍️', title: '乖乖填寫小本本', desc: '手動紀錄 1 天步數', target: 1, reward: 40, metric: 'loggedDays' },
  { id: 'f_log7', cat: 'fun', rarity: 'rare', icon: '📒', title: '一週毛孩小日記', desc: '累計紀錄 7 天步數', target: 7, reward: 100, metric: 'loggedDays' },
  { id: 'f_log30', cat: 'fun', rarity: 'epic', icon: '📚', title: '厚厚散步手帳本', desc: '累計紀錄 30 天步數', target: 30, reward: 260, metric: 'loggedDays' },
  { id: 'f_log100', cat: 'fun', rarity: 'legend', icon: '📖', title: '百日小日記館長', desc: '累計紀錄 100 天步數', target: 100, reward: 520, metric: 'loggedDays' },
  { id: 'f_backfill', cat: 'fun', rarity: 'common', icon: '📆', title: '忘記了也沒關係', desc: '成功補登 1 次過去日期步數', target: 1, reward: 60, metric: 'backfillCount' },
  { id: 'f_backfill10', cat: 'fun', rarity: 'rare', icon: '📝', title: '細心補齊每一天', desc: '累計補登 10 次過去日期步數', target: 10, reward: 180, metric: 'backfillCount' },

  // V2.3 New Achievements (12 -> 110 Total!)
  { id: 'f_arm8', cat: 'fun', rarity: 'mythic', icon: '🐶', title: '全44隻萌犬大圖鑑', desc: '收集全部 44 隻可購買可愛狗狗', target: 44, reward: 1800, metric: 'ownedCount' },
  { id: 'f_world_65', cat: 'fun', rarity: 'mythic', icon: '🌍', title: '世界犬種大使', desc: '收集 65 隻各國可愛狗狗', target: 65, reward: 2200, metric: 'ownedCount' },
  { id: 'f_world_89', cat: 'fun', rarity: 'mythic', icon: '👑', title: '全89隻環球萌犬圖鑑', desc: '收集全部 89 隻可購買世界狗狗', target: 89, reward: 3500, metric: 'ownedCount' },
  { id: 'b_1', cat: 'fun', rarity: 'rare', icon: '🏅', title: '第一枚精緻紀念章', desc: '在商城收藏 1 枚紀念徽章', target: 1, reward: 150, metric: 'badgeCount' },
  { id: 'b_3', cat: 'fun', rarity: 'epic', icon: '🎖️', title: '小小徽章展示櫃', desc: '在商城收藏 3 枚紀念徽章', target: 3, reward: 350, metric: 'badgeCount' },
  { id: 'b_6', cat: 'fun', rarity: 'legend', icon: '💎', title: '閃亮亮徽章收藏家', desc: '在商城收藏 6 枚紀念徽章', target: 6, reward: 700, metric: 'badgeCount' },
  { id: 'b_10', cat: 'fun', rarity: 'mythic', icon: '👑', title: '紀念徽章全制霸', desc: '收集全部 10 枚精緻紀念徽章', target: 10, reward: 1500, metric: 'badgeCount' },
  { id: 'c_cheer1', cat: 'fun', rarity: 'common', icon: '💌', title: '第一次汪汪打氣', desc: '在互動頁送出 1 次打氣貼紙給夥伴', target: 1, reward: 60, metric: 'cheerSentCount' },
  { id: 'c_cheer10', cat: 'fun', rarity: 'rare', icon: '📣', title: '最甜啦啦隊隊長', desc: '累計送出 10 次汪汪打氣貼紙', target: 10, reward: 220, metric: 'cheerSentCount' },
  { id: 'c_cheer30', cat: 'fun', rarity: 'epic', icon: '💖', title: '超級貼心小棉襖', desc: '累計送出 30 次汪汪打氣貼紙', target: 30, reward: 500, metric: 'cheerSentCount' },
  { id: 'c_coop1', cat: 'fun', rarity: 'epic', icon: '🤝', title: '並肩散步大成功', desc: '完成並領取 1 次雙人合作週目標', target: 1, reward: 250, metric: 'coopClaimCount' },
  { id: 'c_coop4', cat: 'fun', rarity: 'legend', icon: '💞', title: '一個月的雙人約定', desc: '累計領取 4 次雙人合作週目標獎勵', target: 4, reward: 750, metric: 'coopClaimCount' },
  { id: 'wt_1', cat: 'total', rarity: 'legend', icon: '📮', title: '第一張環球明信片', desc: '走完任一環遊世界長征區並解鎖明信片', target: 1, reward: 600, metric: 'wtPostcardCount' },
  { id: 'wt_4', cat: 'total', rarity: 'mythic', icon: '✈️', title: '環遊世界一圈達成', desc: '解鎖全部 4 張環遊世界水彩明信片', target: 4, reward: 2000, metric: 'wtPostcardCount' },
  // V2.50: Daily Mini-Quests & 1% Jackpot Achievements
  { id: 'dq_jackpot', cat: 'fun', rarity: 'mythic', icon: '👑', title: '天選之狗', desc: '開啟每日小任務寶箱抽中 1% 傳說大獎（8,800 🌰）並解鎖專屬徽章', target: 1, reward: 1000, metric: 'jackpotWins' },
  { id: 'dq_5', cat: 'fun', rarity: 'common', icon: '🎁', title: '小任務新手探員', desc: '累計完成並開啟 5 個每日小任務寶箱', target: 5, reward: 120, metric: 'dailyQuestsCompleted' },
  { id: 'dq_15', cat: 'fun', rarity: 'rare', icon: '🎲', title: '每日尋寶小專家', desc: '累計完成並開啟 15 個每日小任務寶箱', target: 15, reward: 250, metric: 'dailyQuestsCompleted' },
  { id: 'dq_30', cat: 'fun', rarity: 'epic', icon: '🧰', title: '一個月的寶箱達人', desc: '累計完成並開啟 30 個每日小任務寶箱', target: 30, reward: 450, metric: 'dailyQuestsCompleted' },
  { id: 'dq_60', cat: 'fun', rarity: 'epic', icon: '🌟', title: '超級任務收割機', desc: '累計完成並開啟 60 個每日小任務寶箱', target: 60, reward: 800, metric: 'dailyQuestsCompleted' },
  { id: 'dq_100', cat: 'fun', rarity: 'legend', icon: '💎', title: '百箱傳奇獵人', desc: '累計完成並開啟 100 個每日小任務寶箱', target: 100, reward: 1500, metric: 'dailyQuestsCompleted' },
  { id: 'dq_200', cat: 'fun', rarity: 'mythic', icon: '🏆', title: '小狗村任務大滿貫', desc: '累計完成並開啟 200 個每日小任務寶箱', target: 200, reward: 2500, metric: 'dailyQuestsCompleted' },
  // V2.50: Dog Intimacy Milestones & Honor Dog Exclusive Achievements
  { id: 'int_1', cat: 'fun', rarity: 'rare', icon: '💕', title: '第一位毛孩靈魂伴侶', desc: '與 1 隻狗狗培養親密度達到滿級 MAX', target: 1, reward: 200, metric: 'maxedDogCount' },
  { id: 'int_3', cat: 'fun', rarity: 'epic', icon: '💞', title: '狗狗人氣王', desc: '與 3 隻狗狗培養親密度達到滿級 MAX', target: 3, reward: 450, metric: 'maxedDogCount' },
  { id: 'int_5', cat: 'fun', rarity: 'epic', icon: '🐾', title: '毛孩好麻吉', desc: '與 5 隻狗狗培養親密度達到滿級 MAX', target: 5, reward: 700, metric: 'maxedDogCount' },
  { id: 'int_10', cat: 'fun', rarity: 'legend', icon: '🌈', title: '汪星人萬人迷', desc: '與 10 隻狗狗培養親密度達到滿級 MAX', target: 10, reward: 1200, metric: 'maxedDogCount' },
  { id: 'int_20', cat: 'fun', rarity: 'mythic', icon: '👑', title: '步步小狗村超級摯友', desc: '與 20 隻狗狗培養親密度達到滿級 MAX', target: 20, reward: 2500, metric: 'maxedDogCount' },
  { id: 'honor_max_ahq', cat: 'fun', rarity: 'mythic', icon: '💖', title: '榮譽摯友：貴賓阿Q', desc: '陪伴榮譽小寶貝「貴賓阿Q」親密度達 MAX（300,000 步）解鎖專屬徽章', target: 1, reward: 1500, metric: 'honorMaxAhq' },
  { id: 'honor_max_yoyo', cat: 'fun', rarity: 'mythic', icon: '💖', title: '榮譽摯友：柴犬Yoyo', desc: '陪伴榮譽小寶貝「柴犬Yoyo」親密度達 MAX（300,000 步）解鎖專屬徽章', target: 1, reward: 1500, metric: 'honorMaxYoyo' },
  { id: 'honor_max_duoduo', cat: 'fun', rarity: 'mythic', icon: '💖', title: '榮譽摯友：小杜賓多多', desc: '陪伴榮譽小寶貝「小杜賓多多」親密度達 MAX（300,000 步）解鎖專屬豪華徽章', target: 1, reward: 1500, metric: 'honorMaxDuoduo' }
];

const ACH_CATS = [
  { id: 'all', label: '全部' },
  { id: 'total', label: '探索里程' },
  { id: 'streak', label: '連續打卡' },
  { id: 'goal', label: '累計達標' },
  { id: 'daily', label: '單日爆發' },
  { id: 'fun', label: '收藏與習慣' }
];

const ACH_STATUS = [
  { id: 'all', label: '全部' },
  { id: 'claimable', label: '可領取' },
  { id: 'progress', label: '進行中' },
  { id: 'claimed', label: '已領取' }
];

const SHOP_FILTERS = [
  { id: 'all', label: '全部' },
  { id: 'honor', label: '💖 榮譽小寶貝' },
  { id: 'monitor', label: '👑 小小班長' },
  { id: 'model', label: '🌟 模範生' },
  { id: 'good', label: '🎀 乖寶寶' },
  { id: 'curious', label: '🍊 好奇寶寶' },
  { id: 'soft', label: '☁️ 迷糊軟糖' },
  { id: 'free', label: '🍓 我行我素' }
];

const SPEECH_LINES = {
  idle: [
    '汪！今天也一起慢慢走吧～',
    '今天想帶哪一隻可愛小狗散步呢？',
    '摸摸我的頭會帶來好心情喔！',
    '記得晚上 11 點前填入真實步數喔 🌙'
  ],
  mid: [
    '太棒了！已經走過一半囉！',
    '風吹起來好舒服，尾巴搖不停～',
    '離下一個王國站點越來越近了！'
  ],
  done: [
    '耶汪！！今天目標達成啦 🎉',
    '好厲害！快去領成就獎勵吧～',
    '我們真是地表最棒的小狗隊伍！'
  ],
  pet: [
    '汪嗚～最喜歡你陪我散步了！',
    '嘿嘿，再多摸一下下嘛～',
    '汪嗚～收藏越多小狗越開心！'
  ]
};
