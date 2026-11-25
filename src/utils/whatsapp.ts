import type { ProductOrService } from '../data/businessData';

export interface SelectedBasketItem {
  item: ProductOrService;
  quantity: number;
}

export interface CustomRequestPayload {
  fullName: string;
  category: string;
  details: string;
  budget?: string;
  location?: string;
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function formatSelectedItemsMessage(
  _brandName: string,
  items: SelectedBasketItem[],
  customerName?: string,
  customerNote?: string
): string {
  const lines: string[] = [
    'Hello DR TEE MONEY, I would like to place an order / make an inquiry:',
    '',
  ];

  let estimatedTotal = 0;
  let hasQuoteOnlyItem = false;

  items.forEach(({ item, quantity }, index) => {
    const qtyLabel = item.isQuantityBased ? `x${quantity}` : '(Vehicle / Service Inquiry)';
    let linePrice = item.price;

    if (typeof item.numericPrice === 'number') {
      const subtotal = item.numericPrice * quantity;
      estimatedTotal += subtotal;
      if (item.isQuantityBased && quantity > 1) {
        linePrice = `${item.price} each (${formatNaira(subtotal)})`;
      }
    } else {
      hasQuoteOnlyItem = true;
    }

    lines.push(`${index + 1}. *${item.title}* ${qtyLabel} — ${linePrice}`);
  });

  lines.push('');

  if (estimatedTotal > 0) {
    const suffix = hasQuoteOnlyItem ? ' (+ quote-based items)' : '';
    lines.push(`*Estimated Total:* ${formatNaira(estimatedTotal)}${suffix}`);
  }

  if (customerName?.trim()) {
    lines.push(`*Name:* ${customerName.trim()}`);
  }

  if (customerNote?.trim()) {
    lines.push(`*Delivery / Location Note:* ${customerNote.trim()}`);
  }

  lines.push('', 'Please let me know availability and next steps. Thank you!');

  return lines.join('\n');
}

export function formatCustomRequestMessage(
  _brandName: string,
  payload: CustomRequestPayload
): string {
  const lines: string[] = [
    'Hello DR TEE MONEY, I have a *Custom Request*:',
    '',
    `*Name:* ${payload.fullName.trim()}`,
    `*Category:* ${payload.category}`,
    `*What I Need:* ${payload.details.trim()}`,
  ];

  if (payload.budget?.trim()) {
    lines.push(`*Preferred Budget:* ${payload.budget.trim()}`);
  }

  if (payload.location?.trim()) {
    lines.push(`*City / Location:* ${payload.location.trim()}`);
  }

  lines.push('', 'Please share availability, options, and best price. Thank you!');

  return lines.join('\n');
}
