import React, { useContext } from 'react';
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";
import { motion as Motion } from "motion/react";

const Header = () => {
    const { user, setShowLogin } = useContext(AppContext);
    const navigate = useNavigate();
    
    const onClickHandler = () => {
        if (user) {
            navigate('/result');
        } else {
            setShowLogin(true);
        }
    }

    return (
        <Motion.div
          className="max-w-[870px] mx-auto flex flex-col justify-center items-center text-center py-16 px-6"
          initial={{ opacity:0, y:60 }}            
          transition={{ duration: 1 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}>
          
            {/* Studio Badge */}
            <Motion.div className='text-stone-500 dark:text-stone-300 inline-flex items-center justify-center gap-2 bg-white dark:bg-gray-800 px-6 py-1.5 rounded-full border border-neutral-500 dark:border-gray-600 transition-colors'
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2, duration: 0.8 }}>
                <p className="whitespace-nowrap font-medium text-sm">Real-Time AI Creative Studio</p>
                <img src={assets.star_icon} loading="lazy" alt="AI badge icon" className="w-4 h-4" />
            </Motion.div>

            {/* Main Headline */}
            <Motion.h1 className="mt-8 text-4xl md:text-6xl lg:text-7xl font-extrabold leading-tight max-w-3xl text-gray-900 dark:text-white transition-colors">
                Collaborate &{" "}
              <Motion.span
                className="text-blue-600 dark:text-blue-500 transition-colors"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 2 }}
              >
                create art
              </Motion.span>,<br />
                in real-time.
            </Motion.h1>

            {/* Studio Tagline & Subtext */}
            <Motion.p className="mt-6 max-w-xl text-neutral-700 dark:text-neutral-300 text-base sm:text-lg leading-relaxed transition-colors"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}>
                Transform your vision into reality together. Co-create in shared rooms, refine prompts with Gemini AI, and watch artwork render live.
            </Motion.p>

            {/* CTA Button */}
            <Motion.button onClick={onClickHandler} className='sm:text-lg text-white bg-zinc-900 dark:bg-blue-600 hover:bg-black dark:hover:bg-blue-700 shadow-lg active:scale-95 transition-all duration-300 w-auto mt-8 px-12 py-3 flex items-center gap-2 rounded-full cursor-pointer'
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
                {Array(6).fill('').map((item, index) => (
                    <Motion.img
                        loading="lazy"
                        whileHover={{ scale: 1.05 }} 
                        className='rounded hover:scale-105 transition-all duration-300 cursor-pointer max-sm:w-10 shadow-sm border border-transparent dark:border-gray-700 object-cover' 
                        src={index % 2 === 0 ? assets.sample_img_2 : assets.sample_img_1} 
                        alt={`AI generated artwork ${index + 1}`} 
                        key={index} 
                        width={70} 
                    />
                ))}
            </Motion.div>

            <Motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.8 }}
                className='mt-2 text-gray-500 dark:text-gray-400 transition-colors text-sm'>
                Live community creations from Imagify Studio
            </Motion.p>
        </Motion.div>
    );
};

export default Header;