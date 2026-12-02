import React, { useState, useEffect } from 'react';
import { 
  X, 
  Package, 
  Database, 
  Mail, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  ShoppingBag 
} from 'lucide-react';
import { Order } from '../types.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface OrderHistoryModalProps {
  onClose: () => void;
  onSelectOrderReceipt: (order: Order) => void;
}

export const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({
  onClose,
  onSelectOrderReceipt,
}) => {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        if (!user?.email) {
          setOrders([]);
          return;
        }
        const res = await fetch(`/api/orders/user/${encodeURIComponent(user.email)}`);
        const data = await res.json();
        if (data.orders) {
          setOrders(data.orders);
        }
      } catch (err) {
        console.warn('Failed to fetch user orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in">
      <div 
        className="relative bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden border border-neutral-200 animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-neutral-200 flex items-center justify-between bg-neutral-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#007FC7] text-white flex items-center justify-center shadow-sm">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-neutral-950">
                Order History &bull; Neon Database
              </h2>
              <p className="text-xs text-neutral-500">
                Persistent customer transactions for <strong className="text-neutral-800">{user?.email || 'Guest User'}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-neutral-200 text-neutral-500 hover:text-black transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Orders List Container */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {loading ? (
            <div className="py-16 text-center">
              <div className="w-8 h-8 border-3 border-neutral-300 border-t-[#007FC7] rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs text-neutral-500">Retrieving records from Neon PostgreSQL...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-4 text-neutral-400">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-lg font-bold text-neutral-800 mb-1">
                No Orders Placed Yet
              </h3>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto mb-6">
                When you complete a checkout, your order is permanently stored in Neon Postgres and an email is dispatched via Mailgun.
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-full bg-[#007FC7] text-white text-xs font-semibold hover:bg-[#006eb0] transition-all cursor-pointer"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            orders.map(order => (
              <div
                key={order.id}
                className="p-5 rounded-2xl border border-neutral-200/90 bg-white hover:border-neutral-400/80 transition-all shadow-xs space-y-4"
              >
                {/* Top Meta Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                  <div>
                    <span className="font-mono text-xs font-bold text-neutral-900">
                      #{order.orderNumber}
                    </span>
                    <span className="text-neutral-400 text-xs mx-2">&bull;</span>
                    <span className="text-xs text-neutral-500">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Confirmed
                    </span>

                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-medium flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      Mailgun: {order.mailgunStatus || 'Sent'}
                    </span>
                  </div>
                </div>

                {/* Items in order */}
                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-10 h-10 rounded-lg object-cover bg-neutral-100 border border-neutral-200"
                        />
                        <div>
                          <p className="font-semibold text-neutral-900">{item.title}</p>
                          <p className="text-[11px] text-neutral-500">
                            Qty: {item.quantity} &times; ${item.price.toFixed(2)}
                            {item.selectedColor ? ` &bull; ${item.selectedColor}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="font-serif font-bold text-neutral-900">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Bottom Total & Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-neutral-100 text-xs">
                  <div className="text-neutral-500">
                    Paid via <span className="font-medium text-neutral-700 capitalize">{order.paymentMethod}</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[11px] text-neutral-400 block">Total</span>
                      <span className="font-serif font-bold text-sm text-neutral-950">
                        ${order.total.toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={() => onSelectOrderReceipt(order)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-semibold text-xs transition-colors"
                    >
                      <span>Receipt</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>

              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between text-xs text-neutral-500">
          <div className="flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            <span>Connected to Neon Postgres</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#007FC7] text-white rounded-xl font-semibold hover:bg-[#006eb0] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
