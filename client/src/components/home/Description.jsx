import React from "react";
import { assets } from "../../assets/assets";
import { motion as Motion } from "motion/react";
import { Users, History, Sparkles } from "lucide-react";

const Description = () => {
  return (
    <Motion.div
      initial={{ opacity: 0.2, y: 100 }}
      transition={{ duration: 1 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="flex flex-col items-center justify-center py-16 p-6 md:px-28"
    >
      {/* Sub-header Badge */}
      <span className="text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-widest text-sm mb-2 transition-colors text-center">
        Real-Time AI Creative Studio
      </span>

      {/* Main Title */}
      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold mb-3 text-center text-gray-900 dark:text-white transition-colors">
        Collaborate, Create & Build Together
      </h1>

      {/* Subtitle */}
      <p className="text-gray-500 dark:text-gray-400 mb-16 text-center max-w-2xl transition-colors">
        Imagify is no longer just an image generator—it’s an end-to-end collaborative studio. Create shared rooms, collaborate in real-time, and manage all your projects effortlessly.
      </p>

      {/* Main Grid / Content Section */}
      <div className="flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16 w-full">
        
        {/* Visual Samples Section (UPDATED TO e.jpg AND f.jpg) */}
        <div className="flex gap-4 w-full max-w-md relative">
          <img
            src={assets.e}
            alt="AI generated artwork example 1"
            className="w-1/2 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 z-10 hover:scale-105 transition-all duration-300 object-cover"
            loading="lazy"
          />
          <img
            src={assets.f}
            alt="AI generated artwork example 2"
            className="w-1/2 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 mt-8 hover:scale-105 transition-all duration-300 object-cover"
            loading="lazy"
          />
        </div>

        {/* Feature Breakdown */}
        <div className="max-w-xl flex flex-col gap-8 w-full">
          
          {/* Feature 1: Real-Time Collaboration & Sharing */}
          <div className="flex gap-4">
            <div className="bg-blue-100 dark:bg-blue-900/40 p-3 rounded-xl h-fit transition-colors shrink-0">
              <Users className="text-blue-600 dark:text-blue-400" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 transition-colors">
                Real-Time Collaboration & Notifications
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed transition-colors">
                Invite team members into shared creation rooms. Co-create live with instant room notifications and effortless project sharing to keep everyone aligned.
              </p>
            </div>
          </div>

          {/* Feature 2: Creation History & Rejoin */}
          <div className="flex gap-4">
            <div className="bg-purple-100 dark:bg-purple-900/40 p-3 rounded-xl h-fit transition-colors shrink-0">
              <History className="text-purple-600 dark:text-purple-400" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 transition-colors">
                Saved Rooms & One-Click Rejoin
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed transition-colors">
                Never lose your work. Access all your previous active session history on your "My Creations" page and jump straight back into room sessions anytime.
              </p>
            </div>
          </div>

          {/* Feature 3: Gemini AI & Prompt Tools */}
          <div className="flex gap-4">
            <div className="bg-green-100 dark:bg-green-900/40 p-3 rounded-xl h-fit transition-colors shrink-0">
              <Sparkles className="text-green-600 dark:text-green-400" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 transition-colors">
                Gemini AI & Smart Style Tags
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed transition-colors">
                Supercharge basic ideas into detailed prompts using our Gemini AI assistant combined with 1-click style tags for instant high-quality rendering.
              </p>
            </div>
          </div>

        </div>
      </div>
    </Motion.div>
  );
};

export default Description;