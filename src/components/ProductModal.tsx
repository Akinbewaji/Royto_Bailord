import React, { useState, useEffect } from 'react';
import { 
  X, 
  Star, 
  ShoppingBag, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Check, 
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { Product, Review } from '../types.ts';
import { useCart } from '../context/CartContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onCheckoutNow: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose, onCheckoutNow }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(false);
  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewAuthor, setReviewAuthor] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewSuccessMessage, setReviewSuccessMessage] = useState<string>('');
  const [addedToast, setAddedToast] = useState<boolean>(false);

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors && product.colors.length > 0 ? product.colors[0] : '');
      setQuantity(1);
      setReviewAuthor(user?.name || '');
      setReviewComment('');
      setReviewSuccessMessage('');
      setShowReviewForm(false);
      loadReviews(product.id);
    }
  }, [product, user]);

  const loadReviews = async (productId: string) => {
    setLoadingReviews(true);
    try {
      const res = await fetch(`/api/products/${productId}`);
      const data = await res.json();
      if (data.reviews) {
        setReviews(data.reviews);
      }
    } catch (e) {
      console.warn('Failed to load reviews:', e);
    } finally {
      setLoadingReviews(false);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !reviewComment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          authorName: reviewAuthor.trim() || 'Verified Customer',
          rating: reviewRating,
          comment: reviewComment.trim()
        })
      });

      const data = await res.json();
      if (data.review) {
        setReviews(prev => [data.review, ...prev]);
        setReviewComment('');
        setShowReviewForm(false);
        setReviewSuccessMessage('Thank you! Your review has been saved in our Neon database.');
        setTimeout(() => setReviewSuccessMessage(''), 5000);
      }
    } catch (err) {
      console.error('Failed to submit review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!product) return null;

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedColor);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2000);
  };

  const handleInstantBuy = () => {
    addToCart(product, quantity, selectedColor);
    onClose();
    onCheckoutNow();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in">
      <div 
        className="relative bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-neutral-200 animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-20 p-2.5 rounded-full bg-white/90 hover:bg-neutral-100 text-neutral-600 hover:text-black transition-all shadow-md"
          aria-label="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto">
          
          {/* Product Image Column */}
          <div className="relative bg-neutral-100 flex flex-col items-center justify-center p-6 md:p-8 border-b md:border-b-0 md:border-r border-neutral-200">
            <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-sm">
              <img
                src={product.imageUrl}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              {product.badge && (
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-semibold uppercase tracking-wider">
                  {product.badge}
                </div>
              )}
            </div>

            {/* Micro Guarantees */}
            <div className="w-full grid grid-cols-3 gap-2 mt-6 pt-4 border-t border-neutral-200/70 text-center text-neutral-600">
              <div className="flex flex-col items-center">
                <Truck className="w-4 h-4 text-[#007FC7] mb-1" />
                <span className="text-[11px] font-medium leading-tight">Free Insured Shipping</span>
              </div>
              <div className="flex flex-col items-center">
                <ShieldCheck className="w-4 h-4 text-[#007FC7] mb-1" />
                <span className="text-[11px] font-medium leading-tight">2-Year Warranty</span>
              </div>
              <div className="flex flex-col items-center">
                <RotateCcw className="w-4 h-4 text-[#007FC7] mb-1" />
                <span className="text-[11px] font-medium leading-tight">30-Day Returns</span>
              </div>
            </div>
          </div>

          {/* Product Details Column */}
          <div className="p-6 md:p-8 flex flex-col justify-between">
            <div>
              {/* Category & Rating */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest">
                  {product.category}
                </span>

                <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-full text-xs font-semibold text-amber-900">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{product.rating.toFixed(1)}</span>
                  <span className="text-amber-700 font-normal">({reviews.length} reviews)</span>
                </div>
              </div>

              {/* Title & Subtitle */}
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-950 leading-tight mb-2">
                {product.title}
              </h2>
              <p className="text-sm text-neutral-600 leading-relaxed mb-4">
                {product.subtitle}
              </p>

              {/* Price Banner */}
              <div className="flex items-baseline gap-3 mb-6 bg-neutral-50 p-3 rounded-xl border border-neutral-200/60">
                <span className="font-serif text-3xl font-extrabold text-neutral-900">
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-neutral-400 line-through">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                )}
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full ml-auto">
                    Save ${(product.originalPrice - product.price).toFixed(2)}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-neutral-700 text-xs sm:text-sm leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Features List */}
              {product.features && product.features.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                    Key Architectural Features
                  </h4>
                  <ul className="space-y-1.5">
                    {product.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-neutral-700">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Color Selection */}
              {product.colors && product.colors.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-neutral-800">Select Finishes:</span>
                    <span className="text-neutral-500">{selectedColor}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                          selectedColor === color
                            ? 'bg-[#007FC7] text-white border-[#007FC7] shadow-xs'
                            : 'bg-white text-neutral-700 border-neutral-200 hover:border-[#007FC7]'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Counter */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-xs font-semibold text-neutral-800">Quantity:</span>
                <div className="flex items-center border border-neutral-200 rounded-lg overflow-hidden bg-neutral-50">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 text-sm font-semibold hover:bg-neutral-200 transition-colors"
                  >
                    -
                  </button>
                  <span className="px-4 py-1 text-xs font-bold text-neutral-900">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-1 text-sm font-semibold hover:bg-neutral-200 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-4 border-t border-neutral-200">
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleAddToCart}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#007FC7] hover:bg-[#006eb0] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{addedToast ? 'Added to Bag!' : 'Add to Bag'}</span>
                </button>

                <button
                  onClick={handleInstantBuy}
                  className="w-full py-3.5 px-4 rounded-xl bg-white border-2 border-[#007FC7] hover:bg-sky-50 text-[#007FC7] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-98"
                >
                  <Sparkles className="w-4 h-4 text-[#007FC7]" />
                  <span>Buy Now</span>
                </button>
              </div>

              {addedToast && (
                <p className="text-center text-xs font-semibold text-emerald-600 animate-in fade-in">
                  &check; Added to bag! Checkout whenever you're ready.
                </p>
              )}
            </div>

            {/* Neon Persisted Reviews Section */}
            <div className="mt-8 pt-6 border-t border-neutral-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-neutral-500" />
                  <h3 className="text-sm font-bold text-neutral-900">
                    Customer Reviews ({reviews.length})
                  </h3>
                </div>

                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="text-xs font-semibold text-[#007FC7] hover:underline"
                >
                  {showReviewForm ? 'Cancel' : '+ Write Review'}
                </button>
              </div>

              {reviewSuccessMessage && (
                <div className="p-3 mb-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                  {reviewSuccessMessage}
                </div>
              )}

              {/* Review Submission Form */}
              {showReviewForm && (
                <form onSubmit={handleAddReview} className="mb-6 p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={reviewAuthor}
                      onChange={e => setReviewAuthor(e.target.value)}
                      placeholder="e.g., Jennifer Lawrence"
                      className="w-full text-xs p-2.5 rounded-lg border border-neutral-300 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Rating</label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setReviewRating(star)}
                          className="p-1"
                        >
                          <Star className={`w-5 h-5 ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-neutral-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Review</label>
                    <textarea
                      required
                      rows={3}
                      value={reviewComment}
                      onChange={e => setReviewComment(e.target.value)}
                      placeholder="Share your experience with this item..."
                      className="w-full text-xs p-2.5 rounded-lg border border-neutral-300 bg-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full py-2 bg-[#007FC7] text-white rounded-lg text-xs font-semibold hover:bg-[#006eb0] transition-colors"
                  >
                    {submittingReview ? 'Saving to Neon DB...' : 'Submit Review'}
                  </button>
                </form>
              )}

              {/* Reviews List */}
              <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                {reviews.length === 0 ? (
                  <p className="text-xs text-neutral-400 italic">No reviews yet. Be the first to review!</p>
                ) : (
                  reviews.map(rev => (
                    <div key={rev.id} className="p-3 rounded-xl bg-neutral-50 border border-neutral-100 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-neutral-900">{rev.authorName}</span>
                        <div className="flex items-center gap-0.5">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                      </div>
                      <p className="text-neutral-600 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
