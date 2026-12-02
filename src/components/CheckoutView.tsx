import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Lock, 
  CreditCard, 
  Truck, 
  Check, 
  Sparkles, 
  AlertCircle,
  Tag
} from 'lucide-react';
import { useCart } from '../context/CartContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { ShippingAddress, Order } from '../types.ts';

interface CheckoutViewProps {
  onBackToShop: () => void;
  onOrderSuccess: (order: Order, mailgunResult: any) => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({ onBackToShop, onOrderSuccess }) => {
  const { 
    items, 
    subtotal, 
    discount, 
    shippingFee, 
    tax, 
    total, 
    promoCode, 
    applyPromoCode, 
    removePromoCode,
    clearCart
  } = useCart();

  const { user, isAuthenticated, loginWithGoogle } = useAuth();

  // Form State
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [street, setStreet] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('United States');

  // Shipping Method
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express' | 'priority'>('standard');
  
  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'google_pay'>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState('');

  // Promo code in checkout
  const [checkoutPromo, setCheckoutPromo] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  // Submission State
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Autofill from Google Auth user if logged in
  useEffect(() => {
    if (user) {
      if (user.email && !email) setEmail(user.email);
      if (user.name && !fullName) {
        setFullName(user.name);
        setCardName(user.name);
      }
    }
  }, [user]);

  // Adjust shipping fee based on method
  let extraShipping = 0;
  if (shippingMethod === 'express') extraShipping = 20;
  if (shippingMethod === 'priority') extraShipping = 35;
  const finalShipping = shippingFee + extraShipping;
  const finalTotal = Math.round((total - shippingFee + finalShipping) * 100) / 100;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutPromo.trim()) return;
    const res = applyPromoCode(checkoutPromo);
    setPromoFeedback(res.message);
    if (res.success) setCheckoutPromo('');
  };

  const handleFormatCardNumber = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').substring(0, 16);
    value = value.replace(/(.{4})/g, '$1 ').trim();
    setCardNumber(value);
  };

  const handleFormatExpiry = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (value.length >= 3) {
      value = `${value.substring(0, 2)}/${value.substring(2)}`;
    }
    setCardExpiry(value);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (items.length === 0) {
      setErrorMessage('Your bag is currently empty. Please add items before checkout.');
      return;
    }

    if (!email || !fullName || !street || !city || !zipCode) {
      setErrorMessage('Please complete all required shipping address fields.');
      return;
    }

    setIsProcessing(true);

    const shippingAddress: ShippingAddress = {
      fullName,
      email,
      phone: phone || '(555) 234-8901',
      street,
      apartment,
      city,
      state: state || 'CA',
      zipCode,
      country
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          shippingAddress,
          paymentMethod: paymentMethod === 'google_pay' ? 'Google Pay' : 'Credit Card (Visa)',
          promoCode,
          userEmail: email,
          userName: fullName
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to place order');
      }

      const data = await response.json();
      clearCart();
      onOrderSuccess(data.order, data.mailgun);
    } catch (err: any) {
      console.error('Order submission error:', err);
      setErrorMessage(err.message || 'An error occurred while creating your order.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6 text-neutral-400">
          <Truck className="w-10 h-10" />
        </div>
        <h2 className="font-serif text-3xl font-bold text-neutral-900 mb-2">
          Your Shopping Bag is Empty
        </h2>
        <p className="text-neutral-500 text-sm max-w-md mx-auto mb-8 leading-relaxed">
          You don't have any items ready for checkout. Browse our curated collection to start building your order.
        </p>
        <button
          onClick={onBackToShop}
          className="px-8 py-3.5 rounded-full bg-[#007FC7] text-white font-semibold text-sm hover:bg-[#006eb0] transition-all"
        >
          Return to Bailord
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Back Link */}
        <button
          onClick={onBackToShop}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-[#007FC7] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Store</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Main Checkout Form Column (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-neutral-200/80">
            
            {/* Checkout Header */}
            <div className="flex items-center justify-between border-b border-neutral-200 pb-6 mb-8">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#007FC7]">
                  Bailord Concierge Checkout
                </span>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 mt-1">
                  Secure Order Details
                </h1>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>SSL Encrypted</span>
              </div>
            </div>

            {/* Google Express Checkout Option */}
            <div className="mb-8 p-5 rounded-2xl bg-neutral-50 border border-neutral-200/90">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#007FC7]" />
                  Express Google Checkout
                </span>
                <span className="text-[11px] text-neutral-500">Google Cloud Console Integration</span>
              </div>

              {isAuthenticated && user ? (
                <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-neutral-200">
                  <div className="flex items-center gap-3">
                    {user.picture ? (
                      <img src={user.picture} alt={user.name} className="w-9 h-9 rounded-full object-cover" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-neutral-900 text-white flex items-center justify-center font-bold text-xs">
                        {user.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-bold text-neutral-900">{user.name}</p>
                      <p className="text-[11px] text-neutral-500">{user.email}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    Autofilled
                  </span>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={loginWithGoogle}
                    className="w-full py-3 px-4 rounded-xl bg-white border border-neutral-300 hover:border-neutral-900 text-neutral-800 font-semibold text-xs flex items-center justify-center gap-2 shadow-2xs transition-all hover:bg-neutral-50"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.14z"/>
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
                      <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                    </svg>
                    <span>Sign In with Google (Redirect)</span>
                  </button>
                  <p className="text-[11px] text-neutral-500 text-center sm:text-left">
                    Syncs address and links order directly to your account.
                  </p>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmitOrder} className="space-y-8">
              
              {/* Error Banner */}
              {errorMessage && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* 1. Contact Information */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900 mb-4 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-neutral-900 text-white text-[11px] flex items-center justify-center font-mono">1</span>
                  Contact Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Email Address (Order Confirmation sent here via Mailgun) *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="your.email@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-neutral-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Mobile Phone (for delivery SMS updates)
                    </label>
                    <input
                      type="tel"
                      placeholder="+1 (555) 019-2834"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-neutral-50/50"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Shipping Address */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900 mb-4 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-neutral-900 text-white text-[11px] flex items-center justify-center font-mono">2</span>
                  Delivery Destination
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Full Recipient Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Alexandra Wright"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-neutral-50/50"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        Street Address *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="742 Evergreen Terrace"
                        value={street}
                        onChange={e => setStreet(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-neutral-50/50"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        Apt / Suite / Floor
                      </label>
                      <input
                        type="text"
                        placeholder="Penthouse 4B"
                        value={apartment}
                        onChange={e => setApartment(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-neutral-50/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="San Francisco"
                        value={city}
                        onChange={e => setCity(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-neutral-50/50"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        State / Province
                      </label>
                      <input
                        type="text"
                        placeholder="CA"
                        value={state}
                        onChange={e => setState(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-neutral-50/50"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        Postal Code *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="94107"
                        value={zipCode}
                        onChange={e => setZipCode(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-neutral-50/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Country
                    </label>
                    <select
                      value={country}
                      onChange={e => setCountry(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-neutral-50/50"
                    >
                      <option value="United States">United States</option>
                      <option value="Canada">Canada</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Germany">Germany</option>
                      <option value="Australia">Australia</option>
                      <option value="Japan">Japan</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 3. Shipping Method Selection */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900 mb-4 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-neutral-900 text-white text-[11px] flex items-center justify-center font-mono">3</span>
                  Shipping Tier
                </h3>

                <div className="space-y-3">
                  <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    shippingMethod === 'standard' ? 'border-neutral-900 bg-neutral-50/80 shadow-xs' : 'border-neutral-200 hover:border-neutral-300'
                  }`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shippingTier"
                        checked={shippingMethod === 'standard'}
                        onChange={() => setShippingMethod('standard')}
                        className="w-4 h-4 text-neutral-900"
                      />
                      <div>
                        <p className="text-xs font-bold text-neutral-900">Standard Insured Courier (2-4 Business Days)</p>
                        <p className="text-[11px] text-neutral-500">Tracked with signature on delivery</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-neutral-900">
                      {shippingFee === 0 ? <strong className="text-emerald-600">FREE</strong> : `$${shippingFee.toFixed(2)}`}
                    </span>
                  </label>

                  <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    shippingMethod === 'express' ? 'border-neutral-900 bg-neutral-50/80 shadow-xs' : 'border-neutral-200 hover:border-neutral-300'
                  }`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shippingTier"
                        checked={shippingMethod === 'express'}
                        onChange={() => setShippingMethod('express')}
                        className="w-4 h-4 text-neutral-900"
                      />
                      <div>
                        <p className="text-xs font-bold text-neutral-900">Express Air Priority (2 Business Days)</p>
                        <p className="text-[11px] text-neutral-500">Guaranteed expedited air route</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-neutral-900">
                      ${(shippingFee + 20).toFixed(2)}
                    </span>
                  </label>

                  <label className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                    shippingMethod === 'priority' ? 'border-neutral-900 bg-neutral-50/80 shadow-xs' : 'border-neutral-200 hover:border-neutral-300'
                  }`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shippingTier"
                        checked={shippingMethod === 'priority'}
                        onChange={() => setShippingMethod('priority')}
                        className="w-4 h-4 text-neutral-900"
                      />
                      <div>
                        <p className="text-xs font-bold text-neutral-900">White-Glove Overnight Concierge (Next Morning)</p>
                        <p className="text-[11px] text-neutral-500">Direct courier with time-window reservation</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-neutral-900">
                      ${(shippingFee + 35).toFixed(2)}
                    </span>
                  </label>
                </div>
              </div>

              {/* 4. Payment Method */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900 mb-4 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-neutral-900 text-white text-[11px] flex items-center justify-center font-mono">4</span>
                  Payment Method
                </h3>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                      paymentMethod === 'card'
                        ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Credit / Debit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('google_pay')}
                    className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                      paymentMethod === 'google_pay'
                        ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9v-2h2v2zm0-4H9V7h2v5z"/>
                    </svg>
                    <span>Google Pay</span>
                  </button>
                </div>

                {paymentMethod === 'card' ? (
                  <div className="p-5 rounded-2xl bg-neutral-50/80 border border-neutral-200 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        Card Number *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          placeholder="4532 8920 1839 2940"
                          value={cardNumber}
                          onChange={handleFormatCardNumber}
                          className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-white font-mono"
                        />
                        <div className="absolute right-3 top-3 flex items-center gap-1 opacity-70">
                          <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">VISA</span>
                          <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">MC</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-neutral-700 mb-1">
                          Expiration (MM/YY) *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="12/28"
                          value={cardExpiry}
                          onChange={handleFormatExpiry}
                          className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-white font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-neutral-700 mb-1">
                          Security Code (CVC) *
                        </label>
                        <input
                          type="password"
                          required
                          maxLength={4}
                          placeholder="•••"
                          value={cardCvc}
                          onChange={e => setCardCvc(e.target.value.replace(/\D/g, ''))}
                          className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-white font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        Name on Card *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Alexandra Wright"
                        value={cardName}
                        onChange={e => setCardName(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-neutral-300 focus:border-neutral-900 focus:outline-none bg-white"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-200 text-center">
                    <p className="text-xs text-neutral-600 mb-2">
                      Ready to charge via connected Google Account:
                    </p>
                    <p className="text-sm font-bold text-neutral-900">
                      {user?.email || email || 'Connected Google Wallet'}
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Biometric verification will occur upon placing order.
                    </p>
                  </div>
                )}
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-4 rounded-2xl bg-[#007FC7] hover:bg-[#006eb0] text-white font-bold text-sm tracking-wide shadow-xl hover:shadow-2xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Persisting to Neon &amp; Sending Mailgun Confirmation...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Place Order &bull; ${finalTotal.toFixed(2)}</span>
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-neutral-400">
                By placing this order, you authorize Bailord to process the payment and transmit an order confirmation via Mailgun to <strong className="text-neutral-600">{email || 'your email'}</strong>.
              </p>
            </form>
          </div>

          {/* Order Summary Column (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-neutral-200/80 sticky top-28 space-y-6">
            <h3 className="font-serif text-lg font-bold text-neutral-900 pb-4 border-b border-neutral-100 flex items-center justify-between">
              <span>Order Summary</span>
              <span className="text-xs font-sans font-semibold text-neutral-500">
                {items.reduce((s, i) => s + i.quantity, 0)} Items
              </span>
            </h3>

            {/* Items Mini List */}
            <div className="max-h-72 overflow-y-auto space-y-4 pr-1 divide-y divide-neutral-100">
              {items.map(item => (
                <div key={`${item.productId}-${item.selectedColor || ''}`} className="pt-3 first:pt-0 flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-14 h-14 rounded-xl object-cover bg-neutral-100 border border-neutral-200"
                    />
                    <span className="absolute -top-1.5 -right-1.5 bg-[#007FC7] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                      {item.quantity}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-semibold text-neutral-900 truncate">{item.title}</h4>
                    {item.selectedColor && (
                      <p className="text-[11px] text-neutral-500">Finish: {item.selectedColor}</p>
                    )}
                  </div>

                  <div className="font-serif font-bold text-xs text-neutral-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code Box */}
            <div className="pt-4 border-t border-neutral-100">
              {promoCode ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl text-xs text-emerald-800">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Tag className="w-3.5 h-3.5 text-emerald-600" />
                    Code {promoCode} Applied (-${discount.toFixed(2)})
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
                    placeholder="Discount code (BAILORD15)"
                    value={checkoutPromo}
                    onChange={e => setCheckoutPromo(e.target.value)}
                    className="flex-1 text-xs px-3 py-2 border border-neutral-300 rounded-xl bg-neutral-50 font-mono uppercase focus:outline-none focus:border-[#007FC7]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#007FC7] text-white text-xs font-semibold rounded-xl hover:bg-[#006eb0] transition-colors"
                  >
                    Apply
                  </button>
                </form>
              )}

              {promoFeedback && !promoCode && (
                <p className="text-[11px] text-neutral-500 mt-1.5">{promoFeedback}</p>
              )}
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-2 text-xs text-neutral-600 pt-4 border-t border-neutral-100">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-neutral-900">${subtotal.toFixed(2)}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Promotional Discount</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping ({shippingMethod})</span>
                <span>{finalShipping === 0 ? <strong className="text-emerald-600 uppercase">FREE</strong> : `$${finalShipping.toFixed(2)}`}</span>
              </div>

              <div className="flex justify-between">
                <span>Estimated Sales Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-base font-bold text-neutral-950 pt-3 border-t border-neutral-200">
                <span>Total Due</span>
                <span className="font-serif text-xl text-neutral-950">${finalTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Assurance Box */}
            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/70 text-[11px] text-neutral-600 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-neutral-800">
                <ShieldCheck className="w-4 h-4 text-[#007FC7]" />
                <span>Bailord Buyer Guarantee</span>
              </div>
              <p>Every shipment is packaged in archival tissue and backed by full transit insurance.</p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
