import React, { useContext } from 'react';
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";
import { motion as Motion } from "motion/react";

const GenerateBtn = () => {
    const { user, setShowLogin } = useContext(AppContext);
    const navigate = useNavigate();

    const onClickHandler = () => {
        if (user) {
            navigate('/result');
        } else {
            setShowLogin(true);
        }
    };

    return (
        <Motion.div
            initial={{ opacity: 0, y: 60 }}
            transition={{ duration: 1 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="py-12 sm:py-20 px-4 sm:px-6 text-center"
        >
            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-gray-900 dark:text-white mb-4 transition-colors">
                Ready to Co-Create in Real-Time?
            </h1>

            {/* Subtext */}
            <p className="text-gray-600 dark:text-gray-400 max-w-xl mx-auto mb-8 text-sm sm:text-lg leading-relaxed transition-colors px-2">
                Step into your AI Creative Studio. Build shared rooms, collaborate with your team, and bring visual ideas to life together.
            </p>

            {/* Call to Action Button */}
            <Motion.button
                onClick={onClickHandler}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center justify-center gap-3 px-8 sm:px-12 py-3.5 rounded-full bg-zinc-900 dark:bg-blue-600 hover:bg-black dark:hover:bg-blue-700 shadow-lg text-white m-auto transition-all duration-300 cursor-pointer text-base sm:text-lg font-medium"
                type="button"
                aria-label="Start Creating in Studio"
            >
                <span>Start Creating</span>
                <img 
                    src={assets.star_group} 
                    alt="AI Sparkle Icon" 
                    className="w-5 sm:w-6 h-5 sm:h-6 shrink-0" 
                    loading="lazy" 
                />
            </Motion.button>
        </Motion.div>
    );
};

export default GenerateBtn;