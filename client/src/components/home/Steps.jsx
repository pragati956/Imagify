import React from "react";
import { assets, stepsData } from "../../assets/assets";
import { motion as Motion } from "motion/react";

// Updated default step data tailored to your real-time studio features
const defaultStudioSteps = [
  {
    title: "1. Create or Join a Shared Room",
    description: "Start a new project room or enter via invite link. Get instant real-time notifications when team members join.",
    icon: assets.step_icon_1 || assets.star_icon,
  },
  {
    title: "2. Co-Create & Refine Live",
    description: "Collaborate in real-time with your team. Use Gemini AI prompt assistance and style tags to craft perfect visual concepts together.",
    icon: assets.step_icon_2 || assets.star_icon,
  },
  {
    title: "3. Render & Rejoin Anytime",
    description: "Watch artwork render live. All session rooms are automatically saved in 'My Creations' so you can rejoin and resume anytime.",
    icon: assets.step_icon_3 || assets.star_icon,
  },
];

const Steps = () => {
  // Uses stepsData from assets if available, or falls back to defaultStudioSteps
  const displaySteps = stepsData && stepsData.length > 0 ? stepsData : defaultStudioSteps;

  return (
    <Motion.div
      initial={{ opacity: 0, y: 60 }}
      transition={{ duration: 1 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="max-w-7xl mx-auto py-12 sm:py-20 px-4 sm:px-6 flex flex-col items-center"
    >
      {/* Sub-heading Badge */}
      <span className="text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-widest text-xs sm:text-sm mb-2 transition-colors">
        Simple Studio Workflow
      </span>

      {/* Main Title */}
      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-3 text-center transition-colors">
        How Imagify Studio Works
      </h1>

      {/* Subtitle */}
      <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 mb-10 text-center max-w-xl transition-colors">
        From idea to live co-creation—build together seamlessly in 3 simple steps.
      </p>

      {/* Steps Container */}
      <div className="space-y-4 w-full max-w-3xl">
        {displaySteps.map((item, index) => (
          <Motion.div
            key={index}
            whileHover={{ scale: 1.01, y: -2 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 sm:px-8 bg-white dark:bg-gray-800/90 border border-gray-100 dark:border-gray-700/80 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
          >
            {/* Step Icon Container */}
            <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl shrink-0 transition-colors">
              <img
                src={item.icon}
                alt={item.title}
                loading="lazy"
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
              />
            </div>

            {/* Step Text Content */}
            <div className="flex-1">
              <h2 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white transition-colors">
                {item.title}
              </h2>
              <p className="text-gray-600 dark:text-gray-300 text-sm mt-1 leading-relaxed transition-colors">
                {item.description}
              </p>
            </div>
          </Motion.div>
        ))}
      </div>
    </Motion.div>
  );
};

export default Steps;