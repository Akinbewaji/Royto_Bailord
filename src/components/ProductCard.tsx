import React, { useState } from 'react';
import { Star, Plus, Check, Eye } from 'lucide-react';
import { Product } from '../types.ts';
import { useCart } from '../context/CartContext.tsx';

interface ProductCardProps {
  product: Product;
  onOpenDetails: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onOpenDetails }) => {
  const { addToCart } = useCart();
  const [selectedColor, setSelectedColor] = useState<string>(
    product.colors && product.colors.length > 0 ? product.colors[0] : ''
  );
  const [addedAnimation, setAddedAnimation] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1, selectedColor);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1200);
  };

  return (
    <div 
      onClick={() => onOpenDetails(product)}
      className="group relative flex flex-col bg-white rounded-2xl border border-neutral-200/80 overflow-hidden hover:border-neutral-400/80 hover:shadow-xl transition-all duration-300 cursor-pointer"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] sm:aspect-square w-full bg-neutral-100 overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Badge */}
        {product.badge && (
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#007FC7]/90 backdrop-blur-sm text-white text-[11px] font-semibold tracking-wider uppercase shadow-xs">
            {product.badge}
          </div>
        )}

        {/* Discount Tag */}
        {product.originalPrice && product.originalPrice > product.price && (
          <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-white text-[#007FC7] border border-[#007FC7]/20 text-[11px] font-bold tracking-tight shadow-xs">
            Save ${(product.originalPrice - product.price).toFixed(0)}
          </div>
        )}

        {/* Overlay Action Buttons */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4 pointer-events-none">
          <div className="pointer-events-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 text-[#007FC7] text-xs font-semibold shadow-md backdrop-blur-xs">
              <Eye className="w-3.5 h-3.5" />
              <span>Details</span>
            </span>
          </div>

          <button
            onClick={handleQuickAdd}
            className={`pointer-events-auto px-4 py-2 rounded-full font-semibold text-xs tracking-wide shadow-lg transition-all flex items-center gap-1.5 ${
              addedAnimation 
                ? 'bg-emerald-600 text-white' 
                : 'bg-[#007FC7] hover:bg-[#006eb0] text-white hover:scale-105'
            }`}
          >
            {addedAnimation ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Quick Add</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="flex flex-col flex-1 p-5">
        
        {/* Category & Rating */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
            {product.category}
          </span>

          <div className="flex items-center gap-1 text-xs text-neutral-700 font-medium">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-neutral-400 text-[11px]">({product.reviewsCount})</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-neutral-900 text-base group-hover:text-[#007FC7] transition-colors line-clamp-1 mb-1">
          {product.title}
        </h3>

        {/* Subtitle */}
        <p className="text-neutral-500 text-xs line-clamp-2 leading-relaxed mb-4 flex-1">
          {product.subtitle || product.description}
        </p>

        {/* Swatches (if available) */}
        {product.colors && product.colors.length > 0 && (
          <div className="flex items-center gap-1.5 mb-3" onClick={e => e.stopPropagation()}>
            <span className="text-[10px] text-neutral-400 font-medium mr-1">Colors:</span>
            {product.colors.map(color => (
              <button
                key={color}
                title={color}
                onClick={() => setSelectedColor(color)}
                className={`text-[10px] px-2 py-0.5 rounded-full border transition-all ${
                  selectedColor === color
                    ? 'border-[#007FC7] bg-[#007FC7] text-white font-medium'
                    : 'border-neutral-200 text-neutral-600 hover:border-[#007FC7] bg-neutral-50'
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        )}

        {/* Pricing Line */}
        <div className="flex items-baseline justify-between pt-2 border-t border-neutral-100">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-neutral-950 font-serif">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-neutral-400 line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <span className="text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
            In Stock
          </span>
        </div>

      </div>
    </div>
  );
};
