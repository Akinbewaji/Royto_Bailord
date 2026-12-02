import React, { useState, useEffect, useCallback } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

interface Slide {
  id: string;
  tag: string;
  title: string;
  highlight: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  imageAlt: string;
  action: 'explore' | 'bestsellers' | 'category';
  category?: string;
}

const SLIDES: Slide[] = [
  {
    id: 'collection-2026',
    tag: 'Bailord Autumn / Winter 2026',
    title: 'Refined Living.',
    highlight: 'Enduring Craft.',
    subtitle:
      'An uncompromising selection of acoustic tech, heirloom leather travel bags, and artisan home essentials—built to endure for decades.',
    ctaLabel: 'Explore Collection',
    imageUrl:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=80',
    imageAlt: 'Bailord curated flagship collection',
    action: 'explore',
  },
  {
    id: 'tech-audio',
    tag: 'Tech & Audio',
    title: 'Studio-Grade',
    highlight: 'Acoustic Clarity.',
    subtitle:
      'Planar-magnetic wireless headphones and solid American walnut MagCharge stations engineered for seamless everyday performance.',
    ctaLabel: 'Shop Tech & Audio',
    imageUrl:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1800&q=80',
    imageAlt: 'Bailord studio acoustic headphones',
    action: 'category',
    category: 'Tech & Audio',
  },
  {
    id: 'bags-travel',
    tag: 'Bags & Travel',
    title: 'Heirloom Leather',
    highlight: 'Built to Travel.',
    subtitle:
      'Vegetable-tanned full-grain weekender duffels finished with antique brass hardware and TSA-ready proportions.',
    ctaLabel: 'Shop Bags & Travel',
    imageUrl:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1800&q=80',
    imageAlt: 'Bailord heritage leather weekender duffel',
    action: 'category',
    category: 'Bags & Travel',
  },
  {
    id: 'bestsellers',
    tag: 'Client Favorites',
    title: 'Iconic Design.',
    highlight: 'Signature Bestsellers.',
    subtitle:
      'Discover our highest-rated pieces—from sapphire exhibition automatics to artisan pour-over sets—backed by our 2-year craft warranty.',
    ctaLabel: 'View Bestsellers',
    imageUrl:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1800&q=80',
    imageAlt: 'Bailord minimalist automatic timepiece',
    action: 'bestsellers',
  },
];

interface SlideScreenProps {
  onExplore: () => void;
  onFilterBestsellers: () => void;
  onSelectCategory: (category: string) => void;
}

export const SlideScreen: React.FC<SlideScreenProps> = ({
  onExplore,
  onFilterBestsellers,
  onSelectCategory,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const nextSlide = useCallback(() => {
    setActiveIndex(prev => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIndex(prev => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(nextSlide, 5500);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  const handleSlideAction = (slide: Slide) => {
    if (slide.action === 'category' && slide.category) {
      onSelectCategory(slide.category);
      onExplore();
      return;
    }
    if (slide.action === 'bestsellers') {
      onFilterBestsellers();
      return;
    }
    onExplore();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
    setTouchStartX(null);
  };

  return (
    <section
      aria-label="Featured Storefront Slides"
      className="relative overflow-hidden rounded-3xl mx-4 sm:mx-6 lg:mx-8 mt-4 mb-10 shadow-2xl border border-[#007FC7]/25 bg-[#007FC7]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides Track */}
      <div
        className="flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {SLIDES.map(slide => (
          <div
            key={slide.id}
            className="relative w-full shrink-0 min-h-[400px] sm:min-h-[460px] lg:min-h-[500px] flex items-center"
          >
            {/* Background Photography */}
            <img
              src={slide.imageUrl}
              alt={slide.imageAlt}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />

            {/* Bailord Brand Gradient Overlay (#007FC7 to deep azure) */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(105deg, rgba(0, 78, 123, 0.94) 0%, rgba(0, 127, 199, 0.84) 48%, rgba(0, 127, 199, 0.35) 100%)',
              }}
            />

            {/* Slide Content */}
            <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 py-14 sm:py-16">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-semibold tracking-widest uppercase mb-5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{slide.tag}</span>
                </div>

                <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08] mb-4">
                  {slide.title}
                  <br />
                  <span className="text-sky-100">{slide.highlight}</span>
                </h1>

                <p className="text-sky-50/90 text-sm sm:text-base lg:text-lg font-normal leading-relaxed mb-8 max-w-xl">
                  {slide.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => handleSlideAction(slide)}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#007FC7] font-bold text-sm hover:bg-sky-50 hover:shadow-xl transition-all active:scale-95 group cursor-pointer"
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 text-[#007FC7]" />
                  </button>

                  <button
                    onClick={onFilterBestsellers}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-semibold text-sm border border-white/30 backdrop-blur-sm transition-all cursor-pointer"
                  >
                    <span>Bestsellers</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Previous / Next Controls */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous slide"
        className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#007FC7] backdrop-blur-md border border-white/30 transition-all absolute left-4 top-1/2 -translate-y-1/2 z-20 cursor-pointer shadow-lg"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#007FC7] backdrop-blur-md border border-white/30 transition-all absolute right-4 top-1/2 -translate-y-1/2 z-20 cursor-pointer shadow-lg"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Bottom Controls Bar: Slide Counter + Dots */}
      <div className="absolute bottom-5 left-6 right-6 sm:left-12 sm:right-12 lg:left-16 lg:right-16 z-20 flex items-center justify-between">
        <div className="flex items-center gap-2" role="tablist" aria-label="Slide selector">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Go to slide ${idx + 1}: ${slide.tag}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                idx === activeIndex
                  ? 'w-8 bg-white shadow-sm'
                  : 'w-2 bg-white/45 hover:bg-white/75'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex sm:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="p-1.5 rounded-full bg-white/20 text-white border border-white/25"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="p-1.5 rounded-full bg-white/20 text-white border border-white/25"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <span className="text-xs font-mono font-semibold text-white/90 bg-black/20 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/15">
            0{activeIndex + 1} / 0{SLIDES.length}
          </span>
        </div>
      </div>
    </section>
  );
};
