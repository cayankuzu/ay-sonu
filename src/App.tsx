import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CreditCard,
  Download,
  Minus,
  Pencil,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Share2,
  ShoppingBasket,
  X,
} from 'lucide-react';
import { CategoryKey, PriceItem, PricesPayload } from './types';
import { downloadReceiptPng, formatTL, getEffectivePrice, getVerdict } from './utils/format';

type SortMode = 'essential' | 'price-asc' | 'price-desc' | 'cart-only';

const NON_GROCERY_CATEGORIES = new Set<string>(['kafe-sosyal', 'kira-fatura', 'teknoloji-giyim']);

const CATEGORY_PRIORITY: Record<string, number> = {
  'kira-fatura': 1,
  'bakliyat-gida': 2,
  'sut-kahvaltilik': 3,
  'meyve-sebze': 4,
  'et-tavuk': 5,
  'temizlik-bakim': 6,
  'teknoloji-giyim': 7,
  'icecek-atistirmalik': 8,
  'kafe-sosyal': 9,
};

const BILL_ORDER: Record<string, number> = {
  'kira-1plus1': 1,
  'kira-oda': 2,
  'elektrik-fatura': 3,
  'su-fatura': 4,
  'dogalgaz-fatura': 5,
  'telefon-fatura': 6,
  'internet-fatura': 7,
  aidat: 8,
  akbil: 9,
  'damacana-su': 10,
  'eczane-ilac': 11,
  'recete-katki': 12,
  'dogalgaz-yaz': 13,
  'tek-binis': 14,
  'mutfak-tupu': 15,
  'kira-2plus1': 16,
  'ozel-hastane': 17,
  'dis-tedavi': 18,
  'kisa-taksi': 19,
  'depo-benzin': 20,
  'kart-faizi': 21,
};

const BASIC_PRESET: Record<string, number> = {
  'kira-1plus1': 1,
  'elektrik-fatura': 1,
  'su-fatura': 1,
  'dogalgaz-fatura': 1,
  'telefon-fatura': 1,
  'internet-fatura': 1,
  aidat: 1,
  akbil: 1,
  'damacana-su': 3,
  'recete-katki': 1,
  'ihe-normal': 30,
  'yumurta-30': 1,
  'sut-1l': 4,
  'beyaz-peynir': 2,
  'siyah-zeytin': 1,
  'aycicek-1l': 1,
  makarna: 5,
  pirinc: 1,
  bulgur: 1,
  mercimek: 1,
  salca: 1,
  'cay-1kg': 1,
  domates: 3,
  patates: 3,
  sogan: 2,
  'tavuk-gogus': 2,
  'dana-kiyma': 1,
  'tuvalet-kagidi': 1,
  deterjan: 1,
  sampuan: 1,
  'dis-macunu': 1,
  'cop-poseti': 1,
};

function normTr(s: string): string {
  return s.toLocaleLowerCase('tr-TR').normalize('NFKC');
}

function parsePriceInput(raw: string): number | null {
  const cleaned = raw.replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0 || num > 10_000_000) return null;
  return Math.round(num * 100) / 100;
}

