import React, { useContext } from 'react';
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";
import { motion as Motion } from "motion/react";

const Header = () => {
    const { user, setShowLogin } = useContext(AppContext);
    const navigate = useNavigate();
    
    // Showcase images
    const showcaseImages = [
        assets.a,
        assets.b,
        assets.c,
        assets.d,
        assets.g,
        assets.h,
    ];

    const onClickHandler = () => {
        if (user) {
            navigate('/result');
        } else {
            setShowLogin(true);
        }
    }

    return (
        <Motion.div
          /* Hero Section Container with Blue Top-to-Bottom Gradient Background */
          className="relative max-w-[920px] mx-auto flex flex-col justify-center items-center text-center py-20 px-6 rounded-3xl bg-gradient-to-b from-blue-100/70 via-blue-50/30 to-transparent dark:from-blue-950/40 dark:via-gray-900/50 dark:to-transparent my-4"
          initial={{ opacity:0, y:60 }}            
          transition={{ duration: 1 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}>

            {/* Ambient Blue Background Glow Effect */}
            <div className="absolute top-10 left-1/2 -translate-x-1/2 -z-10 w-96 h-96 bg-blue-500/20 dark:bg-blue-600/30 blur-[100px] rounded-full pointer-events-none" />
          
            {/* DARK BLUE STUDIO BADGE (Collaborate ke upar wala box) */}
            <Motion.div className='inline-flex items-center justify-center gap-2 bg-blue-950/90 text-blue-100 border border-blue-700/80 backdrop-blur-md px-6 py-1.5 rounded-full shadow-md shadow-blue-950/20 transition-all'
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2, duration: 0.8 }}>
                <p className="whitespace-nowrap font-medium text-sm text-blue-100">Real-Time AI Creative Studio</p>
                <img src={assets.star_icon} loading="lazy" alt="AI badge icon" className="w-4 h-4 brightness-200" />
            </Motion.div>

            {/* Main Headline with Blue Text Gradient */}
            <Motion.h1 className="mt-8 text-4xl md:text-6xl lg:text-7xl font-extrabold leading-tight max-w-3xl text-gray-900 dark:text-white transition-colors">
                Collaborate & create{" "}
              <Motion.span
                className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 dark:from-blue-400 dark:via-indigo-400 dark:to-cyan-400 bg-clip-text text-transparent inline-block"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 2 }}
              >
                art,
              </Motion.span><br />
                in real-time.
            </Motion.h1>

            {/* Studio Tagline */}
            <Motion.p className="mt-6 max-w-xl text-neutral-700 dark:text-neutral-300 text-base sm:text-lg leading-relaxed transition-colors"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}>
                Transform your vision into reality together. Co-create in shared rooms, refine prompts with Gemini AI, and watch artwork render live.
            </Motion.p>

            {/* CTA Button */}
            <Motion.button onClick={onClickHandler} className='sm:text-lg text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25 active:scale-95 transition-all duration-300 w-auto mt-8 px-12 py-3.5 flex items-center gap-2 rounded-full cursor-pointer font-medium'
                type="button"
                aria-label="Start Creating in AI Studio"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ default: { duration: 0.5 }, opacity: { delay: 0.8, duration: 1 } }}>
                Start Creating <img className="h-6" src={assets.star_group} loading="lazy" alt="Generate icon" />
            </Motion.button>

            {/* Sample Showcase Gallery */}
            <Motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 1 }}
                className='flex flex-wrap justify-center mt-16 gap-4'>
                {showcaseImages.map((imgSrc, index) => (
                    <Motion.img
                        loading="lazy"
                        whileHover={{ scale: 1.05 }} 
                        className='rounded-xl hover:scale-105 transition-all duration-300 cursor-pointer max-sm:w-10 shadow-md border border-white/50 dark:border-gray-700/60 object-cover' 
                        src={imgSrc} 
                        alt={`AI generated artwork ${index + 1}`} 
                        key={index} 
                        width={75} 
                    />
                ))}
            </Motion.div>

            <Motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.8 }}
                className='mt-3 text-gray-500 dark:text-gray-400 transition-colors text-sm font-medium'>
                Live community creations from Imagify Studio
            </Motion.p>
        </Motion.div>
    );
};

export default Header;