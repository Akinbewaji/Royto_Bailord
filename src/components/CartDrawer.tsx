import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  ShoppingBag, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Tag 
} from 'lucide-react';
import { useCart } from '../context/CartContext.tsx';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onProceedToCheckout }) => {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    promoCode,
    applyPromoCode,
    removePromoCode,
    subtotal,
    discount,
    shippingFee,
    total,
    amountForFreeShipping,
    freeShippingThreshold
  } = useCart();

  const [inputCode, setInputCode] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ success: boolean; text: string } | null>(null);

  if (!isCartOpen) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const res = applyPromoCode(inputCode);
    setPromoMessage({ success: res.success, text: res.message });
    if (res.success) setInputCode('');
  };

  const freeShippingProgress = Math.min(100, Math.round(((freeShippingThreshold - amountForFreeShipping) / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-neutral-200 animate-in slide-in-from-right duration-300">
          
          {/* Header */}
          <div className="p-6 border-b border-neutral-200 flex items-center justify-between bg-neutral-50/50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-neutral-800" />
              <h2 className="font-serif text-lg font-bold text-neutral-900">
                Shopping Bag ({items.reduce((s, i) => s + i.quantity, 0)})
              </h2>
            </div>

            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 rounded-full hover:bg-neutral-200 text-neutral-500 hover:text-neutral-900 transition-colors"
              aria-label="Close Bag"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="bg-sky-50/80 p-4 border-b border-sky-100">
            <div className="flex items-center justify-between text-xs font-semibold text-neutral-800 mb-1.5">
              <span>
                {amountForFreeShipping > 0 ? (
                  <>Add <strong className="text-[#007FC7]">${amountForFreeShipping.toFixed(2)}</strong> for Free Insured Delivery</>
                ) : (
                  <span className="text-[#007FC7] flex items-center gap-1 font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    You unlocked Complimentary Shipping!
                  </span>
                )}
              </span>
              <span className="text-neutral-500">{freeShippingProgress}%</span>
            </div>
            <div className="w-full bg-neutral-200/80 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-[#007FC7] h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 divide-y divide-neutral-100">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-neutral-500">
                <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400 mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-lg font-bold text-neutral-800 mb-1">Your bag is empty</h3>
                <p className="text-xs text-neutral-500 max-w-xs mb-6">
                  Discover our curated collection of tech, leather goods, and lifestyle essentials.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-6 py-2.5 rounded-full bg-[#007FC7] text-white text-xs font-semibold hover:bg-[#006eb0] transition-all"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              items.map(item => (
                <div key={`${item.productId}-${item.selectedColor || ''}`} className="pt-4 first:pt-0 flex gap-4">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-20 h-20 rounded-xl object-cover bg-neutral-100 border border-neutral-200 shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-xs text-neutral-900 line-clamp-1">
                          {item.title}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.productId, item.selectedColor)}
                          className="text-neutral-400 hover:text-rose-600 transition-colors p-1"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.selectedColor && (
                        <p className="text-[11px] text-neutral-500 mt-0.5">
                          Option: <span className="font-medium text-neutral-700">{item.selectedColor}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-neutral-200 rounded-lg overflow-hidden bg-neutral-50">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1, item.selectedColor)}
                          className="px-2 py-0.5 text-xs text-neutral-600 hover:bg-neutral-200"
                        >
                          -
                        </button>
                        <span className="px-2.5 py-0.5 text-xs font-bold text-neutral-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1, item.selectedColor)}
                          className="px-2 py-0.5 text-xs text-neutral-600 hover:bg-neutral-200"
                        >
                          +
                        </button>
                      </div>

                      <span className="font-serif font-bold text-sm text-neutral-950">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer with Financials & Checkout CTA */}
          {items.length > 0 && (
            <div className="p-6 border-t border-neutral-200 bg-neutral-50/70 space-y-4">
              
              {/* Promo Code Input */}
              <div className="space-y-1.5">
                {promoCode ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl text-xs text-emerald-800">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Tag className="w-3.5 h-3.5 text-emerald-600" />
                      Promo Applied: {promoCode} (-${discount.toFixed(2)})
                    </span>
                    <button
                      onClick={removePromoCode}
                      className="text-neutral-500 hover:text-black font-bold text-xs"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Promo code (e.g. BAILORD15)"
                      value={inputCode}
                      onChange={e => setInputCode(e.target.value)}
                      className="flex-1 text-xs px-3 py-2 border border-neutral-300 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-[#007FC7] uppercase font-mono"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#007FC7] hover:bg-[#006eb0] text-white text-xs font-semibold rounded-xl transition-all"
                    >
                      Apply
                    </button>
                  </form>
                )}

                {promoMessage && !promoCode && (
                  <p className={`text-[11px] ${promoMessage.success ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {promoMessage.text}
                  </p>
                )}
              </div>

              {/* Subtotals */}
              <div className="space-y-1.5 text-xs text-neutral-600 border-t border-neutral-200 pt-3">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-neutral-900">${subtotal.toFixed(2)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? <strong className="text-emerald-600 uppercase">Free</strong> : `$${shippingFee.toFixed(2)}`}</span>
                </div>

                <div className="flex justify-between text-sm font-bold text-neutral-950 pt-2 border-t border-neutral-200">
                  <span>Estimated Total</span>
                  <span className="font-serif text-base text-neutral-950">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  onProceedToCheckout();
                }}
                className="w-full py-4 rounded-2xl bg-[#007FC7] hover:bg-[#006eb0] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-xl hover:shadow-2xl transition-all active:scale-98"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-neutral-500">
                <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
                <span>Encrypted 256-bit SSL Checkout &bull; 100% Guaranteed</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