function useAnimatedNumber(target: number, durationMs = 200): number {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    let rafId = 0;
    const startVal = display;
    const diff = target - startVal;
    if (Math.abs(diff) < 0.01) {
      setDisplay(target);
      return;
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(startVal + diff * eased);
      if (p < 1) rafId = requestAnimationFrame(tick);
      else setDisplay(target);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return display;
}

const ProductPhoto: React.FC<{ item: PriceItem; src: string }> = ({ item, src }) => {
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  const isPackCdn = currentSrc.includes('cdn.marketfiyati.org.tr');

  return (
    <img
      src={currentSrc}
      alt={item.name}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={isPackCdn ? 'photo-pack' : 'photo-cover'}
      onError={() => {
        if (item.fallbackImage && currentSrc !== item.fallbackImage) {
          setCurrentSrc(item.fallbackImage);
        }
      }}
    />
  );
};

export function App() {
  const [data, setData] = useState<PricesPayload | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [customPrices, setCustomPrices] = useState<Record<string, number>>({});
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [draftPrice, setDraftPrice] = useState<string>('');
  const [selectedMarket, setSelectedMarket] = useState<string>('cheapest');
  const [category, setCategory] = useState<CategoryKey>('all');
  const [search, setSearch] = useState<string>('');
  const [sortMode, setSortMode] = useState<SortMode>('essential');
  const [allowDebt, setAllowDebt] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);

  const receiptRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    fetch('/data/prices.json')
      .then((r) => r.json())
      .then((json: PricesPayload) => setData(json))
      .catch((err) => console.error('Fiyat verisi yüklenemedi:', err));
  }, []);

  const wage = data?.wage.net ?? 28075.5;

  const itemPriceMap = useMemo(() => {
    const map: Record<
      string,
      {
        price: number;
        basePrice: number;
        isCustom: boolean;
        marketLabel: string;
        imageUrl: string;
        hasSelectedMarket: boolean;
      }
    > = {};
    if (!data) return map;
    for (const item of data.items) {
      const eff = getEffectivePrice(item, selectedMarket);
      const hasCustom = Object.prototype.hasOwnProperty.call(customPrices, item.id);
      map[item.id] = {
        ...eff,
        basePrice: eff.price,
        price: hasCustom ? customPrices[item.id] : eff.price,
        isCustom: hasCustom,
      };
    }
    return map;
  }, [data, selectedMarket, customPrices]);

  const spent = useMemo(() => {
    if (!data) return 0;
    let sum = 0;
    for (const item of data.items) {
      const qty = cart[item.id] || 0;
      if (qty > 0) {
        sum += qty * (itemPriceMap[item.id]?.price ?? item.price);
      }
    }
    return Math.round(sum * 100) / 100;
  }, [data, cart, itemPriceMap]);

  const remaining = Math.round((wage - spent) * 100) / 100;
  const animatedRemaining = useAnimatedNumber(remaining);
  const spentPct = (spent / wage) * 100;
  const isDebt = remaining < -0.005;
  const isWarn = !isDebt && remaining < 5000 && spent > 0;
  const customPriceCount = Object.keys(customPrices).length;

  const marketCounts = useMemo(() => {
    const counts: Record<string, number> = { cheapest: data?.items.length ?? 0 };
    if (!data) return counts;
    for (const m of data.markets) {
      if (m.key === 'cheapest') continue;
      counts[m.key] = data.items.filter((it) => Boolean(it.marketPrices?.[m.key])).length;
    }
    return counts;
  }, [data]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    if (!data) return counts;
    for (const it of data.items) {
      const inMarket =
        selectedMarket === 'cheapest' || Boolean(it.marketPrices?.[selectedMarket]);
      if (inMarket) {
        counts.all = (counts.all || 0) + 1;
        counts[it.category] = (counts[it.category] || 0) + 1;
      } else if (NON_GROCERY_CATEGORIES.has(it.category)) {
        counts[it.category] = (counts[it.category] || 0) + 1;
      }
    }
    return counts;
  }, [data, selectedMarket]);

  const handleSelectMarket = (mk: string) => {
    setSelectedMarket(mk);
    if (mk !== 'cheapest' && NON_GROCERY_CATEGORIES.has(category)) {
      setCategory('all');
    }
  };

  const handleSelectCategory = (cat: CategoryKey) => {
    setCategory(cat);
    if (NON_GROCERY_CATEGORIES.has(cat) && selectedMarket !== 'cheapest') {
      setSelectedMarket('cheapest');
    }
  };

  const startEditingPrice = (itemId: string, currentPrice: number) => {
    setEditingPriceId(itemId);
    setDraftPrice(String(currentPrice).replace('.', ','));
  };

  const commitEditingPrice = (itemId: string, basePrice: number) => {
    const parsed = parsePriceInput(draftPrice);
    if (parsed !== null) {
      setCustomPrices((prev) => {
        const next = { ...prev };
        if (Math.abs(parsed - basePrice) < 0.005) {
          delete next[itemId];
        } else {
          next[itemId] = parsed;
        }
        return next;
      });
    }
    setEditingPriceId(null);
  };

  const resetItemPrice = (itemId: string) => {
    setCustomPrices((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    if (editingPriceId === itemId) setEditingPriceId(null);
  };

  const visibleItems = useMemo(() => {
    if (!data) return [];
    const q = normTr(search.trim());

    const filtered = data.items.filter((it) => {
      if (sortMode === 'cart-only' && !(cart[it.id] > 0)) return false;
      if (category !== 'all' && it.category !== category) return false;
      if (selectedMarket !== 'cheapest') {
        if (!it.marketPrices?.[selectedMarket]) return false;
      }
      if (q) {
        const eff = itemPriceMap[it.id];
        const hay = normTr(
          `${it.name} ${it.sampleTitle || ''} ${eff?.marketLabel || ''} ${it.cheapestMarket} ${Object.values(
            it.marketPrices || {}
          )
            .map((m) => `${m.label} ${m.title}`)
            .join(' ')}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      const pa = itemPriceMap[a.id]?.price ?? a.price;
      const pb = itemPriceMap[b.id]?.price ?? b.price;
      if (sortMode === 'essential') {
        const ca = CATEGORY_PRIORITY[a.category] ?? 99;
        const cb = CATEGORY_PRIORITY[b.category] ?? 99;
        if (ca !== cb) return ca - cb;
        if (a.category === 'kira-fatura' && b.category === 'kira-fatura') {
          return (BILL_ORDER[a.id] ?? 99) - (BILL_ORDER[b.id] ?? 99);
        }
        return pa - pb;
      }
      return sortMode === 'price-desc' ? pb - pa : pa - pb;
    });
  }, [data, category, selectedMarket, search, sortMode, cart, itemPriceMap]);

  const setItemQty = (item: PriceItem, rawNext: number) => {
    const price = itemPriceMap[item.id]?.price ?? item.price;
    const currentQty = cart[item.id] || 0;
    const otherSpent = spent - currentQty * price;
    const maxQty =
      allowDebt || price <= 0
        ? 999
        : Math.max(0, Math.floor((wage - otherSpent + 0.001) / price));
    const clamped = Math.max(0, Math.min(maxQty, Math.floor(rawNext || 0)));
    setCart((prev) => {
      const next = { ...prev };
      if (clamped <= 0) delete next[item.id];
      else next[item.id] = clamped;
      return next;
    });
  };

  const applyBasicPreset = () => {
    if (!data) return;
    let budget = wage;
    const nextCart: Record<string, number> = {};
    for (const [id, wantQty] of Object.entries(BASIC_PRESET)) {
      const item = data.items.find((x) => x.id === id);
      if (!item) continue;
      const price = itemPriceMap[id]?.price ?? item.price;
      const canBuy =
        allowDebt || price <= 0
          ? wantQty
          : Math.min(wantQty, Math.floor((budget + 0.001) / price));
      if (canBuy > 0) {
        nextCart[id] = canBuy;
        budget -= canBuy * price;
      }
    }
    setCart(nextCart);
  };

  const receiptLines = useMemo(() => {
    if (!data) return [];
    return data.items
      .filter((it) => (cart[it.id] || 0) > 0)
      .map((it) => {
        const qty = cart[it.id];
        const eff = itemPriceMap[it.id] || {
          price: it.price,
          marketLabel: it.cheapestMarket,
          isCustom: false,
        };
        return {
          id: it.id,
          name: it.name,
          qty,
          unitPrice: eff.price,
          subtotal: Math.round(qty * eff.price * 100) / 100,
          marketLabel: eff.isCustom ? 'Özel fiyat' : eff.marketLabel,
        };
      });
  }, [data, cart, itemPriceMap]);

  const verdict = getVerdict(spent, wage, cart);
  const selectedMarketLabel =
    data?.markets.find((m) => m.key === selectedMarket)?.label ?? 'Tümü (En Ucuzu)';

  const handleShareText = async () => {
    const topItems = receiptLines
      .slice(0, 6)
      .map((l) => `• ${l.name} (${formatTL(l.unitPrice)} × ${l.qty}) — ${formatTL(l.subtotal)}`)
      .join('\n');
    const balLine = isDebt
      ? `Ay Sonu Borç (Eksi Bakiye): ${formatTL(remaining, true)}`
      : `Kalan: ${formatTL(remaining, true)}`;
    const text = `Ay Sonu — Asgariye Sığdır (${data?.wage.year ?? 2026})\nToplam Harcama: ${formatTL(spent, true)} / ${formatTL(wage, true)}\n${balLine}\n${verdict.title}\n\n${topItems}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const updatedDateLabel = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

  if (!data) {
    return (
      <div className="page">
        <div className="hero-card">
          <div className="hero-left">
            <h1 className="hero-title">Ay Sonu — Asgariye Sığdır</h1>
            <p className="hero-sub">Canlı Türk market fiyatları yükleniyor…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      {/* BALANCED EDITORIAL HEADER */}
      <header className="hero-card">
        <div className="hero-left">
          <div className="hero-eyebrow">
            <span className="live-dot" />
            {data.source} · {updatedDateLabel}
          </div>
          <h1 className="hero-title">Ay Sonu — Asgariye Sığdır</h1>
          <p className="hero-sub">
            Asgari maaşla çalışan 1 kişi ay sonunu getirebilir mi? {data.wage.year} net asgari
            ücretini ({formatTL(data.wage.net, true)}) kira, faturalar ve gerçek market fiyatlarıyla
            dene — istersen her ürünün fiyatına tıklayıp kendi tutarını gir.
          </p>
        </div>

        <div className="hero-right">
          <button type="button" className="btn-preset" onClick={applyBasicPreset}>
            <ShoppingBasket size={15} />
            1 Aylık Temel Sepet
          </button>
          <div className="hero-sub-actions">
            {spent > 0 && (
              <button type="button" className="btn-ghost" onClick={() => setCart({})}>
                <RotateCcw size={13} />
                Sepeti Sıfırla
              </button>
            )}
            {customPriceCount > 0 && (
              <button type="button" className="btn-ghost" onClick={() => setCustomPrices({})}>
                <RotateCcw size={13} />
                Özel Fiyatları Sıfırla ({customPriceCount})
              </button>
            )}
          </div>
        </div>
      </header>

      {/* SLEEK STICKY BUDGET BAR */}
      <div className="money-bar-wrap">
        <div className={`money-bar ${isDebt ? 'is-debt' : isWarn ? 'is-warn' : ''}`}>
          <div className="money-left">
            <button
              type="button"
              className="debt-toggle"
              onClick={() => setAllowDebt((v) => !v)}
              title="Bakiye sıfırlanınca kredi kartıyla eksiye düşmeye izin ver"
            >
              <CreditCard size={14} />
              {allowDebt ? 'Eksiye Düş: Açık' : "0'da Dur"}
            </button>
          </div>

          <div className="money-center">
            <div className="money-amount">{formatTL(animatedRemaining, true)}</div>
            <div className="money-sub">
              {spent === 0
                ? `${data.wage.label} · Harcamaya başla`
                : isDebt
                  ? `Kredi Kartı Borcu · Harcanan: ${formatTL(spent, true)} (%${spentPct.toFixed(0)})`
                  : `Harcanan: ${formatTL(spent, true)} (%${spentPct.toFixed(1)})`}
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${Math.max(0, Math.min(100, 100 - spentPct))}%` }}
              />
            </div>
          </div>

          <div className="money-right">
            {receiptLines.length > 0 && (
              <button
                type="button"
                className="receipt-jump-btn"
                onClick={() => receiptRef.current?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Receipt size={15} />
                Fişi Gör ({receiptLines.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* COMPACT SEARCH & FILTER PANEL */}
      <section className="filter-bar" aria-label="Arama ve Filtreler">
        <div className="search-sort-row">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Ürün, fatura, marka veya market ara... (ör. kira, elektrik, telefon, halk ekmek)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                aria-label="Aramayı temizle"
                onClick={() => setSearch('')}
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            className="sort-select"
            aria-label="Sıralama"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
          >
            <option value="essential">Temel İhtiyaçlar Önce</option>
            <option value="price-asc">Ucuzdan Pahalıya</option>
            <option value="price-desc">Pahalıdan Ucuza</option>
            <option value="cart-only">Sepettekiler ({receiptLines.length})</option>
          </select>

          {search.trim() && <span className="results-count">{visibleItems.length} sonuç</span>}
        </div>

        <div className="filter-group">
          <span className="strip-label">Kategori</span>
          <div className="chip-list">
            {data.categories.map((c) => (
              <button
                key={c.key}
                type="button"
                className={`chip ${category === c.key ? 'is-cat-active' : ''}`}
                onClick={() => handleSelectCategory(c.key as CategoryKey)}
              >
                {c.label}
                <span className="chip-count">{categoryCounts[c.key] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="filter-divider" />

        <div className="filter-group">
          <span className="strip-label">Market</span>
          <div className="chip-list">
            {data.markets.map((m) => (
              <button
                key={m.key}
                type="button"
                className={`chip chip-subtle ${selectedMarket === m.key ? 'is-market-active' : ''}`}
                onClick={() => handleSelectMarket(m.key)}
              >
                {m.label}
                <span className="chip-count">{marketCounts[m.key] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CLEAN 3-COLUMN PRODUCT GRID (ZERO REDUNDANCY, EDITABLE PRICE + LINE SUBTOTAL) */}
      {visibleItems.length === 0 ? (
        <div className="empty-state">
          <p>Bu arama veya filtreye uygun ürün bulunamadı.</p>
          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              setSearch('');
              setCategory('all');
              setSelectedMarket('cheapest');
              setSortMode('essential');
            }}
          >
            Tüm Ürünleri Göster
          </button>
        </div>
      ) : (
        <main className="items-grid">
          {visibleItems.map((item) => {
            const qty = cart[item.id] || 0;
            const eff = itemPriceMap[item.id] || {
              price: item.price,
              basePrice: item.price,
              isCustom: false,
              marketLabel: item.cheapestMarket,
              imageUrl: item.imageUrl,
              hasSelectedMarket: true,
            };
            const lineTotal = Math.round(qty * eff.price * 100) / 100;
            const canBuy = allowDebt || eff.price <= 0 || remaining + 0.001 >= eff.price;
            const marketCount = Object.keys(item.marketPrices || {}).length;
            const isEditing = editingPriceId === item.id;

            return (
              <article key={item.id} className={`item-card ${qty > 0 ? 'in-cart' : ''}`}>
                <div className="item-visual-frame">
                  <ProductPhoto item={item} src={eff.imageUrl} />
                  <span className={`badge-market ${item.live && !eff.isCustom ? 'is-live' : ''}`}>
                    {eff.isCustom ? 'Özel fiyat' : eff.marketLabel}
                  </span>
                </div>

                <div className="item-body">
                  <h2 className="item-name">{item.name}</h2>

                  <div className="item-price-block">
                    {isEditing ? (
                      <div className="price-editor">
                        <span className="price-currency">₺</span>
                        <input
                          type="text"
                          inputMode="decimal"
                          className="price-edit-input"
                          aria-label={`${item.name} özel fiyat`}
                          value={draftPrice}
                          autoFocus
                          onFocus={(e) => e.currentTarget.select()}
                          onChange={(e) => setDraftPrice(e.target.value)}
                          onBlur={() => commitEditingPrice(item.id, eff.basePrice)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEditingPrice(item.id, eff.basePrice);
                            if (e.key === 'Escape') setEditingPriceId(null);
                          }}
                        />
                        <button
                          type="button"
                          className="price-edit-ok"
                          aria-label="Fiyatı kaydet"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            commitEditingPrice(item.id, eff.basePrice);
                          }}
                        >
                          <Check size={13} />
                        </button>
                      </div>
                    ) : (
                      <div className="price-unit-group">
                        <button
                          type="button"
                          className={`price-edit-trigger ${eff.isCustom ? 'is-custom' : ''}`}
                          onClick={() => startEditingPrice(item.id, eff.price)}
                          title="Kendi fiyatını girmek için tıkla"
                        >
                          <span className="item-price">{formatTL(eff.price)}</span>
                          <Pencil size={12} className="price-edit-icon" />
                        </button>
                        {eff.isCustom && (
                          <button
                            type="button"
                            className="price-reset-btn"
                            onClick={() => resetItemPrice(item.id)}
                            title={`Ortalama fiyata dön (${formatTL(eff.basePrice)})`}
                            aria-label="Ortalama fiyata dön"
                          >
                            <RotateCcw size={11} />
                          </button>
                        )}
                      </div>
                    )}

                    {qty > 0 ? (
                      <div className="item-line-total" title={`${formatTL(eff.price)} × ${qty}`}>
                        <span className="line-total-eq">×{qty}</span>
                        <span className="line-total-val">{formatTL(lineTotal)}</span>
                      </div>
                    ) : (
                      <span className="item-meta">
                        {eff.isCustom
                          ? `Ort. ${formatTL(eff.basePrice)}`
                          : item.live && marketCount > 1
                            ? `${marketCount} market`
                            : item.cheapestMarketKey === 'ihe'
                              ? 'İHE 2026'
                              : 'Fiyatı düzenle'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="item-controls">
                  <button
                    type="button"
                    className="btn-step btn-minus"
                    disabled={qty <= 0}
                    aria-label={`${item.name} azalt`}
                    onClick={() => setItemQty(item, qty - 1)}
                  >
                    <Minus size={15} />
                  </button>
                  <input
                    type="number"
                    min={0}
                    className="qty-input"
                    aria-label={`${item.name} adet`}
                    value={qty}
                    onChange={(e) => setItemQty(item, parseInt(e.target.value, 10) || 0)}
                  />
                  <button
                    type="button"
                    className="btn-step btn-plus"
                    disabled={!canBuy}
                    aria-label={`${item.name} ekle`}
                    onClick={() => setItemQty(item, qty + 1)}
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </main>
      )}

      {/* THERMAL RECEIPT */}
      {receiptLines.length > 0 && (
        <section ref={receiptRef} className="receipt-card" aria-label="Alışveriş Fişin">
          <h2 className="receipt-title">Aylık Gider Fişin</h2>
          <div className="receipt-list">
            {receiptLines.map((line) => (
              <div key={line.id} className="receipt-row">
                <div className="receipt-item-col">
                  <span>{line.name}</span>
                  <small className="receipt-unit-note">
                    {formatTL(line.unitPrice)} × {line.qty}
                  </small>
                </div>
                <span className="receipt-cost">{formatTL(line.subtotal)}</span>
              </div>
            ))}
            <div className="receipt-total-block">
              <div className="receipt-total">
                <span>TOPLAM HARCAMA</span>
                <span className="mono">{formatTL(spent, true)}</span>
              </div>
              <div className={`receipt-balance ${isDebt ? 'is-debt' : 'is-pos'}`}>
                <span>{isDebt ? 'AY SONU BORÇ (EKSİ BAKİYE)' : 'KALAN ASGARİ ÜCRET'}</span>
                <span className="mono">{formatTL(remaining, true)}</span>
              </div>
            </div>
          </div>

          <div className={`receipt-verdict ${isDebt ? 'is-debt' : ''}`}>
            <strong>{verdict.title}</strong>
            <span>{verdict.sub}</span>
          </div>

          <div className="receipt-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() =>
                downloadReceiptPng({
                  lines: receiptLines,
                  spent,
                  remaining,
                  wage,
                  marketFilterLabel: selectedMarketLabel,
                  verdictTitle: verdict.title,
                })
              }
            >
              <Download size={16} />
              Fişi PNG İndir (Story)
            </button>
            <button type="button" className="btn-outline" onClick={handleShareText}>
              {copied ? <Check size={15} /> : <Share2 size={15} />}
              {copied ? 'Kopyalandı!' : 'Özeti Kopyala'}
            </button>
          </div>
        </section>
      )}

      <footer className="footer-note">
        Market fiyatları <strong>marketfiyati.org.tr</strong> ve <strong>İstanbul Halk Ekmek</strong>{' '}
        2026 güncel verisiyle otomatik yenilenir · Tüm fiyatlar kişisel bütçene göre düzenlenebilir.
      </footer>
    </div>
  );
}

export default App;
