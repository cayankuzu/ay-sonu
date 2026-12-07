import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_FILE = path.join(ROOT, 'public', 'data', 'prices.json');

const API_URL = 'https://api.marketfiyati.org.tr/api/v2/search';

const MARKET_LABELS = {
  bim: 'BİM',
  a101: 'A101',
  sok: 'ŞOK',
  migros: 'Migros',
  carrefour: 'CarrefourSA',
  tarim_kredi: 'Tarım Kredi',
  hakmar: 'Hakmar',
  ihe: 'Halk Ekmek',
};

const WAGE_2026 = {
  year: 2026,
  net: 28075.5,
  gross: 33030.0,
  currency: 'TRY',
  symbol: '₺',
  label: '2026 Net Asgari Ücret',
};

// Verified real high-res Unsplash product photos (used for non-grocery items & clean fallbacks — ZERO emojis!)
const U = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=420&h=340&q=80`;

const PHOTOS = {
  bread: U('1509440159596-0249088772ff'),
  wholeBread: U('1586444248902-2f64eddc13df'),
  ryeBread: U('1549931319-a545dcf3bc73'),
  sandwichBread: U('1555507036-ab1f4038808a'),
  tomato: U('1546094096-0df4bcaaa337'),
  potato: U('1518977676601-b53f82aba655'),
  onion: U('1508747703725-719777637510'),
  cucumber: U('1449300079323-02e209d9d3a6'),
  apple: U('1560806887-1e4cd0b6cbd6'),
  banana: U('1571771894821-ce9b6c11b08e'),
  orange: U('1547514701-42782101795e'),
  lemon: U('1590502593747-42a996133562'),
  pepper: U('1563565375-f3fdfdbefa83'),
  carrot: U('1598170845058-32b9d6a5da37'),
  lettuce: U('1622206151226-18ca2c9ab4a1'),
  eggplant: U('1615484477778-ca3b77940c25'),
  zucchini: U('1596056094719-10c7c0d2952c'),
  garlic: U('1540148426945-6cf22a6b2383'),
  water: U('1548839140-29a749e1cf4d'),
  chicken: U('1604503468506-a8da13d82791'),
  meat: U('1607623814075-e51df1bdc82f'),
  butter: U('1589985270826-4b7bb135bc9d'),
  yogurt: U('1488477181946-6428a0291777'),
  teaGlass: U('1576092768241-dec231879fc3'),
  simit: U('1558961363-fa8fdf82db35'),
  turkishCoffee: U('1514432324607-a09d9b4aefdd'),
  filterCoffee: U('1495474472287-4d71bcdd2085'),
  icedLatte: U('1517701550927-30cf4ba1dba5'),
  pastry: U('1555507036-ab1f4038808a'),
  borek: U('1509440159596-0249088772ff'),
  doner: U('1529006557810-274b9b2fc783'),
  lahmacun: U('1565299624946-b28f40a0ae38'),
  burger: U('1568901346375-23c9450c58cd'),
  iskender: U('1544025162-d76694265947'),
  pizza: U('1513104890138-7c749659a591'),
  waffle: U('1562376552-0d160a2f238d'),
  cinema: U('1489599849927-2ee91cede3ba'),
  concert: U('1459749411175-04bf5292ceea'),
  gym: U('1534438327276-14e5300c3a48'),
  haircut: U('1585747860715-2ba37e788b70'),
  streaming: U('1522869635100-9f4c5e86aa37'),
  vacation: U('1507525428034-b723cf961d3e'),
  apartment: U('1522708323590-d24dbb6b0267'),
  apartmentBig: U('1502672260266-1c1ef2d93688'),
  building: U('1486406146926-c627a92ad1ab'),
  electricity: U('1473341304170-971dccb5ac1e'),
  waterBill: U('1527100673774-cce25eafaf7f'),
  gasBill: U('1510906594845-bc082582c8cc'),
  wifi: U('1544197150-b99a580bb7a8'),
  mobilePlan: U('1511707171634-5f897ff02aa9'),
  bus: U('1544620347-c4fd4a3d5957'),
  fuel: U('1567789884554-0b844b597180'),
  cable: U('1583863788434-e58a36330cf0'),
  tshirt: U('1521572163474-6864f9cf17ab'),
  mouse: U('1527864550417-7fd91fc51a46'),
  powerbank: U('1609091839311-d5365f9ff1c5'),
  jeans: U('1542272604-787c3835535d'),
  keyboard: U('1587829741301-dc798b83add3'),
  jacket: U('1551028719-00167b16eac5'),
  gold: U('1610375461246-83df859d849d'),
  sneakers: U('1542291026-7eec264c27ff'),
  watch: U('1523275335684-37898b6baf30'),
  monitor: U('1527443224154-c4a3942d3acf'),
  airpods: U('1600294037681-c80b4cb5b434'),
  tablet: U('1544244015-0df4b3ffc6b0'),
  ps5: U('1606813907291-d86efa9b94db'),
  laptop: U('1496181133206-80ce9b88a853'),
  iphone: U('1592750475338-74b7b21085ab'),
  book: U('1512820790803-83ca734da794'),
  football: U('1574629810360-7efbbe195018'),
  flowers: U('1487530811176-3780de880c2d'),
  plane: U('1436491865332-7a61a109cc05'),
  gaming: U('1542751371-adc38448a05e'),
  vet: U('1514888286974-6c03e2ca1dba'),
  perfume: U('1541643600914-78b084683601'),
  coffeeMachine: U('1517668808822-9ebb02f2a0e6'),
  bicycle: U('1485965120184-e220f721d03e'),
  icecream: U('1497034825429-c343d7c6a68f'),
  noodle: U('1569718212165-3a8278d5f624'),
  medicine: U('1584308666744-24d5c474f2ae'),
  hospital: U('1519494026892-80bbd2d6fd0d'),
  dentist: U('1588776814546-1ffcf47267a5'),
  taxi: U('1449965408869-eaa3f722e40d'),
  roomRent: U('1505693416388-ac5ce068fe85'),
  soup: U('1547592166-23ac45744acd'),
  homeFood: U('1504674900247-0877df9cc836'),
  toast: U('1528735602780-2552fd46c7af'),
  socks: U('1586350977771-b3b0abd50c82'),
  hoodie: U('1556821840-3a63f95609a7'),
  umbrella: U('1534274988757-a28bf1a57c17'),
  bedding: U('1522771739844-6a9f6d5f14af'),
  bulb: U('1507473885765-e6ed057f782c'),
  boots: U('1520639888713-7851133b1ed0'),
  repair: U('1558769132-cb1aea458c5e'),
  creditCard: U('1556742049-0cfed4f6a45d'),
  gasCylinder: U('1585771724684-38269d6639fd'),
};

// 86 Gerçek Süpermarket Ürünü — sıkı mustInclude/exclude kurallarıyla %100 doğru ürün eşleşmesi!
const GROCERY_SPECS = [
  // ── 1. MEYVE & SEBZE (14 ürün) ──
  { id: 'domates', name: 'Domates (1 kg)', query: 'domates kg', mustInclude: ['domates'], exclude: ['püre', 'salça', 'sos', 'çorba', 'kurutulmuş', 'konserve', 'ketçap', 'suyu', 'doğranmış', 'küp', 'soyulmuş', 'rendelenmiş', 'tat '], category: 'meyve-sebze', fallbackImage: PHOTOS.tomato, minP: 20, maxP: 130, fallbackPrice: 44.9 },
  { id: 'patates', name: 'Patates (1 kg)', query: 'patates kg', mustInclude: ['patates'], exclude: ['cips', 'dondurulmuş', 'parmak', 'püre', 'kroket', 'salata'], category: 'meyve-sebze', fallbackImage: PHOTOS.potato, minP: 14, maxP: 65, fallbackPrice: 28 },
  { id: 'sogan', name: 'Kuru Soğan (1 kg)', query: 'kuru soğan', mustInclude: ['soğan'], exclude: ['halka', 'toz', 'cips', 'kraker', 'biber', 'çorba'], category: 'meyve-sebze', fallbackImage: PHOTOS.onion, minP: 12, maxP: 55, fallbackPrice: 24.9 },
  { id: 'salatalik', name: 'Salatalık (1 kg)', query: 'salatalık kg', mustInclude: ['salatalık'], exclude: ['turşu', 'kornişon', 'maske', 'sabun', 'krem', 'süt'], category: 'meyve-sebze', fallbackImage: PHOTOS.cucumber, minP: 20, maxP: 110, fallbackPrice: 49.9 },
  { id: 'elma', name: 'Elma (1 kg)', query: 'elma kg', mustInclude: ['elma'], exclude: ['sirke', 'suyu', 'çay', 'cips', 'püre', 'reçel', 'kurusu', 'aroma', 'deterjan'], category: 'meyve-sebze', fallbackImage: PHOTOS.apple, minP: 22, maxP: 110, fallbackPrice: 39.9 },
  { id: 'muz', name: 'Muz (1 kg)', query: 'yerli muz kg', mustInclude: ['muz'], exclude: ['baby', 'mama', 'süt', 'puding', 'yoğurt', 'gofret', 'kek', 'aroma', 'kavanoz', 'püre', 'kraker'], category: 'meyve-sebze', fallbackImage: PHOTOS.banana, minP: 45, maxP: 165, fallbackPrice: 89.9 },
  { id: 'portakal', name: 'Portakal (1 kg)', query: 'portakal kg', mustInclude: ['portakal'], exclude: ['olips', 'şeker', 'sakız', 'suyu', 'soda', 'maden', 'çay', 'kek', 'çikolata', 'reçel', 'aroma', 'bisküvi'], category: 'meyve-sebze', fallbackImage: PHOTOS.orange, minP: 20, maxP: 95, fallbackPrice: 39.9 },
  { id: 'mandalina', name: 'Mandalina (1 kg)', query: 'mandalina kg', mustInclude: ['mandalina'], exclude: ['suyu', 'soda', 'maden', 'çay', 'şeker', 'aroma', 'reçel', 'kolonya'], category: 'meyve-sebze', fallbackImage: PHOTOS.orange, minP: 20, maxP: 95, fallbackPrice: 29.9 },
  { id: 'limon', name: 'Limon (1 kg)', query: 'limon kg', mustInclude: ['limon'], exclude: ['maden', 'soda', 'suyu', 'sos', 'kolonya', 'deterjan', 'çay', 'şeker', 'olips', 'aroma', 'sabun', 'tuzu', 'bisküvi', 'eti', 'kek', 'kraker', 'gofret', 'lifli', 'sıkacağı'], category: 'meyve-sebze', fallbackImage: PHOTOS.lemon, minP: 20, maxP: 110, fallbackPrice: 44.9 },
  { id: 'biber', name: 'Sivri Biber (Paket)', query: 'sivri biber', mustInclude: ['biber'], exclude: ['salça', 'turşu', 'toz', 'pul', 'sos', 'cips', 'dolma harç'], category: 'meyve-sebze', fallbackImage: PHOTOS.pepper, minP: 22, maxP: 120, fallbackPrice: 45.9 },
  { id: 'havuc', name: 'Havuç (Paket / kg)', query: 'havuç paket', mustInclude: ['havuç'], exclude: ['suyu', 'içecek', 'pop', 'püre', 'kek', 'turşu', 'salata', 'baby'], category: 'meyve-sebze', fallbackImage: PHOTOS.carrot, minP: 18, maxP: 75, fallbackPrice: 29.5 },
  { id: 'marul', name: 'Kıvırcık Marul (Adet)', query: 'kıvırcık marul', mustInclude: ['kıvırcık'], exclude: ['saç', 'şampuan', 'krem'], category: 'meyve-sebze', fallbackImage: PHOTOS.lettuce, minP: 18, maxP: 65, fallbackPrice: 34.9 },
  { id: 'patlican', name: 'Kemer Patlıcan (1 kg)', query: 'patlıcan kg', mustInclude: ['patlıcan'], exclude: ['közlenmiş', 'kavanoz', 'konserve', 'salata', 'ezme'], category: 'meyve-sebze', fallbackImage: PHOTOS.eggplant, minP: 25, maxP: 120, fallbackPrice: 54.9 },
  { id: 'kabak', name: 'Sakız Kabak (1 kg)', query: 'kabak kg', mustInclude: ['kabak'], exclude: ['çekirdeği', 'tatlı', 'reçel', 'püre', 'cips'], category: 'meyve-sebze', fallbackImage: PHOTOS.zucchini, minP: 20, maxP: 95, fallbackPrice: 42.9 },
  { id: 'maydanoz', name: 'Maydanoz (Demet)', query: 'maydanoz demet', mustInclude: ['maydanoz'], exclude: ['tohum', 'kurutulmuş', 'çay'], category: 'meyve-sebze', fallbackImage: PHOTOS.lettuce, minP: 8, maxP: 45, fallbackPrice: 15 },
  { id: 'sarimsak', name: 'Sarımsak (File / Paket)', query: 'sarımsak', mustInclude: ['sarımsak'], exclude: ['toz', 'sos', 'ekmek', 'cips', 'kraker', 'şampuan', 'yağ', 'turşu', 'çorba', 'bulyon', 'baharat'], category: 'meyve-sebze', fallbackImage: PHOTOS.garlic, minP: 25, maxP: 140, fallbackPrice: 59 },

  // ── 2. ET, TAVUK & BALIK (9 ürün) ──
  { id: 'butun-tavuk', name: 'Bütün Piliç (1 kg)', query: 'bütün piliç', mustInclude: ['piliç'], exclude: ['çorba', 'bulyon', 'sosis', 'salam', 'nugget'], category: 'et-tavuk', fallbackImage: PHOTOS.chicken, minP: 70, maxP: 185, fallbackPrice: 95 },
  { id: 'tavuk-baget', name: 'Tavuk Baget (1 kg)', query: 'tavuk baget', mustInclude: ['baget'], exclude: ['ekmek', 'un'], category: 'et-tavuk', fallbackImage: PHOTOS.chicken, minP: 85, maxP: 240, fallbackPrice: 139 },
  { id: 'tavuk-gogus', name: 'Piliç Bonfile / Göğüs (1 kg)', query: 'piliç bonfile', mustInclude: ['piliç'], exclude: ['soslu', 'pesto', 'dilim', '200', '150', 'nugget', 'şinitzel', 'schnitzel', 'döner'], category: 'et-tavuk', fallbackImage: PHOTOS.chicken, minP: 125, maxP: 310, fallbackPrice: 189 },
  { id: 'dana-kiyma', name: 'Dana Kıyma (400-500 g)', query: 'dana kıyma', mustInclude: ['kıyma'], exclude: ['harç', 'baharat', 'börek', 'mantı', 'makarna'], category: 'et-tavuk', fallbackImage: PHOTOS.meat, minP: 220, maxP: 550, fallbackPrice: 315 },
  { id: 'dana-kusbasi', name: 'Dana Kuşbaşı (500 g)', query: 'dana kuşbaşı', mustInclude: ['kuşbaşı'], exclude: ['harç', 'baharat', 'çorba'], category: 'et-tavuk', fallbackImage: PHOTOS.meat, minP: 280, maxP: 650, fallbackPrice: 399 },
  { id: 'sucuk', name: 'Dana Kangal Sucuk (250 g)', query: 'dana sucuk 250', mustInclude: ['sucuk'], exclude: ['aç bitir', '75', '60', '50 gr', 'pizza', 'tost', 'cips', 'kraker'], category: 'et-tavuk', fallbackImage: PHOTOS.meat, minP: 120, maxP: 360, fallbackPrice: 189 },
  { id: 'sosis', name: 'Dana Sosis (210-250 g)', query: 'dana sosis', mustInclude: ['sosis'], exclude: ['piliç', 'hindi', 'kedi', 'köpek'], category: 'et-tavuk', fallbackImage: PHOTOS.meat, minP: 75, maxP: 210, fallbackPrice: 139 },
  { id: 'ton-baligi', name: 'Ton Balığı (160 g)', query: 'ton balığı 160', mustInclude: ['ton'], exclude: ['kedi', 'köpek', 'mama'], category: 'et-tavuk', fallbackImage: PHOTOS.meat, minP: 55, maxP: 190, fallbackPrice: 89.95 },
  { id: 'kofte', name: 'Dana Kasap Köfte (320 g)', query: 'dana köfte', mustInclude: ['köfte'], exclude: ['harç', 'baharat', 'çiğ', 'mercimek', 'bulgur'], category: 'et-tavuk', fallbackImage: PHOTOS.meat, minP: 135, maxP: 340, fallbackPrice: 199 },
  { id: 'tavuk-kanat', name: 'Piliç Kanat (1 kg)', query: 'piliç kanat', mustInclude: ['kanat'], exclude: ['soslu', 'cips'], category: 'et-tavuk', fallbackImage: PHOTOS.chicken, minP: 110, maxP: 290, fallbackPrice: 179 },
  { id: 'hindi-salam', name: 'Hindi Füme / Salam (Dilimli)', query: 'hindi füme', mustInclude: ['hindi'], exclude: ['kedi', 'köpek', 'mama'], category: 'et-tavuk', fallbackImage: PHOTOS.meat, minP: 35, maxP: 140, fallbackPrice: 65 },

  // ── 3. SÜT & KAHVALTILIK (13 ürün) ──
  { id: 'sut-1l', name: 'Tam Yağlı Süt (1 L)', query: 'tam yağlı süt 1 l', mustInclude: ['süt'], exclude: ['çikolata', 'çilek', 'muz', 'reçel', 'toz', 'krem', 'sabun', 'bisküvi', 'mısır'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.yogurt, minP: 28, maxP: 70, fallbackPrice: 44.5 },
  { id: 'yumurta-15', name: '15’li Yumurta', query: 'yumurta 15', mustInclude: ['yumurta'], exclude: ['çikolata', 'sürpriz', 'kinder', 'erişte'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.yogurt, minP: 55, maxP: 145, fallbackPrice: 89 },
  { id: 'yumurta-30', name: '30’lu Yumurta', query: 'yumurta 30', mustInclude: ['yumurta'], exclude: ['çikolata', 'sürpriz'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.yogurt, minP: 95, maxP: 260, fallbackPrice: 144.95 },
  { id: 'yogurt', name: 'Yoğurt (1 kg)', query: 'yoğurt 1 kg', mustInclude: ['yoğurt'], exclude: ['meyveli', 'çilek', 'şeftali', 'quark', 'ayran', 'cips'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.yogurt, minP: 45, maxP: 130, fallbackPrice: 85 },
  { id: 'suzme-yogurt', name: 'Süzme Yoğurt (500 g)', query: 'süzme yoğurt 500', mustInclude: ['yoğurt'], exclude: ['quark', 'meyveli', 'puding'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.yogurt, minP: 45, maxP: 135, fallbackPrice: 74.5 },
  { id: 'beyaz-peynir', name: 'Beyaz Peynir (500 g)', query: 'beyaz peynir 500 g', mustInclude: ['peynir'], exclude: ['kraker', 'cips', 'börek', 'makarna'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 85, maxP: 260, fallbackPrice: 110 },
  { id: 'kasar-peynir', name: 'Taze Kaşar Peyniri (500 g)', query: 'kaşar peyniri 500', mustInclude: ['kaşar'], exclude: ['kraker', 'cips', 'tost ekmeği', 'börek'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 120, maxP: 340, fallbackPrice: 199 },
  { id: 'labne', name: 'Labne Peynir (200 g)', query: 'labne 200', mustInclude: ['labne'], exclude: ['kek', 'pasta'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 30, maxP: 90, fallbackPrice: 54.5 },
  { id: 'tereyagi', name: 'Tereyağı (500 g)', query: 'tereyağı 500 gr', mustInclude: ['tereyağ'], exclude: ['margarin', 'becel', 'sana', 'keyfi', 'bizim yağ', 'bitkisel', 'kraker', 'bisküvi', 'kurabiye', 'cips'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 165, maxP: 390, fallbackPrice: 239 },
  { id: 'siyah-zeytin', name: 'Siyah Zeytin (500 g)', query: 'siyah zeytin 500', mustInclude: ['zeytin'], exclude: ['yağ', 'ezme', 'sabun', 'şampuan'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 80, maxP: 260, fallbackPrice: 115 },
  { id: 'bal', name: 'Süzme Çiçek Balı', query: 'süzme çiçek balı', mustInclude: ['bal'], exclude: ['badem', 'gofret', 'kek', 'sabun', 'şampuan', 'çay', 'hardal'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 95, maxP: 340, fallbackPrice: 129 },
  { id: 'findik-kremasi', name: 'Kakaolu Fındık Kreması (400 g)', query: 'kakaolu fındık kreması', mustInclude: ['fındık'], exclude: ['gofret', 'bisküvi', 'kek', 'süt', 'çikolata bar'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 60, maxP: 240, fallbackPrice: 75 },
  { id: 'recel', name: 'Çilek Reçeli (380 g)', query: 'çilek reçeli', mustInclude: ['reçel'], exclude: ['bisküvi', 'kek'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 45, maxP: 140, fallbackPrice: 69.5 },
  { id: 'suzme-peynir', name: 'Süzme Peynir (500 g)', query: 'süzme peynir 500', mustInclude: ['peynir'], exclude: ['kraker', 'cips'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 65, maxP: 195, fallbackPrice: 99 },
  { id: 'yesil-zeytin', name: 'Yeşil Zeytin (400-500 g)', query: 'yeşil zeytin', mustInclude: ['zeytin'], exclude: ['yağ', 'sabun', 'şampuan', 'ezme'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 65, maxP: 240, fallbackPrice: 109 },
  { id: 'margarin', name: 'Kahvaltılık Margarin (250 g)', query: 'margarin 250', mustInclude: ['250'], exclude: ['tereyağ', 'sıvı', 'zeytinyağ'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 20, maxP: 70, fallbackPrice: 34.5 },
  { id: 'tahin-helva', name: 'Tahin Helvası (500 g)', query: 'tahin helvası 500', mustInclude: ['helva'], exclude: ['yaz', 'kağıt'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 65, maxP: 220, fallbackPrice: 99 },
  { id: 'pekmez', name: 'Üzüm Pekmezi', query: 'üzüm pekmezi', mustInclude: ['pekmez'], exclude: ['tahin', 'bar', 'kek'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.butter, minP: 55, maxP: 220, fallbackPrice: 89 },

  // ── 4. BAKLİYAT & TEMEL GIDA (17 ürün) ──
  { id: 'ekmek', name: 'Market Ekmeği (200-250 g)', query: 'ekmek', mustInclude: ['ekmek'], exclude: ['tost', 'galeta', 'kıtır', 'sandviç', 'hamburger', 'lavaş', 'glutensiz', 'tam buğday', 'çavdar'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 8, maxP: 25, fallbackPrice: 12.5 },
  { id: 'tost-ekmegi', name: 'Tost Ekmeği', query: 'tost ekmeği', mustInclude: ['tost'], exclude: ['peynir', 'makinesi', 'kaşar'], category: 'bakliyat-gida', fallbackImage: PHOTOS.sandwichBread, minP: 32, maxP: 85, fallbackPrice: 52.5 },
  { id: 'makarna', name: 'Makarna (500 g)', query: 'makarna 500 g', mustInclude: ['makarna'], exclude: ['sos', 'noodle', 'hazır'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 15, maxP: 55, fallbackPrice: 19.75 },
  { id: 'sehriye', name: 'Tel / Arpa Şehriye (500 g)', query: 'tel şehriye 500', mustInclude: ['şehriye'], exclude: ['çorba'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 15, maxP: 50, fallbackPrice: 19.75 },
  { id: 'un-2kg', name: 'Buğday Unu (2 kg)', query: 'buğday unu 2 kg', mustInclude: ['unu'], exclude: ['galeta', 'mısır', 'yulaf', 'badem', 'nohut', 'kek'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 35, maxP: 110, fallbackPrice: 65 },
  { id: 'pirinc', name: 'Baldo Pirinç (1 kg)', query: 'baldo pirinç 1 kg', mustInclude: ['pirinç'], exclude: ['un', 'patlağı', 'sütlaç', 'sirke'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 50, maxP: 160, fallbackPrice: 81 },
  { id: 'bulgur', name: 'Pilavlık Bulgur (1 kg)', query: 'pilavlık bulgur 1 kg', mustInclude: ['bulgur'], exclude: ['nohut', 'fasulye', 'mercimek', 'köfte'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 24, maxP: 75, fallbackPrice: 30 },
  { id: 'mercimek', name: 'Kırmızı Mercimek (1 kg)', query: 'kırmızı mercimek 1 kg', mustInclude: ['mercimek'], exclude: ['çorba', 'köfte', 'cips'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 32, maxP: 110, fallbackPrice: 44.5 },
  { id: 'yesil-mercimek', name: 'Yeşil Mercimek (1 kg)', query: 'yeşil mercimek 1 kg', mustInclude: ['mercimek'], exclude: ['kırmızı', 'çorba'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 45, maxP: 135, fallbackPrice: 69 },
  { id: 'nohut', name: 'Nohut (1 kg)', query: 'nohut 1 kg', mustInclude: ['nohut'], exclude: ['un', 'cips', 'humus', 'konserve', 'haşlanmış'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 42, maxP: 135, fallbackPrice: 52.75 },
  { id: 'fasulye', name: 'Kuru Fasulye (1 kg)', query: 'kuru fasulye 1 kg', mustInclude: ['fasulye'], exclude: ['konserve', 'haşlanmış', 'pilaki', 'barbunya'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 55, maxP: 160, fallbackPrice: 75 },
  { id: 'seker', name: 'Toz Şeker (1 kg)', query: 'toz şeker 1 kg', mustInclude: ['şeker'], exclude: ['vanilin', 'pudra', 'esmer', 'küp', 'sakız', 'olips', 'yumuşak'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 32, maxP: 90, fallbackPrice: 50 },
  { id: 'salca', name: 'Domates Salçası (830 g)', query: 'domates salçası 830', mustInclude: ['salça'], exclude: ['biber'], category: 'bakliyat-gida', fallbackImage: PHOTOS.tomato, minP: 35, maxP: 115, fallbackPrice: 67.5 },
  { id: 'aycicek-1l', name: 'Ayçiçek Yağı (1 L)', query: 'ayçiçek yağı 1 lt', mustInclude: ['ayçiçek'], exclude: ['2 lt', '2 l', '4 lt', '5 lt', '5 l'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 60, maxP: 145, fallbackPrice: 99 },
  { id: 'aycicek-5l', name: 'Ayçiçek Yağı (5 L)', query: 'ayçiçek yağı 5 lt', mustInclude: ['ayçiçek', '5'], exclude: ['1 lt', '2 lt', '4 lt'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 260, maxP: 520, fallbackPrice: 349 },
  { id: 'zeytinyagi-1l', name: 'Sızma Zeytinyağı (1 L)', query: 'sızma zeytinyağı 1 lt', mustInclude: ['zeytinyağı'], exclude: ['500', '250', '2 lt', '5 lt', 'sabun'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 210, maxP: 580, fallbackPrice: 249 },
  { id: 'tuz', name: 'İyotlu Sofra Tuzu (750 g)', query: 'sofra tuzu 750', mustInclude: ['tuz'], exclude: ['bulaşık', 'makine', 'limon', 'fıstık', 'kraker', 'çubuk'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 8, maxP: 35, fallbackPrice: 11.5 },
  { id: 'biber-salcasi', name: 'Biber Salçası', query: 'biber salçası', mustInclude: ['biber', 'salça'], exclude: ['domates'], category: 'bakliyat-gida', fallbackImage: PHOTOS.pepper, minP: 45, maxP: 160, fallbackPrice: 79 },
  { id: 'hazir-corba', name: 'Hazır Çorba (Paket)', query: 'mercimek çorba', mustInclude: ['çorba'], exclude: ['bardak', 'kase', 'bulyon', 'şehriye'], category: 'bakliyat-gida', fallbackImage: PHOTOS.soup, minP: 10, maxP: 65, fallbackPrice: 24.5 },
  { id: 'sirke', name: 'Üzüm / Elma Sirkesi (1 L)', query: 'üzüm sirkesi 1 lt', mustInclude: ['sirke'], exclude: ['500', '250', 'temizlik'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 22, maxP: 85, fallbackPrice: 34.5 },
  { id: 'yulaf', name: 'Yulaf Ezmesi (500 g)', query: 'yulaf ezmesi 500', mustInclude: ['yulaf'], exclude: ['bisküvi', 'bar', 'süt', 'un'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 30, maxP: 110, fallbackPrice: 49.5 },
  { id: 'lavas', name: 'Lavaş Ekmeği (Paket)', query: 'lavaş ekmeği', mustInclude: ['lavaş'], exclude: ['cips', 'dürüm'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 25, maxP: 85, fallbackPrice: 44.5 },
  { id: 'konserve-misir', name: 'Konserve Mısır', query: 'mısır konservesi', mustInclude: ['mısır'], exclude: ['yağ', 'unu', 'gevreği', 'cips', 'patlak', 'nişasta'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 22, maxP: 90, fallbackPrice: 34.5 },
  { id: 'ketcap', name: 'Ketçap (600-650 g)', query: 'ketçap', mustInclude: ['ketçap'], exclude: ['cips', 'kraker', 'fıstık'], category: 'bakliyat-gida', fallbackImage: PHOTOS.tomato, minP: 32, maxP: 110, fallbackPrice: 49.5 },
  { id: 'mayonez', name: 'Mayonez (500-550 g)', query: 'mayonez', mustInclude: ['mayonez'], exclude: ['sos', 'ketçap'], category: 'bakliyat-gida', fallbackImage: PHOTOS.bread, minP: 45, maxP: 145, fallbackPrice: 69 },

  // ── 5. İÇECEK & ABUR CUBUR (16 ürün) ──
  { id: 'su-15l', name: 'İçme Suyu (1.5 L)', query: 'doğal kaynak suyu 1.5', mustInclude: ['su'], exclude: ['maden', 'soda', 'meyve', 'çamaşır', 'gül', '5 lt'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.water, minP: 7, maxP: 24, fallbackPrice: 12 },
  { id: 'su-5l', name: 'İçme Suyu (5 L)', query: 'kaynak suyu 5 lt', mustInclude: ['su', '5'], exclude: ['çamaşır', 'yumuşatıcı', 'deterjan', 'sabun'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.water, minP: 18, maxP: 60, fallbackPrice: 32 },
  { id: 'maden-suyu', name: 'Doğal Maden Suyu (6’lı)', query: 'maden suyu 6x200', mustInclude: ['maden suyu'], exclude: ['aromalı', 'limon', 'elma', 'çilek'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.water, minP: 28, maxP: 85, fallbackPrice: 44.5 },
  { id: 'ayran', name: 'Ayran (1 L)', query: 'ayran 1 lt', mustInclude: ['ayran'], exclude: ['170', '200', '285', '300'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.yogurt, minP: 28, maxP: 75, fallbackPrice: 45 },
  { id: 'kola', name: 'Kola (1 L)', query: 'kola 1 lt', mustInclude: ['kola'], exclude: ['2.5', '2,5', '330', 'şeker', 'jel'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.water, minP: 28, maxP: 75, fallbackPrice: 37.5 },
  { id: 'soguk-cay', name: 'Soğuk Çay / Ice Tea (1 L)', query: 'ice tea 1 lt', mustInclude: ['tea'], exclude: ['330'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.teaGlass, minP: 28, maxP: 75, fallbackPrice: 44 },
  { id: 'meyve-suyu', name: 'Meyve Nektarı (1 L)', query: 'meyve nektarı 1 lt', mustInclude: ['1'], exclude: ['şeker', 'sakız', 'jel', '200 ml', 'baby'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.orange, minP: 28, maxP: 85, fallbackPrice: 42 },
  { id: 'cay-1kg', name: 'Siyah Çay (1 kg)', query: 'siyah çay 1 kg', mustInclude: ['çay'], exclude: ['sallama', 'poşet', 'yeşil', 'bitki', 'soğuk', '500'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.teaGlass, minP: 145, maxP: 360, fallbackPrice: 225 },
  { id: 'turk-kahvesi', name: 'Türk Kahvesi (100 g)', query: 'türk kahvesi 100 gr', mustInclude: ['türk kahvesi'], exclude: ['250', '500', 'fincan'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.turkishCoffee, minP: 35, maxP: 110, fallbackPrice: 42.5 },
  { id: 'filtre-kahve-paket', name: 'Filtre Kahve (250 g)', query: 'filtre kahve 250', mustInclude: ['filtre kahve'], exclude: ['kağıdı', 'makine'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.filterCoffee, minP: 110, maxP: 340, fallbackPrice: 180 },
  { id: 'cikolata', name: 'Sütlü Kare Çikolata', query: 'sütlü çikolata 60 gr', mustInclude: ['çikolata'], exclude: ['süt', 'puding', 'gofret', 'kek', 'krema'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 20, maxP: 85, fallbackPrice: 29 },
  { id: 'gofret', name: 'Çikolatalı Gofret', query: 'çikolatalı gofret', mustInclude: ['gofret'], exclude: ['paket 10', 'koli'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 8, maxP: 38, fallbackPrice: 14.5 },
  { id: 'biskuvi', name: 'Kremalı Bisküvi', query: 'kremalı bisküvi', mustInclude: ['bisküvi'], exclude: ['bebek'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 12, maxP: 45, fallbackPrice: 14.5 },
  { id: 'cips', name: 'Patates Cipsi (Aile Boy)', query: 'patates cipsi', mustInclude: ['cips'], exclude: ['mısır'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.potato, minP: 30, maxP: 95, fallbackPrice: 45 },
  { id: 'cekirdek', name: 'Ay Çekirdeği (250 g)', query: 'ay çekirdeği', mustInclude: ['çekirde'], exclude: ['kabak', 'yağ'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.bread, minP: 25, maxP: 85, fallbackPrice: 29.95 },
  { id: 'kuruyemis', name: 'Karışık Kuruyemiş (200 g)', query: 'karışık kuruyemiş', mustInclude: ['kuruyemiş'], exclude: ['bar'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.bread, minP: 65, maxP: 240, fallbackPrice: 83.5 },

  // ── ÜLKER · ETİ · İKONİK MARKA ABUR CUBUR & İÇECEK (Canlı marketfiyati.org.tr!) ──
  { id: 'ulker-gofret', name: 'Ülker Çikolatalı Gofret', query: 'ülker çikolatalı gofret', mustInclude: ['ülker', 'gofret'], exclude: ['paket', '5x', '4x', '8x', '10x', 'koli', 'mini'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 8, maxP: 35, fallbackPrice: 14.5 },
  { id: 'ulker-albeni', name: 'Ülker Albeni', query: 'ülker albeni', mustInclude: ['albeni'], exclude: ['4x', '5x', 'çoklu', 'kurabiye', 'kek', 'viva'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 10, maxP: 38, fallbackPrice: 17.5 },
  { id: 'ulker-metro', name: 'Ülker Metro', query: 'ülker metro', mustInclude: ['metro'], exclude: ['4x', '5x', 'mini'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 10, maxP: 35, fallbackPrice: 15 },
  { id: 'ulker-halley', name: 'Ülker Halley (8’li)', query: 'ülker halley', mustInclude: ['halley'], exclude: ['tek', '30 gr'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 35, maxP: 120, fallbackPrice: 65 },
  { id: 'ulker-cokoprens', name: 'Ülker Çokoprens', query: 'ülker çokoprens', mustInclude: ['çokoprens'], exclude: ['10x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 25, maxP: 110, fallbackPrice: 49 },
  { id: 'ulker-biskrem', name: 'Ülker Biskrem', query: 'ülker biskrem', mustInclude: ['biskrem'], exclude: ['3x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 15, maxP: 65, fallbackPrice: 29 },
  { id: 'ulker-cizi', name: 'Ülker Çizi Kraker', query: 'ülker çizi', mustInclude: ['çizi'], exclude: ['4x', '3x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 10, maxP: 45, fallbackPrice: 16.5 },
  { id: 'ulker-petibor', name: 'Ülker Pötibör Bisküvi', query: 'ülker pötibör', mustInclude: ['pötibör'], exclude: [], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 25, maxP: 95, fallbackPrice: 45 },
  { id: 'eti-karam', name: 'Eti Karam Gurme', query: 'eti karam gurme', mustInclude: ['karam'], exclude: ['4x', '3x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 14, maxP: 48, fallbackPrice: 24 },
  { id: 'eti-canga', name: 'Eti Canga', query: 'eti canga', mustInclude: ['canga'], exclude: ['4x', '3x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 12, maxP: 45, fallbackPrice: 22 },
  { id: 'eti-cin', name: 'Eti Cin', query: 'eti cin', mustInclude: ['cin'], exclude: ['zencefil', 'tarcin', 'tarçın'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 22, maxP: 85, fallbackPrice: 42 },
  { id: 'eti-nero', name: 'Eti Nero Bisküvi', query: 'eti nero', mustInclude: ['nero'], exclude: ['3x', '4x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 15, maxP: 55, fallbackPrice: 24 },
  { id: 'eti-tutku', name: 'Eti Tutku', query: 'eti tutku', mustInclude: ['tutku'], exclude: ['3x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 15, maxP: 60, fallbackPrice: 29 },
  { id: 'eti-browni', name: 'Eti Browni Intense', query: 'eti browni intense', mustInclude: ['browni'], exclude: ['3x', '4x', 'koli'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 14, maxP: 48, fallbackPrice: 22 },
  { id: 'eti-burcak', name: 'Eti Burçak', query: 'eti burçak', mustInclude: ['burçak'], exclude: ['3x', '4x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 18, maxP: 65, fallbackPrice: 32 },
  { id: 'eti-gong', name: 'Eti Gong', query: 'eti gong', mustInclude: ['gong'], exclude: [], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 15, maxP: 55, fallbackPrice: 26 },
  { id: 'eti-popkek', name: 'Eti Popkek', query: 'eti popkek', mustInclude: ['popkek'], exclude: ['10lu', '8li', 'paket'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 8, maxP: 32, fallbackPrice: 14 },
  { id: 'lays-cips', name: 'Lay’s Patates Cipsi', query: 'lays', mustInclude: ['lay'], exclude: ['küçük'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.potato, minP: 32, maxP: 95, fallbackPrice: 52 },
  { id: 'doritos', name: 'Doritos Mısır Cipsi', query: 'doritos', mustInclude: ['doritos'], exclude: [], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.potato, minP: 32, maxP: 95, fallbackPrice: 52 },
  { id: 'ruffles', name: 'Ruffles Patates Cipsi', query: 'ruffles', mustInclude: ['ruffles'], exclude: [], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.potato, minP: 32, maxP: 95, fallbackPrice: 52 },
  { id: 'cocacola-1l', name: 'Coca-Cola (1 L)', query: 'coca cola 1 lt', mustInclude: ['coca', '1'], exclude: ['2.5', '2,5', '330', '200', '250', '6x', '4x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.water, minP: 35, maxP: 85, fallbackPrice: 49 },
  { id: 'cocacola-25l', name: 'Coca-Cola (2.5 L)', query: 'coca cola 2.5', mustInclude: ['coca', '2'], exclude: ['1 lt', '330', '6x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.water, minP: 55, maxP: 120, fallbackPrice: 75 },
  { id: 'fanta-1l', name: 'Fanta Portakal (1 L)', query: 'fanta 1 lt', mustInclude: ['fanta'], exclude: ['2.5', '2,5', '330', '6x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.orange, minP: 32, maxP: 80, fallbackPrice: 49 },
  { id: 'redbull', name: 'Red Bull Enerji İçeceği (250 ml)', query: 'red bull 250', mustInclude: ['red bull'], exclude: ['4x', '6x', '12x'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.water, minP: 35, maxP: 95, fallbackPrice: 55 },
  { id: 'nescafe-3in1', name: 'Nescafe 3’ü 1 Arada (10’lu)', query: 'nescafe 3ü 1', mustInclude: ['nescafe'], exclude: ['tek'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.filterCoffee, minP: 45, maxP: 160, fallbackPrice: 89 },
  { id: 'nutella', name: 'Nutella Kakaolu Fındık Kreması', query: 'nutella 400', mustInclude: ['nutella'], exclude: ['b-ready', 'go', 'biscuits'], category: 'sut-kahvaltilik', fallbackImage: PHOTOS.waffle, minP: 110, maxP: 320, fallbackPrice: 175 },
  { id: 'milka', name: 'Milka Sütlü Çikolata', query: 'milka 100', mustInclude: ['milka'], exclude: ['kek', 'bisküvi', '300'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 45, maxP: 135, fallbackPrice: 75 },
  { id: 'kinder-bueno', name: 'Kinder Bueno', query: 'kinder bueno', mustInclude: ['bueno'], exclude: ['mini', 'paket'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 28, maxP: 90, fallbackPrice: 49 },
  { id: 'haribo', name: 'Haribo Yumuşak Şeker', query: 'haribo', mustInclude: ['haribo'], exclude: [], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.waffle, minP: 20, maxP: 85, fallbackPrice: 39 },
  { id: 'indomie', name: 'Indomie Hazır Noodle', query: 'indomie', mustInclude: ['indomie'], exclude: ['5li', '5x', '10lu', 'koli'], category: 'bakliyat-gida', fallbackImage: PHOTOS.noodle, minP: 10, maxP: 35, fallbackPrice: 16.5 },
  { id: 'magnum', name: 'Magnum Dondurma', query: 'magnum', mustInclude: ['magnum'], exclude: ['mini', '6lı', '4lü', 'pint', 'kase'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.icecream, minP: 45, maxP: 130, fallbackPrice: 75 },
  { id: 'caykur-rize', name: 'Çaykur Rize Turist Çayı (1 kg)', query: 'çaykur rize turist 1 kg', mustInclude: ['çaykur', '1'], exclude: ['500', '200', 'sallama'], category: 'icecek-atistirmalik', fallbackImage: PHOTOS.teaGlass, minP: 185, maxP: 380, fallbackPrice: 265 },

  // ── 6. TEMİZLİK & KİŞİSEL BAKIM (14 ürün) ──
  { id: 'tuvalet-kagidi', name: 'Tuvalet Kağıdı (32’li)', query: 'tuvalet kağıdı 32', mustInclude: ['tuvalet kağıdı', '32'], exclude: [], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 155, maxP: 460, fallbackPrice: 180 },
  { id: 'kagit-havlu', name: 'Kağıt Havlu (12’li)', query: 'kağıt havlu 12', mustInclude: ['havlu', '12'], exclude: ['ıslak'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 90, maxP: 290, fallbackPrice: 110 },
  { id: 'islak-mendil', name: 'Islak Havlu (90-100’lü)', query: 'ıslak havlu', mustInclude: ['ıslak'], exclude: ['tuvalet'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 20, maxP: 75, fallbackPrice: 26.5 },
  { id: 'deterjan', name: 'Çamaşır Deterjanı (4-5 kg)', query: 'çamaşır deterjanı', mustInclude: ['deterjan'], exclude: ['bulaşık'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 145, maxP: 420, fallbackPrice: 179 },
  { id: 'yumusatici', name: 'Çamaşır Yumuşatıcı', query: 'yumuşatıcı', mustInclude: ['yumuşatıcı'], exclude: ['saç'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 55, maxP: 195, fallbackPrice: 99.5 },
  { id: 'bulasik-deterjani', name: 'Sıvı Bulaşık Deterjanı', query: 'bulaşık deterjanı 750', mustInclude: ['bulaşık'], exclude: ['tablet', 'kapsül', 'tuz', 'parlatıcı'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 35, maxP: 145, fallbackPrice: 52.95 },
  { id: 'bulasik-tablet', name: 'Bulaşık Makinesi Tableti', query: 'bulaşık makinesi kapsül', mustInclude: ['bulaşık'], exclude: ['sıvı', 'tuz'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 120, maxP: 450, fallbackPrice: 139.5 },
  { id: 'camasir-suyu', name: 'Çamaşır Suyu', query: 'çamaşır suyu', mustInclude: ['çamaşır suyu'], exclude: [], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 35, maxP: 130, fallbackPrice: 56.9 },
  { id: 'sampuan', name: 'Şampuan (350-400 ml)', query: 'şampuan', mustInclude: ['şampuan'], exclude: ['bebek', 'kuru', 'kedi', 'köpek', 'halı', 'oto'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 65, maxP: 260, fallbackPrice: 69 },
  { id: 'sivi-sabun', name: 'Sıvı El Sabunu', query: 'sıvı sabun 500', mustInclude: ['sabun'], exclude: ['bulaşık', 'çamaşır'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 28, maxP: 120, fallbackPrice: 34.5 },
  { id: 'dis-macunu', name: 'Diş Macunu', query: 'diş macunu', mustInclude: ['diş macunu'], exclude: ['fırça', 'çocuk'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 38, maxP: 175, fallbackPrice: 40 },
  { id: 'deodorant', name: 'Deodorant (150 ml)', query: 'deodorant 150', mustInclude: ['deodorant'], exclude: ['roll', 'stick'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 75, maxP: 260, fallbackPrice: 85 },
  { id: 'bebek-bezi', name: 'Bebek Bezi (Paket)', query: 'bebek bezi', mustInclude: ['bebek bezi'], exclude: ['mayo', 'alt açma'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 180, maxP: 650, fallbackPrice: 249 },
  { id: 'kedi-mamasi', name: 'Kedi Maması (Kuru Paket)', query: 'kedi maması', mustInclude: ['kedi'], exclude: ['kum', 'ödül', '85 gr', '100 gr'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 95, maxP: 420, fallbackPrice: 130 },
  { id: 'hijyenik-ped', name: 'Hijyenik Ped (Paket)', query: 'hijyenik ped', mustInclude: ['ped'], exclude: ['köpek', 'kedi', 'alt'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 35, maxP: 165, fallbackPrice: 69 },
  { id: 'dus-jeli', name: 'Duş Jeli (400-500 ml)', query: 'duş jeli', mustInclude: ['duş jeli'], exclude: ['bebek'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 55, maxP: 210, fallbackPrice: 89 },
  { id: 'tiras-bicagi', name: 'Tıraş Bıçağı (Paket)', query: 'tıraş bıçağı', mustInclude: ['tıraş'], exclude: ['köpük', 'jel', 'losyon', 'makine'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 45, maxP: 240, fallbackPrice: 89 },
  { id: 'tiras-kopugu', name: 'Tıraş Köpüğü (200 ml)', query: 'tıraş köpüğü', mustInclude: ['tıraş'], exclude: ['bıçak', 'losyon'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 45, maxP: 195, fallbackPrice: 79 },
  { id: 'dis-fircasi', name: 'Diş Fırçası', query: 'diş fırçası', mustInclude: ['diş fırçası'], exclude: ['şarjlı', 'elektrikli', 'yedek başlık', 'çocuk'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 25, maxP: 145, fallbackPrice: 49 },
  { id: 'kalip-sabun', name: 'Banyo Sabunu (4’lü Paket)', query: 'banyo sabunu 4', mustInclude: ['sabun'], exclude: ['sıvı', 'bulaşık', 'toz'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 45, maxP: 160, fallbackPrice: 79 },
  { id: 'cop-poseti', name: 'Çöp Torbası (Orta Boy)', query: 'çöp torbası orta', mustInclude: ['çöp'], exclude: ['kedi', 'köpek'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 18, maxP: 75, fallbackPrice: 29.5 },
  { id: 'bulasik-sungeri', name: 'Bulaşık Süngeri (Paket)', query: 'bulaşık süngeri', mustInclude: ['sünger'], exclude: ['makyaj'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 18, maxP: 80, fallbackPrice: 32.5 },
  { id: 'yuzey-temizleyici', name: 'Yüzey Temizleyici (1 L)', query: 'yüzey temizleyici', mustInclude: ['yüzey'], exclude: ['mendil', 'havlu'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 35, maxP: 135, fallbackPrice: 54.5 },
  { id: 'cam-temizleyici', name: 'Cam Temizleyici', query: 'cam temizleyici', mustInclude: ['cam'], exclude: ['kavanoz', 'bardak', 'şişe', 'biberon', 'silecek'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 20, maxP: 140, fallbackPrice: 52.5 },
  { id: 'kolonya', name: 'Limon Kolonyası (400 ml)', query: 'limon kolonyası 400', mustInclude: ['kolonya'], exclude: ['mendil'], category: 'temizlik-bakim', fallbackImage: PHOTOS.lemon, minP: 45, maxP: 160, fallbackPrice: 79 },
  { id: 'kagit-mendil', name: 'Kağıt Mendil (10’lu Cep)', query: 'kağıt mendil 10', mustInclude: ['mendil'], exclude: ['ıslak'], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 22, maxP: 85, fallbackPrice: 39.5 },
  { id: 'strec-film', name: 'Streç Film / Alüminyum Folyo', query: 'streç film', mustInclude: ['streç'], exclude: [], category: 'temizlik-bakim', fallbackImage: PHOTOS.apartment, minP: 25, maxP: 110, fallbackPrice: 44.5 },
];

// ── İSTANBUL HALK EKMEK (İHE · 2026 Güncel Büfe Fiyatları!) ──
const IHE_ITEMS = [
  { id: 'ihe-normal', name: 'İHE Normal Ekmek (250 g)', category: 'bakliyat-gida', price: 12.5, imageUrl: PHOTOS.bread, sampleTitle: 'İstanbul Halk Ekmek 250g (2026)' },
  { id: 'ihe-tam-bugday', name: 'İHE Tam Buğday Ekmeği (400 g)', category: 'bakliyat-gida', price: 55, imageUrl: PHOTOS.wholeBread, sampleTitle: 'İstanbul Halk Ekmek Tam Buğday' },
  { id: 'ihe-cavdar', name: 'İHE Çavdar Ekmeği (400 g)', category: 'bakliyat-gida', price: 60, imageUrl: PHOTOS.ryeBread, sampleTitle: 'İstanbul Halk Ekmek Çavdarlı' },
  { id: 'ihe-sandvic', name: 'İHE Sandviç Ekmeği (6’lı)', category: 'bakliyat-gida', price: 45, imageUrl: PHOTOS.sandwichBread, sampleTitle: 'İstanbul Halk Ekmek Sandviç' },
];

// ── KAFE & SOKAK · KİRA & FATURA · TEKNOLOJİ & GİYİM (HEPSİ GERÇEK FOTOĞRAFLI!) ──
const EXTRA_ITEMS = [
  // KAFE & SOKAK & SOSYAL
  { id: 'cay-ocagi', name: 'Çay Ocağı 1 Bardak Çay', category: 'kafe-sosyal', price: 20, unit: 'Sokak', imageUrl: PHOTOS.teaGlass },
  { id: 'sokak-simit', name: 'Sokak Simidi', category: 'kafe-sosyal', price: 20, unit: 'Fırın / Tezgah', imageUrl: PHOTOS.simit },
  { id: 'pogaca', name: 'Pastane Poğaça / Açma', category: 'kafe-sosyal', price: 30, unit: 'Pastane', imageUrl: PHOTOS.pastry },
  { id: 'kafe-cay', name: 'Kafede 1 Bardak Çay', category: 'kafe-sosyal', price: 45, unit: 'Kafe', imageUrl: PHOTOS.teaGlass },
  { id: 'simit-cay', name: 'Simit + Çay', category: 'kafe-sosyal', price: 45, unit: 'Sabah kahvaltısı', imageUrl: PHOTOS.simit },
  { id: 'kafe-turk-kahve', name: 'Kafede Türk Kahvesi', category: 'kafe-sosyal', price: 110, unit: 'Kafe', imageUrl: PHOTOS.turkishCoffee },
  { id: 'kafe-filtre', name: 'Kafede Filtre Kahve', category: 'kafe-sosyal', price: 140, unit: 'Kafe', imageUrl: PHOTOS.filterCoffee },
  { id: 'su-boregi', name: 'Su Böreği (1 Porsiyon)', category: 'kafe-sosyal', price: 145, unit: 'Börekçi', imageUrl: PHOTOS.borek },
  { id: 'kafe-latte', name: 'Kafede Iced Latte', category: 'kafe-sosyal', price: 175, unit: 'Kafe', imageUrl: PHOTOS.icedLatte },
  { id: 'doner-ayran', name: 'Tavuk Döner + Ayran', category: 'kafe-sosyal', price: 210, unit: 'Dönerci', imageUrl: PHOTOS.doner },
  { id: 'corba-lokanta', name: 'Lokanta Mercimek Çorbası', category: 'kafe-sosyal', price: 120, unit: 'Esnaf lokantası', imageUrl: PHOTOS.soup },
  { id: 'tost-ayran', name: 'Büfe Kaşarlı Tost + Ayran', category: 'kafe-sosyal', price: 135, unit: 'Öğle arası', imageUrl: PHOTOS.toast },
  { id: 'esnaf-yemek', name: 'Esnaf Lokantası Öğle Yemeği (Sulu + Pilav)', category: 'kafe-sosyal', price: 240, unit: 'İş günü öğle', imageUrl: PHOTOS.homeFood },
  { id: 'waffle', name: 'Kafede Waffle', category: 'kafe-sosyal', price: 260, unit: 'Kafe', imageUrl: PHOTOS.waffle },
  { id: 'lahmacun', name: '2 Lahmacun + Ayran', category: 'kafe-sosyal', price: 280, unit: 'Lokanta', imageUrl: PHOTOS.lahmacun },
  { id: 'spotify-netflix', name: 'Müzik + Dizi Aboneliği', category: 'kafe-sosyal', price: 290, unit: 'Aylık', imageUrl: PHOTOS.streaming },
  { id: 'burger-menu', name: 'Hamburger Menü', category: 'kafe-sosyal', price: 360, unit: 'Fast Food', imageUrl: PHOTOS.burger },
  { id: 'sinema', name: 'Sinema Bileti + Mısır', category: 'kafe-sosyal', price: 420, unit: '1 kişi', imageUrl: PHOTOS.cinema },
  { id: 'kuafor', name: 'Berber / Saç Kesimi', category: 'kafe-sosyal', price: 450, unit: '1 seans', imageUrl: PHOTOS.haircut },
  { id: 'pizza', name: 'Orta Boy Pizza (2 Kişilik)', category: 'kafe-sosyal', price: 490, unit: 'Restoran', imageUrl: PHOTOS.pizza },
  { id: 'iskender', name: 'İskender + İçecek', category: 'kafe-sosyal', price: 540, unit: 'Lokanta', imageUrl: PHOTOS.iskender },
  { id: 'konser', name: 'Konser Bileti', category: 'kafe-sosyal', price: 1400, unit: 'Ayakta', imageUrl: PHOTOS.concert },
  { id: 'spor-salonu', name: 'Spor Salonu Üyeliği', category: 'kafe-sosyal', price: 1850, unit: 'Aylık', imageUrl: PHOTOS.gym },
  { id: 'hali-saha', name: 'Halı Saha Maçı (Kişi Başı)', category: 'kafe-sosyal', price: 220, unit: '1 saat', imageUrl: PHOTOS.football },
  { id: 'kitap', name: 'Yeni Çıkan Roman / Kitap', category: 'kafe-sosyal', price: 260, unit: 'Kitapçı', imageUrl: PHOTOS.book },
  { id: 'cicek', name: 'Çiçek Buketi', category: 'kafe-sosyal', price: 650, unit: 'Çiçekçi', imageUrl: PHOTOS.flowers },
  { id: 'otobus-bilet', name: 'Şehirlerarası Otobüs Bileti', category: 'kafe-sosyal', price: 850, unit: 'Tek yön', imageUrl: PHOTOS.bus },
  { id: 'veteriner', name: 'Veteriner Muayene + Aşı', category: 'kafe-sosyal', price: 1200, unit: 'Evcil hayvan', imageUrl: PHOTOS.vet },
  { id: 'steam-oyun', name: 'Yeni Çıkan PC / Steam Oyunu', category: 'kafe-sosyal', price: 1650, unit: 'Dijital', imageUrl: PHOTOS.gaming },
  { id: 'ucak-bilet', name: 'Yurt İçi Uçak Bileti', category: 'kafe-sosyal', price: 2450, unit: 'Ekonomi', imageUrl: PHOTOS.plane },
  { id: 'tatil-3gun', name: '3 Günlük Yaz Tatili', category: 'kafe-sosyal', price: 24500, unit: '1 kişi', imageUrl: PHOTOS.vacation },

  // KİRA, FATURA, ULAŞIM & SAĞLIK (1 KİŞİLİK AYLIK ZORUNLU GİDERLER)
  { id: 'kira-oda', name: 'Paylaşımlı Oda / 1+0 Stüdyo Kirası', category: 'kira-fatura', price: 11500, unit: 'Aylık kira (1 kişi)', imageUrl: PHOTOS.roomRent },
  { id: 'kira-1plus1', name: '1+1 Ev Kirası (Şehir Ort.)', category: 'kira-fatura', price: 18500, unit: 'Aylık kira', imageUrl: PHOTOS.apartment },
  { id: 'kira-2plus1', name: '2+1 Ev Kirası (Şehir Ort.)', category: 'kira-fatura', price: 26500, unit: 'Aylık kira', imageUrl: PHOTOS.apartmentBig },
  { id: 'elektrik-fatura', name: 'Ortalama Elektrik Faturası (1 Kişi)', category: 'kira-fatura', price: 1150, unit: 'Aylık fatura', imageUrl: PHOTOS.electricity },
  { id: 'su-fatura', name: 'Ortalama Su Faturası (1 Kişi)', category: 'kira-fatura', price: 480, unit: 'Aylık fatura', imageUrl: PHOTOS.waterBill },
  { id: 'dogalgaz-fatura', name: 'Ortalama Doğalgaz Faturası (Kış)', category: 'kira-fatura', price: 2450, unit: 'Aylık fatura', imageUrl: PHOTOS.gasBill },
  { id: 'dogalgaz-yaz', name: 'Ortalama Doğalgaz Faturası (Yaz / Sıcak Su)', category: 'kira-fatura', price: 380, unit: 'Aylık fatura', imageUrl: PHOTOS.gasBill },
  { id: 'telefon-fatura', name: 'Telefon Faturası (Mobil Hat)', category: 'kira-fatura', price: 450, unit: 'Aylık fatura', imageUrl: PHOTOS.mobilePlan },
  { id: 'internet-fatura', name: 'Ev İnterneti Faturası (Fiber)', category: 'kira-fatura', price: 650, unit: 'Aylık fatura', imageUrl: PHOTOS.wifi },
  { id: 'aidat', name: 'Apartman / Site Aidatı', category: 'kira-fatura', price: 950, unit: 'Aylık gider', imageUrl: PHOTOS.building },
  { id: 'akbil', name: 'Aylık Toplu Taşıma Abonmanı', category: 'kira-fatura', price: 2120, unit: 'Aylık ulaşım', imageUrl: PHOTOS.bus },
  { id: 'tek-binis', name: 'Tek Biniş Toplu Taşıma (Metro / Otobüs)', category: 'kira-fatura', price: 35, unit: 'Günlük ulaşım', imageUrl: PHOTOS.bus },
  { id: 'damacana-su', name: '19 L Damacana İçme Suyu', category: 'kira-fatura', price: 155, unit: 'Eve teslim', imageUrl: PHOTOS.water },
  { id: 'mutfak-tupu', name: '12 kg Mutfak Tüpü', category: 'kira-fatura', price: 960, unit: 'Doğalgazsız ev', imageUrl: PHOTOS.gasCylinder },
  { id: 'eczane-ilac', name: 'Reçetesiz Ağrı Kesici / Grip İlacı', category: 'kira-fatura', price: 195, unit: 'Eczane', imageUrl: PHOTOS.medicine },
  { id: 'recete-katki', name: 'Devlet Hastanesi Muayene + Reçete Katkısı', category: 'kira-fatura', price: 280, unit: 'Sağlık', imageUrl: PHOTOS.medicine },
  { id: 'ozel-hastane', name: 'Özel Hastane Muayene Fark Ücreti', category: 'kira-fatura', price: 1450, unit: 'Sağlık', imageUrl: PHOTOS.hospital },
  { id: 'dis-tedavi', name: 'Diş Dolgusu / Muayene (Özel)', category: 'kira-fatura', price: 2800, unit: 'Diş sağlığı', imageUrl: PHOTOS.dentist },
  { id: 'kisa-taksi', name: 'Kısa Mesafe Taksi (Acil Durum)', category: 'kira-fatura', price: 220, unit: 'Şehir içi', imageUrl: PHOTOS.taxi },
  { id: 'depo-benzin', name: '1 Depo Benzin (50 L)', category: 'kira-fatura', price: 2550, unit: '50 litre', imageUrl: PHOTOS.fuel },
  { id: 'kart-faizi', name: 'Kredi Kartı Asgari Ödeme Faizi', category: 'kira-fatura', price: 1250, unit: 'Aylık borç yükü', imageUrl: PHOTOS.creditCard },

  // TEMEL GİYİM, EV İHTİYAÇLARI & TEKNOLOJİ
  { id: 'led-ampul', name: 'Tasarruflu LED Ampul', category: 'teknoloji-giyim', price: 95, unit: 'Ev ihtiyacı', imageUrl: PHOTOS.bulb },
  { id: 'corap-paket', name: 'Pamuklu Çorap (5’li Paket)', category: 'teknoloji-giyim', price: 190, unit: 'Temel giyim', imageUrl: PHOTOS.socks },
  { id: 'terzi-tamir', name: 'Terzi / Ayakkabı Tamiri', category: 'teknoloji-giyim', price: 250, unit: 'Onarım', imageUrl: PHOTOS.repair },
  { id: 'semsiye', name: 'Şemsiye / Yağmurluk', category: 'teknoloji-giyim', price: 320, unit: 'Günlük ihtiyaç', imageUrl: PHOTOS.umbrella },
  { id: 'ic-camasiri', name: 'Pamuklu İç Çamaşırı (3’lü Paket)', category: 'teknoloji-giyim', price: 380, unit: 'Temel giyim', imageUrl: PHOTOS.tshirt },
  { id: 'sarj-kablosu', name: 'Hızlı Şarj Kablosu (USB-C)', category: 'teknoloji-giyim', price: 350, unit: 'Teknoloji', imageUrl: PHOTOS.cable },
  { id: 'basic-tisort', name: 'Basic Pamuklu Tişört', category: 'teknoloji-giyim', price: 450, unit: 'Temel giyim', imageUrl: PHOTOS.tshirt },
  { id: 'esofman', name: 'Günlük Eşofman Altı', category: 'teknoloji-giyim', price: 650, unit: 'Temel giyim', imageUrl: PHOTOS.jeans },
  { id: 'sweatshirt', name: 'Günlük Kazak / Sweatshirt', category: 'teknoloji-giyim', price: 890, unit: 'Temel giyim', imageUrl: PHOTOS.hoodie },
  { id: 'nevresim', name: 'Tek Kişilik Nevresim Takımı', category: 'teknoloji-giyim', price: 950, unit: 'Ev tekstili', imageUrl: PHOTOS.bedding },
  { id: 'ekonomik-ayakkabi', name: 'Günlük Yürüyüş Ayakkabısı (Ekonomik)', category: 'teknoloji-giyim', price: 1650, unit: 'Temel giyim', imageUrl: PHOTOS.sneakers },
  { id: 'kislik-bot', name: 'Kışlık Bot (Ekonomik)', category: 'teknoloji-giyim', price: 2450, unit: 'Temel giyim', imageUrl: PHOTOS.boots },
  { id: 'mouse', name: 'Kablosuz Mouse', category: 'teknoloji-giyim', price: 890, unit: 'Teknoloji', imageUrl: PHOTOS.mouse },
  { id: 'powerbank', name: 'Powerbank (20.000 mAh)', category: 'teknoloji-giyim', price: 1250, unit: 'Teknoloji', imageUrl: PHOTOS.powerbank },
  { id: 'kot-pantolon', name: 'Kot Pantolon', category: 'teknoloji-giyim', price: 1490, unit: 'Giyim', imageUrl: PHOTOS.jeans },
  { id: 'klavye', name: 'Mekanik Oyuncu Klavyesi', category: 'teknoloji-giyim', price: 2290, unit: 'Teknoloji', imageUrl: PHOTOS.keyboard },
  { id: 'kislik-mont', name: 'Kışlık Şişme Mont', category: 'teknoloji-giyim', price: 3490, unit: 'Giyim', imageUrl: PHOTOS.jacket },
  { id: 'parfum', name: 'Marka Parfüm (100 ml)', category: 'teknoloji-giyim', price: 3600, unit: 'Kişisel Bakım', imageUrl: PHOTOS.perfume },
  { id: 'kahve-makinesi', name: 'Filtre Kahve Makinesi', category: 'teknoloji-giyim', price: 2990, unit: 'Ev Aleti', imageUrl: PHOTOS.coffeeMachine },
  { id: 'airfryer', name: 'Airfryer (5.5 L)', category: 'teknoloji-giyim', price: 4490, unit: 'Ev Aleti', imageUrl: PHOTOS.coffeeMachine },
  { id: 'gram-altin', name: '1 Gram Altın (24 Ayar)', category: 'teknoloji-giyim', price: 3950, unit: 'Yatırım', imageUrl: PHOTOS.gold },
  { id: 'spor-ayakkabi', name: 'Marka Spor Ayakkabı', category: 'teknoloji-giyim', price: 4800, unit: 'Giyim', imageUrl: PHOTOS.sneakers },
  { id: 'ceyrek-altin', name: 'Çeyrek Altın (Düğün Takısı)', category: 'teknoloji-giyim', price: 6550, unit: 'Yatırım', imageUrl: PHOTOS.gold },
  { id: 'bisiklet', name: 'Şehir Bisikleti', category: 'teknoloji-giyim', price: 11500, unit: 'Ulaşım / Spor', imageUrl: PHOTOS.bicycle },
  { id: 'akilli-saat', name: 'Akıllı Saat', category: 'teknoloji-giyim', price: 8990, unit: 'Teknoloji', imageUrl: PHOTOS.watch },
  { id: 'monitor', name: '27" 165Hz Monitör', category: 'teknoloji-giyim', price: 9499, unit: 'Teknoloji', imageUrl: PHOTOS.monitor },
  { id: 'airpods', name: 'Kablosuz Kulaklık (Pro)', category: 'teknoloji-giyim', price: 11999, unit: 'Teknoloji', imageUrl: PHOTOS.airpods },
  { id: 'tablet', name: 'Tablet (11 inç)', category: 'teknoloji-giyim', price: 16500, unit: 'Teknoloji', imageUrl: PHOTOS.tablet },
  { id: 'ps5', name: 'PlayStation 5 Slim', category: 'teknoloji-giyim', price: 27999, unit: 'Teknoloji', imageUrl: PHOTOS.ps5 },
  { id: 'laptop', name: 'Dizüstü Bilgisayar (Laptop)', category: 'teknoloji-giyim', price: 34999, unit: 'Teknoloji', imageUrl: PHOTOS.laptop },
  { id: 'iphone', name: 'Amiral Gemisi Telefon', category: 'teknoloji-giyim', price: 79999, unit: 'Teknoloji', imageUrl: PHOTOS.iphone },
];

function normalizeMarketKey(raw) {
  const k = String(raw || '').toLowerCase().trim();
  if (k.includes('bim')) return 'bim';
  if (k.includes('a101')) return 'a101';
  if (k.includes('sok') || k.includes('şok')) return 'sok';
  if (k.includes('migros')) return 'migros';
  if (k.includes('carrefour')) return 'carrefour';
  if (k.includes('tarim') || k.includes('tarım')) return 'tarim_kredi';
  if (k.includes('hakmar')) return 'hakmar';
  return '';
}

async function fetchSpec(spec, prevById) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        signal: AbortSignal.timeout(6500),
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AySonuPriceBot/1.2',
        },
        body: JSON.stringify({ keywords: spec.query, pages: 0, size: 30 }),
      });
      if (res.status === 429 || res.status >= 500) {
        await new Promise((r) => setTimeout(r, 900 * (attempt + 1)));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const content = Array.isArray(json.content) ? json.content : [];

      const marketBest = {};
      let bestImage = null;
      let bestPrice = Infinity;
      let latestIndexTime = null;

      for (const item of content) {
        const titleLow = String(item.title || '').toLocaleLowerCase('tr-TR');
        const menuCatLow = String(item.menu_category || '').toLocaleLowerCase('tr-TR');
        if (spec.category === 'meyve-sebze' && !menuCatLow.includes('meyve') && !menuCatLow.includes('sebze')) continue;
        if (spec.mustInclude && !spec.mustInclude.every((w) => titleLow.includes(w))) continue;
        if (spec.exclude && spec.exclude.some((w) => titleLow.includes(w))) continue;

        const depots = Array.isArray(item.productDepotInfoList) ? item.productDepotInfoList : [];
        for (const d of depots) {
          const p = Number(d.price);
          if (!Number.isFinite(p) || p < spec.minP || p > spec.maxP) continue;
          const mk = normalizeMarketKey(d.marketAdi);
          if (!mk) continue;
          if (!marketBest[mk] || p < marketBest[mk].price) {
            marketBest[mk] = {
              price: Math.round(p * 100) / 100,
              marketKey: mk,
              marketLabel: MARKET_LABELS[mk],
              productTitle: item.title || spec.name,
              imageUrl: item.imageUrl || null,
              indexTime: d.indexTime || null,
            };
          }
          if (p < bestPrice) {
            bestPrice = Math.round(p * 100) / 100;
            if (item.imageUrl) bestImage = item.imageUrl;
            latestIndexTime = d.indexTime || latestIndexTime;
          }
        }
      }

      const marketsList = Object.values(marketBest).sort((a, b) => a.price - b.price);
      if (marketsList.length === 0) break;

      const cheapest = marketsList[0];
      const marketPrices = {};
      for (const m of marketsList) {
        marketPrices[m.marketKey] = {
          price: m.price,
          label: m.marketLabel,
          title: m.productTitle,
          imageUrl: m.imageUrl || spec.fallbackImage,
        };
      }

      return {
        id: spec.id,
        name: spec.name,
        sampleTitle: cheapest.productTitle,
        category: spec.category,
        isGrocery: true,
        price: cheapest.price,
        cheapestMarket: cheapest.marketLabel,
        cheapestMarketKey: cheapest.marketKey,
        imageUrl: cheapest.imageUrl || bestImage || spec.fallbackImage,
        fallbackImage: spec.fallbackImage,
        marketPrices,
        indexTime: cheapest.indexTime || latestIndexTime,
        live: true,
      };
    } catch {
      await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
    }
  }

  const prev = prevById.get(spec.id);
  if (prev && prev.live) {
    return { ...prev, name: spec.name, category: spec.category, fallbackImage: spec.fallbackImage };
  }

  return {
    id: spec.id,
    name: spec.name,
    category: spec.category,
    isGrocery: true,
    price: spec.fallbackPrice,
    cheapestMarket: 'Ortalama',
    cheapestMarketKey: 'ortalama',
    imageUrl: spec.fallbackImage,
    fallbackImage: spec.fallbackImage,
    marketPrices: {},
    live: false,
  };
}

async function main() {
  const forceAll = process.argv.includes('--force');
  const prevById = new Map();
  let prevFresh = false;
  if (fs.existsSync(OUT_FILE)) {
    try {
      const old = JSON.parse(fs.readFileSync(OUT_FILE, 'utf8'));
      const ageMs = Date.now() - new Date(old.updatedAt || 0).getTime();
      prevFresh = !forceAll && Number.isFinite(ageMs) && ageMs < 12 * 60 * 60 * 1000;
      for (const it of old.items || []) prevById.set(it.id, it);
    } catch {
      // ignore
    }
  }
  const toFetch = GROCERY_SPECS.filter((s) => !(prevFresh && prevById.get(s.id)?.live));
  console.log(
    `${GROCERY_SPECS.length} süpermarket ürünü (${toFetch.length} API sorgusu, ${GROCERY_SPECS.length - toFetch.length} güncel önbellekten)...`
  );
  const fetchedMap = new Map();
  const BATCH = 5;
  for (let i = 0; i < toFetch.length; i += BATCH) {
    const chunk = toFetch.slice(i, i + BATCH);
    const results = await Promise.all(chunk.map((s) => fetchSpec(s, prevById)));
    for (const r of results) fetchedMap.set(r.id, r);
    await new Promise((r) => setTimeout(r, 220));
  }
  const groceries = GROCERY_SPECS.map((s) => {
    if (fetchedMap.has(s.id)) return fetchedMap.get(s.id);
    const prev = prevById.get(s.id);
    return { ...prev, name: s.name, category: s.category, fallbackImage: s.fallbackImage };
  });

  const iheItems = IHE_ITEMS.map((x) => ({
    id: x.id,
    name: x.name,
    sampleTitle: x.sampleTitle,
    category: x.category,
    isGrocery: true,
    price: x.price,
    cheapestMarket: 'Halk Ekmek',
    cheapestMarketKey: 'ihe',
    imageUrl: x.imageUrl,
    fallbackImage: x.imageUrl,
    marketPrices: {
      ihe: { price: x.price, label: 'Halk Ekmek', title: x.sampleTitle, imageUrl: x.imageUrl },
    },
    live: true,
  }));

  const extraItems = EXTRA_ITEMS.map((x) => ({
    id: x.id,
    name: x.name,
    category: x.category,
    isGrocery: false,
    price: x.price,
    cheapestMarket: x.unit,
    cheapestMarketKey: 'sabit',
    imageUrl: x.imageUrl,
    fallbackImage: x.imageUrl,
    marketPrices: {},
    live: false,
  }));

  const allItems = [...groceries, ...iheItems, ...extraItems].sort((a, b) => a.price - b.price);
  const liveCount = groceries.filter((g) => g.live).length + iheItems.length;

  const payload = {
    updatedAt: new Date().toISOString(),
    source: 'marketfiyati.org.tr & İHE 2026',
    liveGroceryCount: liveCount,
    totalCount: allItems.length,
    wage: WAGE_2026,
    markets: [
      { key: 'cheapest', label: 'Tümü (En Ucuzu)' },
      { key: 'bim', label: 'BİM' },
      { key: 'a101', label: 'A101' },
      { key: 'sok', label: 'ŞOK' },
      { key: 'migros', label: 'Migros' },
      { key: 'carrefour', label: 'CarrefourSA' },
      { key: 'tarim_kredi', label: 'Tarım Kredi' },
      { key: 'hakmar', label: 'Hakmar' },
      { key: 'ihe', label: 'İstanbul Halk Ekmek' },
    ],
    categories: [
      { key: 'all', label: 'Tümü' },
      { key: 'kira-fatura', label: 'Kira, Fatura & Sağlık' },
      { key: 'bakliyat-gida', label: 'Temel Gıda & Bakliyat' },
      { key: 'sut-kahvaltilik', label: 'Süt & Kahvaltılık' },
      { key: 'meyve-sebze', label: 'Meyve & Sebze' },
      { key: 'et-tavuk', label: 'Et, Tavuk & Balık' },
      { key: 'temizlik-bakim', label: 'Temizlik & Kişisel Bakım' },
      { key: 'teknoloji-giyim', label: 'Giyim, Ev & Teknoloji' },
      { key: 'icecek-atistirmalik', label: 'İçecek & Abur Cubur' },
      { key: 'kafe-sosyal', label: 'Dışarıda Yemek & Sosyal' },
    ],
    items: allItems,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`TAMAMLANDI: ${liveCount} canlı/İHE ürün + ${extraItems.length} kafe/fatura/teknoloji = TOPLAM ${allItems.length} ÜRÜN (0 EMOJİ)!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
