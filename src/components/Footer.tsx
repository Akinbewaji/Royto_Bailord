import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, Mail, Database, Sparkles, Check } from 'lucide-react';

interface FooterProps {
  onSelectCategory: (cat: string) => void;
  onOpenOrderHistory: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectCategory, onOpenOrderHistory }) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setTimeout(() => {
      setNewsletterEmail('');
      setSubscribed(false);
    }, 4000);
  };

  return (
    <footer className="bg-neutral-950 text-white border-t border-neutral-800 mt-20 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-neutral-800">
          
          {/* Brand Info (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#007FC7] text-white rounded-lg flex items-center justify-center font-serif font-black text-lg shadow-sm">
                B
              </div>
              <div>
                <span className="font-serif font-bold text-xl tracking-tight text-white block">
                  BAILORD
                </span>
                <span className="text-[10px] tracking-[0.25em] text-[#007FC7] uppercase font-semibold block -mt-1">
                  EST. 2026
                </span>
              </div>
            </div>

            <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed max-w-sm">
              Bailord crafts enduring everyday essentials at the crossroads of acoustic engineering, heirloom leathercraft, and minimalist interior architecture.
            </p>

            <div className="pt-2 flex flex-col gap-2 text-xs text-neutral-400">
              <div className="flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-emerald-400" />
                <span>Neon PostgreSQL Database Persistence</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#007FC7]" />
                <span>Mailgun Automated Email Confirmations</span>
              </div>
            </div>
          </div>

          {/* Collections */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-200">
              Collections
            </h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>
                <button onClick={() => onSelectCategory('Tech & Audio')} className="hover:text-white transition-colors">
                  Tech &amp; Audio
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('Bags & Travel')} className="hover:text-white transition-colors">
                  Bags &amp; Travel
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('Accessories')} className="hover:text-white transition-colors">
                  Timepieces &amp; Optics
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('Home & Living')} className="hover:text-white transition-colors">
                  Home &amp; Living
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('Apparel')} className="hover:text-white transition-colors">
                  Knitwear &amp; Apparel
                </button>
              </li>
            </ul>
          </div>

          {/* Client Concierge */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-200">
              Client Concierge
            </h4>
            <ul className="space-y-2 text-xs text-neutral-400">
              <li>
                <button onClick={onOpenOrderHistory} className="hover:text-white transition-colors">
                  Track My Order (Neon DB)
                </button>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Complimentary 30-Day Returns
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Lifetime Craft Warranty
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Carbon-Neutral Shipping
                </span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">
                  Contact Concierge Desk
                </span>
              </li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-200">
              The Bailord Journal
            </h4>
            <p className="text-neutral-400 text-xs leading-relaxed">
              Subscribers receive early access to limited edition artisan drops and private invitations.
            </p>

            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="flex">
                <input
                  type="email"
                  required
                  placeholder="Enter email address"
                  value={newsletterEmail}
                  onChange={e => setNewsletterEmail(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-neutral-900 border border-neutral-800 rounded-l-xl text-white focus:outline-none focus:border-[#007FC7] placeholder:text-neutral-500"
                />
                <button
                  type="submit"
                  className="px-3 bg-[#007FC7] hover:bg-[#006eb0] text-white rounded-r-xl transition-colors flex items-center justify-center"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {subscribed && (
                <p className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
                  <Check className="w-3.5 h-3.5" />
                  Privilege code <strong className="text-white font-mono">WELCOME20</strong> sent!
                </p>
              )}
            </form>
          </div>

        </div>

        {/* Bottom Rights */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>&copy; {new Date().getFullYear()} Bailord Inc. All rights reserved.</p>

          <div className="flex items-center gap-6">
            <span className="hover:text-neutral-400 transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-neutral-400 transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-neutral-400 transition-colors cursor-pointer">Security Compliance</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
