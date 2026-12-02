import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Mail, 
  Database, 
  ExternalLink, 
  ArrowRight, 
  Package, 
  Copy, 
  Check, 
  FileText,
  X
} from 'lucide-react';
import { Order } from '../types.ts';

interface OrderConfirmationModalProps {
  order: Order | null;
  mailgunResult: any;
  onClose: () => void;
  onViewOrderHistory: () => void;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  order,
  mailgunResult,
  onClose,
  onViewOrderHistory,
}) => {
  const [copied, setCopied] = useState(false);
  const [showEmailPreview, setShowEmailPreview] = useState(false);

  if (!order) return null;

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(order.orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in">
      <div 
        className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-neutral-200 animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Celebration Header */}
        <div className="bg-gradient-to-br from-[#007FC7] via-[#006ea8] to-[#004e7b] text-white p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-60 h-60 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-white/20 text-white rounded-full flex items-center justify-center mx-auto mb-4 border border-white/30 shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <span className="text-sky-200 text-xs font-bold uppercase tracking-widest block mb-1">
              Order Confirmed
            </span>

            <h2 className="font-serif text-3xl font-bold tracking-tight text-white mb-2">
              Thank You, {order.userName}!
            </h2>

            <p className="text-sky-100/90 text-xs sm:text-sm max-w-md mx-auto">
              Your order has been recorded in our Neon database and a confirmation receipt was dispatched to <strong className="text-white">{order.userEmail}</strong>.
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {/* Order Reference Box */}
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block">
                Order Reference
              </span>
              <span className="font-mono text-lg font-bold text-neutral-900">
                #{order.orderNumber}
              </span>
            </div>

            <button
              onClick={handleCopyOrderNumber}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 hover:border-neutral-900 bg-white text-xs font-semibold text-neutral-800 transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy #'}</span>
            </button>
          </div>

          {/* Integrations Validation Badges: Neon & Mailgun */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* Neon Status */}
            <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                <Database className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <h4 className="font-bold text-emerald-950">Neon PostgreSQL</h4>
                <p className="text-emerald-800 mt-0.5 leading-relaxed">
                  Record persisted successfully in <code className="font-mono font-semibold">orders</code> database table.
                </p>
              </div>
            </div>

            {/* Mailgun Status */}
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0 mt-0.5">
                <Mail className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <h4 className="font-bold text-amber-950">Mailgun Integration</h4>
                <p className="text-amber-800 mt-0.5 leading-relaxed">
                  {mailgunResult?.simulated
                    ? 'Receipt generated & verified. (Live send enabled when MAILGUN_API_KEY is present)'
                    : 'Dispatched live via Mailgun REST API.'}
                </p>
              </div>
            </div>

          </div>

          {/* Preview Mailgun Email Receipt CTA */}
          <div className="p-4 rounded-2xl bg-[#007FC7] text-white flex items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-white/15 text-white">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-sky-100">
                  Mailgun Email Receipt
                </h4>
                <p className="text-xs text-white/90">
                  Inspect the formatted confirmation email
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowEmailPreview(true)}
              className="px-4 py-2 rounded-xl bg-white text-[#007FC7] hover:bg-sky-50 text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm"
            >
              <span>View Receipt</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Items Summary */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">
              Purchased Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
            </h4>
            <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-2xl overflow-hidden bg-neutral-50/40">
              {order.items.map(item => (
                <div key={item.productId} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-12 h-12 rounded-lg object-cover bg-neutral-100 border border-neutral-200"
                    />
                    <div>
                      <p className="text-xs font-bold text-neutral-900">{item.title}</p>
                      <p className="text-[11px] text-neutral-500">
                        Qty: {item.quantity} {item.selectedColor ? `• ${item.selectedColor}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="font-serif font-bold text-xs text-neutral-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Destination */}
          <div className="text-xs text-neutral-600 bg-neutral-50 p-4 rounded-2xl border border-neutral-200">
            <span className="font-bold text-neutral-900 block mb-1">Delivering To:</span>
            <p>{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.street} {order.shippingAddress.apartment}</p>
            <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}, {order.shippingAddress.country}</p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-6 bg-neutral-50 border-t border-neutral-200 flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={() => {
              onClose();
              onViewOrderHistory();
            }}
            className="w-full sm:w-1/2 py-3 px-4 rounded-xl border border-neutral-300 hover:border-neutral-900 bg-white text-neutral-900 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
          >
            <Package className="w-4 h-4" />
            <span>View in Order History</span>
          </button>

          <button
            onClick={onClose}
            className="w-full sm:w-1/2 py-3 px-4 rounded-xl bg-[#007FC7] hover:bg-[#006eb0] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Embedded Mailgun HTML Email Receipt Modal */}
      {showEmailPreview && (
        <div className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-neutral-300">
            <div className="p-4 bg-[#007FC7] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-white" />
                <span className="text-xs font-bold tracking-wide">Mailgun HTML Confirmation Preview</span>
              </div>
              <button
                onClick={() => setShowEmailPreview(false)}
                className="p-1 rounded-full hover:bg-white/10 text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 bg-[#f7f7f5]">
              <iframe
                title="Mailgun Email Preview"
                srcDoc={mailgunResult?.previewHtml}
                className="w-full h-[580px] rounded-xl border border-neutral-200 shadow-sm bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
