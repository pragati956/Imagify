import React from 'react';
import { motion as Motion } from 'framer-motion';
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { Code2, Sparkles } from 'lucide-react';
import { assets } from "../../assets/assets";

const developers = [
  {
  name: "Sandipan Ray",
  role: "Full Stack & AI Developer | MCA @ MNNIT Allahabad",
  bio: "Specializing in building intelligent, end-to-end web applications, the focus spans everything from intuitive frontend interfaces to robust, scalable backend architectures.\n\nDeeply passionate about Competitive Programming, a strong algorithmic background is leveraged to write clean, highly optimized code. Whether integrating complex AI models into practical tools or fine-tuning system performance, the goal is always turning challenging computational problems into reliable software.",
  avatar: assets.sandipan,
},
  {
  name: "Pragati Singh",
  role: "Full Stack & AI Developer | MCA @ MNNIT Allahabad",
  bio: "A Full Stack and AI Developer operating at MNNIT Allahabad, dedicated to building high-performance, intelligent digital systems. Focused on driving product innovation through a blend of creative conceptualization and robust technical execution.\n\nKey areas of specialization include executing client-side UI optimizations for maximum speed and responsiveness, architecting secure server-side APIs, and managing end-to-end AI integrations.",
  avatar: assets.pragati,
}
];

const DeveloperSection = () => {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="max-w-6xl mx-auto py-12 sm:py-20 px-4 sm:px-6 lg:px-8"
    >
      {/* Header Section */}
      <div className="text-center mb-10 sm:mb-14">
        <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-widest text-xs sm:text-sm mb-2 transition-colors">
          <Sparkles size={14} /> Behind The Platform
        </span>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 text-gray-900 dark:text-white transition-colors">
          Meet the Developers
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base lg:text-lg max-w-xl mx-auto transition-colors">
          The creators behind Imagify Studio's real-time co-creation tools and AI experience.
        </p>
      </div>

      {/* Developer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {developers.map((dev, index) => (
          <Motion.div
            key={dev.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.2 }}
            className="group relative border border-gray-200 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/40 hover:bg-white dark:hover:bg-gray-800/80 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-xl hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              {/* Avatar & Header Info */}
              <div className="flex items-center gap-4 sm:gap-5 mb-5">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-blue-500/30 bg-gray-200 dark:bg-gray-700 shrink-0 shadow-md">
                  <img 
                    src={dev.avatar} 
                    alt={dev.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center font-bold text-xl text-blue-600 dark:text-blue-400 -z-10">
                    {dev.name.charAt(0)}
                  </div>
                </div>

                <div className="min-w-0">
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                    {dev.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1.5 mt-1">
                    <Code2 size={16} className="shrink-0" /> 
                    <span className="truncate">{dev.role}</span>
                  </p>
                </div>
              </div>

              {/* Bio Description */}
              <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed mb-6">
                {dev.bio}
              </p>
            </div>
          </Motion.div>
        ))}
      </div>
    </Motion.div>
  );
};

export default DeveloperSection;