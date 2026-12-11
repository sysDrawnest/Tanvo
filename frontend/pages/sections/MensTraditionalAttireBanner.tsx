import React from 'react';
import { Link } from 'react-router-dom';

const NewArrivalsBanner: React.FC = () => {
    return (
        <section className="relative w-full bg-[#F9F5EE] px-4 sm:px-6 md:px-12 lg:px-16 py-8 md:py-20 lg:py-24 z-20">
            {/* Main Box Card */}
            <div className="relative w-full max-w-7xl mx-auto rounded-none overflow-hidden md:overflow-visible aspect-[3/4] sm:aspect-[4/3] md:aspect-auto md:min-h-[580px] lg:min-h-[640px] shadow-[0_15px_40px_-15px_rgba(0,0,0,0.2)] md:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.2)] bg-[#0F0D0C]">
                
                {/* Background image of the groom */}
                <div className="absolute inset-0 h-full rounded-none overflow-hidden">
                    <img
                        src="/Mens Collection Banner.png"
                        alt="Men's Traditional Handloom Collection"
                        className="w-full h-full object-cover object-[75%_15%] md:object-[68%_25%]"
                    />
                    {/* Soft dark vignetting to enhance text readability and depth */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F0D0C]/90 via-[#0F0D0C]/30 to-transparent md:bg-gradient-to-r md:from-black/45 md:via-black/10 md:to-transparent"></div>
                </div>

                {/* Editorial Overlay Panel - Bottom Overlay on Mobile, Left Glassmorphic Panel on Desktop */}
                <div className="absolute inset-x-0 bottom-0 md:inset-x-auto md:top-8 md:bottom-8 md:left-8 lg:top-12 lg:bottom-12 lg:left-12 md:w-[48%] lg:w-[42%] bg-transparent md:bg-black/25 md:backdrop-blur-md border-0 md:border md:border-white/10 rounded-none p-5 sm:p-8 lg:p-12 flex flex-col justify-end md:justify-between z-10">
                    
                    {/* Header Label */}
                    <div>
                        <span className="text-[10px] sm:text-[11px] tracking-[3.5px] md:tracking-[4px] text-white/75 md:text-white/70 font-light uppercase block">
                            Handloom Collection
                        </span>
                        
                        {/* Title - Large Elegant Serif */}
                        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl text-white tracking-tight leading-[1.05] mt-2 md:mt-4 mb-2">
                            Men's
                            <br />
                            Traditional
                        </h2>
                    </div>
                    
                    {/* Bottom half text and CTA */}
                    <div className="mt-3 md:mt-0">
                        <p className="text-white/80 text-xs sm:text-sm font-light max-w-xs leading-relaxed mb-4 md:mb-6 sm:mb-8">
                            Discover the latest masterpieces from our looms.
                        </p>

                        <Link
                            to="/shop?sort=-createdAt"
                            className="inline-block border border-[#C9A84C]/70 md:border-[#C9A84C]/60 text-[#C9A84C] px-6 py-2.5 md:px-8 md:py-3 text-[10px] md:text-[11px] font-semibold tracking-widest rounded-none uppercase bg-black/25 md:bg-transparent backdrop-blur-sm md:backdrop-blur-none transition-all duration-300 hover:bg-[#C9A84C] hover:border-[#C9A84C] hover:text-[#0F0D0C] hover:scale-105"
                        >
                            Shop Now
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default NewArrivalsBanner;