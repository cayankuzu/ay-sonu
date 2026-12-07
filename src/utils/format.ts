import { PriceItem } from '../types';

const trMoneyFull = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const trMoneyInt = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatTL(amount: number, forceDecimals = false): string {
  const safe = Math.abs(amount) < 0.005 ? 0 : amount;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const hasCents = Math.abs(abs - Math.round(abs)) > 0.004;
  return `${sign}₺${forceDecimals || hasCents ? trMoneyFull.format(abs) : trMoneyInt.format(Math.round(abs))}`;
}

export function getEffectivePrice(
  item: PriceItem,
  selectedMarket: string
): { price: number; marketLabel: string; imageUrl: string; hasSelectedMarket: boolean } {
  if (
    selectedMarket !== 'cheapest' &&
    item.marketPrices &&
    item.marketPrices[selectedMarket]
  ) {
    const entry = item.marketPrices[selectedMarket];
    return {
      price: entry.price,
      marketLabel: entry.label,
      imageUrl: entry.imageUrl || item.imageUrl,
      hasSelectedMarket: true,
    };
  }
  return {
    price: item.price,
    marketLabel: item.cheapestMarket,
    imageUrl: item.imageUrl,
    hasSelectedMarket: selectedMarket === 'cheapest',
  };
}

export function getVerdict(
  spent: number,
  wage: number,
  cart: Record<string, number>
): { title: string; sub: string; tone: 'good' | 'warn' | 'debt' } {
  const remaining = wage - spent;
  const pct = (spent / wage) * 100;
  const hasRent =
    (cart['kira-oda'] || 0) > 0 ||
    (cart['kira-1plus1'] || 0) > 0 ||
    (cart['kira-2plus1'] || 0) > 0;

  if (spent === 0) {
    return {
      title: 'Henüz harcama yapılmadı',
      sub: 'Ürünleri ekledikçe aylık bütçen ve fişin burada oluşur.',
      tone: 'good',
    };
  }
  if (remaining < -15000) {
    return {
      title: `Ekstre patladı: ${formatTL(remaining, true)} borç!`,
      sub: 'Tek asgari ücretle bu sepet için kredi kartı + ek hesap bile zor yetiyor.',
      tone: 'debt',
    };
  }
  if (remaining < 0) {
    return {
      title: `Ay sonu eksiye düştün (${formatTL(remaining, true)})`,
      sub: hasRent
        ? 'Kira ve temel harcamalar eklenince kredi kartı devreye girdi.'
        : 'Asgari ücret bitti, kalan kısım kredi kartına yazıldı.',
      tone: 'debt',
    };
  }
  if (pct >= 88) {
    return {
      title: 'Ay sonuna ucu ucuna!',
      sub: 'Hesapta sadece çay-simit parası kaldı, ekstra masraf çıkmazsa kurtarıyorsun.',
      tone: 'warn',
    };
  }
  if (pct >= 45) {
    return {
      title: hasRent ? 'Kira çıktı, sıra mutfakta' : 'Sepet doluyor, bakiye eriyor',
      sub: 'Faturaları ve 30 günlük mutfağı tam eklediğinden emin misin?',
      tone: 'warn',
    };
  }
  return {
    title: 'Tasarruf Modu Açık',
    sub: 'Ya ailenle yaşıyorsun ya da kirayı daha sepete eklemedin!',
    tone: 'good',
  };
}

export function downloadReceiptPng(opts: {
  lines: Array<{ name: string; qty: number; subtotal: number; marketLabel: string }>;
  spent: number;
  remaining: number;
  wage: number;
  marketFilterLabel: string;
  verdictTitle: string;
}) {
  const W = 900;
  const rowH = 44;
  const H = Math.max(820, 440 + opts.lines.length * rowH + 220);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isDebt = opts.remaining < 0;

  ctx.fillStyle = '#F6F6F3';
  ctx.fillRect(0, 0, W, H);

  const rx = 68;
  const ry = 52;
  const rw = W - 136;
  const rh = H - 104;
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fillRect(rx, ry, rw, rh);
  ctx.shadowColor = 'transparent';

  ctx.fillStyle = isDebt ? '#E11D48' : '#10B981';
  ctx.fillRect(rx, ry, rw, 10);

  let y = ry + 64;
  ctx.fillStyle = '#111827';
  ctx.font = '800 36px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AY SONU — ASGARİYE SIĞDIR', W / 2, y);

  y += 36;
  ctx.fillStyle = '#6B7280';
  ctx.font = '600 19px "JetBrains Mono", monospace';
  ctx.fillText(`2026 NET ASGARİ ÜCRET FİŞİ · ${opts.marketFilterLabel.toUpperCase()}`, W / 2, y);

  y += 34;
  ctx.strokeStyle = '#D1D5DB';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx + 42, y);
  ctx.lineTo(rx + rw - 42, y);
  ctx.stroke();
  ctx.setLineDash([]);

  y += 42;
  for (const line of opts.lines) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1F2937';
    ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
    const label = line.name.length > 28 ? `${line.name.slice(0, 27)}…` : line.name;
    ctx.fillText(label, rx + 46, y);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#6B7280';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(`x${line.qty}`, rx + rw * 0.65, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#111827';
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.fillText(formatTL(line.subtotal), rx + rw - 46, y);

    y += rowH;
  }

  y += 12;
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx + 42, y);
  ctx.lineTo(rx + rw - 42, y);
  ctx.stroke();

  y += 46;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#111827';
  ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('TOPLAM HARCAMA', rx + 46, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#111827';
  ctx.font = '800 28px "JetBrains Mono", monospace';
  ctx.fillText(formatTL(opts.spent, true), rx + rw - 46, y);

  y += 44;
  ctx.textAlign = 'left';
  ctx.fillStyle = isDebt ? '#E11D48' : '#059669';
  ctx.font = '700 23px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(isDebt ? 'AY SONU BORÇ (EKSİ BAKİYE)' : 'KALAN ASGARİ ÜCRET', rx + 46, y);
  ctx.textAlign = 'right';
  ctx.font = '800 25px "JetBrains Mono", monospace';
  ctx.fillText(formatTL(opts.remaining, true), rx + rw - 46, y);

  y += 58;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#111827';
  ctx.font = '800 23px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(opts.verdictTitle, W / 2, y);

  y += 38;
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText('marketfiyati.org.tr & İHE · fikkis.vercel.app', W / 2, y);

  const link = document.createElement('a');
  link.download = `ay-sonu-fisi-${Math.round(opts.spent)}tl.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
