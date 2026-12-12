import { CONFIG, OPTIONS, type PackItem } from '../data/pricing.ts';

const cfaFormatter = new Intl.NumberFormat('fr-FR');

/** Formate un montant en FCFA avec séparateur de milliers et espace insécable. */
export function formatCFA(amount: number): string {
  return `${cfaFormatter.format(Math.round(amount))}\u00A0FCFA`;
}

export interface OptionSelection {
  quantities: Record<string, number>;
  toggles: string[];
  choices: Record<string, number | null>;
}

export interface QuoteLine {
  id: string;
  label: string;
  quantity?: number;
  amount: number;
  note?: string;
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
      const qty = Math.max(0, Math.floor(selection.quantities[option.id] ?? 0));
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
        lines.push({
          id: option.id,
          label: option.name,
          amount: option.unitPrice,
        });
        if (option.expressDelivery) {
          delivery = option.expressDelivery;
        }
      }
    } else if (option.type === 'choice') {
      const chosen = selection.choices[option.id];
      if (chosen !== null && chosen !== undefined && option.choices.includes(chosen)) {
        lines.push({
          id: option.id,
          label: option.name,
          amount: chosen,
          note: option.note,
        });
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
      const noteSuffix = line.note ? ` (${line.note})` : '';
      lines.push(`- ${line.label}${qtySuffix} : +${formatCFA(line.amount)}${noteSuffix}`);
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
