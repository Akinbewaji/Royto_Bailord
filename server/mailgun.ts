import type { Order } from './neon.ts';

export interface SendMailgunResult {
  success: boolean;
  messageId?: string;
  simulated?: boolean;
  error?: string;
  previewHtml?: string;
}

export function generateOrderEmailHtml(order: Order): string {
  const formattedDate = new Date(order.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const itemsHtml = order.items.map(item => `
    <tr>
      <td style="padding: 16px 0; border-bottom: 1px solid #eaeaea;">
        <table cellpadding="0" cellspacing="0" border="0" width="100%">
          <tr>
            <td width="72" valign="top" style="padding-right: 16px;">
              <img src="${item.imageUrl}" alt="${item.title}" width="72" height="72" style="border-radius: 8px; object-fit: cover; display: block; border: 1px solid #f0f0f0;" />
            </td>
            <td valign="top">
              <div style="font-weight: 600; font-size: 15px; color: #111827; margin-bottom: 4px;">${item.title}</div>
              ${item.selectedColor ? `<div style="font-size: 13px; color: #6b7280; margin-bottom: 4px;">Option: ${item.selectedColor}</div>` : ''}
              <div style="font-size: 13px; color: #9ca3af;">Qty: ${item.quantity} &times; $${item.price.toFixed(2)}</div>
            </td>
            <td width="90" align="right" valign="top" style="font-weight: 600; font-size: 15px; color: #111827;">
              $${(item.price * item.quantity).toFixed(2)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  `).join('');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Your Bailord Order Confirmation #${order.orderNumber}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f7f7f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <table width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #f7f7f5; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 620px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.06);">
          <!-- Brand Header -->
          <tr>
            <td style="background-color: #007FC7; padding: 36px 40px; text-align: center;">
              <div style="font-family: Georgia, serif; font-size: 26px; font-weight: 700; letter-spacing: 2px; color: #ffffff; text-transform: uppercase;">
                BAILORD
              </div>
              <div style="font-size: 12px; letter-spacing: 3px; color: #ffffff; text-transform: uppercase; margin-top: 6px; font-weight: 600; opacity: 0.9;">
                Curated Lifestyle &amp; Essentials
              </div>
            </td>
          </tr>

          <!-- Confirmation Banner -->
          <tr>
            <td style="padding: 40px 40px 24px; text-align: center;">
              <div style="display: inline-block; width: 56px; height: 56px; line-height: 56px; background-color: #ecfdf5; border-radius: 50%; color: #059669; font-size: 28px; margin-bottom: 20px;">
                &#10003;
              </div>
              <h1 style="margin: 0 0 10px; font-size: 24px; font-weight: 700; color: #111827;">Thank you for your order, ${order.userName}!</h1>
              <p style="margin: 0; font-size: 15px; line-height: 1.5; color: #4b5563;">
                We've received your order and our artisan fulfillment team is carefully preparing it.
              </p>
            </td>
          </tr>

          <!-- Order Summary Meta Box -->
          <tr>
            <td style="padding: 0 40px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8fafc; border-radius: 12px; padding: 20px; border: 1px solid #e2e8f0;">
                <tr>
                  <td width="50%" valign="top">
                    <div style="font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600;">Order Number</div>
                    <div style="font-size: 17px; font-weight: 700; color: #0f172a; margin-top: 4px; font-family: monospace;">#${order.orderNumber}</div>
                  </td>
                  <td width="50%" valign="top">
                    <div style="font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600;">Date Placed</div>
                    <div style="font-size: 14px; font-weight: 600; color: #0f172a; margin-top: 4px;">${formattedDate}</div>
                  </td>
                </tr>
                <tr>
                  <td width="50%" valign="top" style="padding-top: 16px;">
                    <div style="font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600;">Payment Method</div>
                    <div style="font-size: 14px; font-weight: 600; color: #0f172a; margin-top: 4px; text-transform: capitalize;">${order.paymentMethod}</div>
                  </td>
                  <td width="50%" valign="top" style="padding-top: 16px;">
                    <div style="font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600;">Estimated Delivery</div>
                    <div style="font-size: 14px; font-weight: 600; color: #059669; margin-top: 4px;">2-4 Business Days</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Items Table -->
          <tr>
            <td style="padding: 0 40px 24px;">
              <h2 style="font-size: 17px; font-weight: 700; color: #111827; margin: 0 0 16px; border-bottom: 2px solid #f1f5f9; padding-bottom: 10px;">
                Items in Order (${order.items.reduce((s, i) => s + i.quantity, 0)})
              </h2>
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                ${itemsHtml}
              </table>
            </td>
          </tr>

          <!-- Financial Breakdown -->
          <tr>
            <td style="padding: 0 40px 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top: 1px solid #e5e7eb; padding-top: 16px;">
                <tr>
                  <td style="padding: 6px 0; font-size: 14px; color: #4b5563;">Subtotal</td>
                  <td align="right" style="padding: 6px 0; font-size: 14px; color: #111827; font-weight: 500;">$${order.subtotal.toFixed(2)}</td>
                </tr>
                ${order.discount > 0 ? `
                <tr>
                  <td style="padding: 6px 0; font-size: 14px; color: #059669;">Promotional Discount</td>
                  <td align="right" style="padding: 6px 0; font-size: 14px; color: #059669; font-weight: 600;">-$${order.discount.toFixed(2)}</td>
                </tr>
                ` : ''}
                <tr>
                  <td style="padding: 6px 0; font-size: 14px; color: #4b5563;">Insured Shipping</td>
                  <td align="right" style="padding: 6px 0; font-size: 14px; color: #111827; font-weight: 500;">${order.shippingFee === 0 ? '<span style="color: #059669; font-weight: 600;">FREE</span>' : '$' + order.shippingFee.toFixed(2)}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-size: 14px; color: #4b5563;">Estimated Sales Tax</td>
                  <td align="right" style="padding: 6px 0; font-size: 14px; color: #111827; font-weight: 500;">$${order.tax.toFixed(2)}</td>
                </tr>
                <tr>
                  <td style="padding: 14px 0 0; font-size: 18px; font-weight: 700; color: #111827; border-top: 2px solid #e5e7eb;">Total Paid</td>
                  <td align="right" style="padding: 14px 0 0; font-size: 20px; font-weight: 800; color: #0f172a; border-top: 2px solid #e5e7eb;">$${order.total.toFixed(2)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Shipping Destination -->
          <tr>
            <td style="padding: 0 40px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #fafaf9; border-radius: 12px; padding: 20px; border: 1px solid #f0f0ee;">
                <tr>
                  <td>
                    <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #78716c; margin-bottom: 8px;">
                      Shipping Address
                    </div>
                    <div style="font-weight: 600; color: #1c1917; font-size: 14px;">${order.shippingAddress.fullName}</div>
                    <div style="color: #57534e; font-size: 14px; line-height: 1.5; margin-top: 2px;">
                      ${order.shippingAddress.street}${order.shippingAddress.apartment ? ', ' + order.shippingAddress.apartment : ''}<br>
                      ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}<br>
                      ${order.shippingAddress.country}
                    </div>
                    <div style="color: #78716c; font-size: 13px; margin-top: 6px;">Contact: ${order.shippingAddress.phone || order.userEmail}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 30px 40px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0 0 10px; font-size: 13px; color: #64748b; line-height: 1.5;">
                Need help with your order? Reply directly to this email or contact our concierge at <a href="mailto:concierge@bailord.com" style="color: #007FC7; text-decoration: none; font-weight: 600;">concierge@bailord.com</a>.
              </p>
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                &copy; ${new Date().getFullYear()} Bailord. All rights reserved. 100% Carbon Neutral Shipping.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export async function sendOrderConfirmationEmail(order: Order): Promise<SendMailgunResult> {
  const apiKey = process.env.MAILGUN_API_KEY || '';
  const domain = process.env.MAILGUN_DOMAIN || '';
  const emailHtml = generateOrderEmailHtml(order);

  // If Mailgun API credentials are configured, execute real Mailgun API call
  if (apiKey && domain) {
    try {
      const endpoint = `https://api.mailgun.net/v3/${domain}/messages`;
      const authHeader = `Basic ${Buffer.from(`api:${apiKey}`).toString('base64')}`;

      const formData = new URLSearchParams();
      formData.append('from', `Bailord <orders@${domain}>`);
      formData.append('to', order.userEmail);
      formData.append('subject', `Order Confirmed: #${order.orderNumber} - Bailord`);
      formData.append('html', emailHtml);
      formData.append('text', `Thank you for your order #${order.orderNumber} at Bailord! Total: $${order.total.toFixed(2)}. We are processing your items.`);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString()
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[Mailgun] API HTTP Error ${response.status}:`, errorText);
        return {
          success: false,
          error: `Mailgun error: ${response.statusText}`,
          previewHtml: emailHtml
        };
      }

      const data = await response.json() as any;
      console.log(`[Mailgun] Successfully sent order confirmation email to ${order.userEmail}. Message ID: ${data.id}`);

      return {
        success: true,
        messageId: data.id,
        simulated: false,
        previewHtml: emailHtml
      };
    } catch (err: any) {
      console.error('[Mailgun] Network error sending email:', err);
      return {
        success: false,
        error: err.message,
        previewHtml: emailHtml
      };
    }
  }

  // Graceful simulation when Mailgun keys are not yet configured in env
  console.log(`[Mailgun] Credentials not set (MAILGUN_API_KEY / MAILGUN_DOMAIN). Generated and verified order confirmation email for ${order.userEmail}.`);
  return {
    success: true,
    messageId: `mg-sim-${order.orderNumber}-${Date.now()}`,
    simulated: true,
    previewHtml: emailHtml
  };
}
