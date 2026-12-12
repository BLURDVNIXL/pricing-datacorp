import { CONFIG, OPTIONS, type PackItem } from '../data/pricing.ts';

const cfaFormatter = new Intl.NumberFormat('fr-FR');

/** Formate un montant en FCFA avec séparateur de milliers et espace insécable. */
export function formatCFA(amount: number): string {
  return `${cfaFormatter.format(Math.round(amount))}\u00A0FCFA`;
}

export interface OptionSelection {
  quantities: Record<string, number>;
  toggles: string[];
}

export interface QuoteLine {
  id: string;
  label: string;
  quantity?: number;
  amount: number;
}

export interface QuoteTotals {
  base: number;
  optionsTotal: number;
  lines: QuoteLine[];
  total: number;
  deposit: number;
  balance: number;
  delivery: string;
}

export function computeQuote(pack: PackItem, selection: OptionSelection): QuoteTotals {
  const base = pack.price;
  const lines: QuoteLine[] = [];
  let delivery = pack.delivery;

  for (const option of OPTIONS) {
    if (option.type === 'quantity') {
      const rawQty = Math.floor(selection.quantities[option.id] ?? 0);
      const qty = Math.min(option.max, Math.max(0, rawQty));
      if (qty > 0) {
        lines.push({
          id: option.id,
          label: option.name,
          quantity: qty,
          amount: qty * option.unitPrice,
        });
      }
    } else if (option.type === 'toggle') {
      if (selection.toggles.includes(option.id)) {
        const label =
          pack.id === 'ultra' && option.ultraName ? option.ultraName : option.name;
        lines.push({
          id: option.id,
          label,
          amount: option.unitPrice,
        });
        if (option.expressDelivery) {
          delivery = option.expressDelivery;
        }
      }
    }
  }

  const optionsTotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const total = base + optionsTotal;
  const deposit = Math.round(total * CONFIG.depositRate);
  const balance = total - deposit;

  return {
    base,
    optionsTotal,
    lines,
    total,
    deposit,
    balance,
    delivery,
  };
}

export function buildWhatsAppMessage(pack: PackItem, quote: QuoteTotals): string {
  const lines: string[] = [
    `Bonjour DATA CORP., je souhaite commander le Pack ${pack.name} (${formatCFA(quote.base)}).`,
  ];

  if (quote.lines.length > 0) {
    lines.push('Options sélectionnées :');
    for (const line of quote.lines) {
      const qtySuffix = line.quantity && line.quantity > 1 ? ` ×${line.quantity}` : '';
      lines.push(`- ${line.label}${qtySuffix} : +${formatCFA(line.amount)}`);
    }
  } else {
    lines.push('Options : aucune option ajoutée');
  }

  lines.push(`Délai estimé : ${quote.delivery}`);
  lines.push(`Total estimé : ${formatCFA(quote.total)}`);
  lines.push(`Acompte 50 % à la commande : ${formatCFA(quote.deposit)}`);

  return lines.join('\n');
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  if (!message) {
    return `https://wa.me/${phone}`;
  }
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
