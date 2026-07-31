import React, { useState } from 'react';
import { motion as Motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: "What is Imagify Studio?",
    answer: "Imagify Studio is a real-time collaborative AI platform where creators, designers, and teams co-create visual art together. You can generate high-quality AI images, share live creation rooms, and collaborate seamlessly in real-time."
  },
  {
    question: "How does real-time collaboration & room sharing work?",
    answer: "When you start a new creation, you can generate a shared room link and invite teammates or clients. Everyone in the room receives real-time notifications, can view live prompt changes, and sees generated artwork rendered instantly for the entire group."
  },
  {
    question: "Can I rejoin previous room sessions?",
    answer: "Absolutely! All your active and past room sessions are automatically saved under your 'My Creations' dashboard. You can revisit your room history anytime and jump right back into active sessions with one-click rejoin."
  },
  {
    question: "How does the Gemini AI Prompt Assistant & Style Tags work?",
    answer: "Simply type a basic concept, and our built-in Gemini AI Assistant rewrites it into a detailed, professional-grade prompt with optimal lighting, framing, and camera angles. Pair it with 1-click Style Tags (like 'Cinematic', 'Cyberpunk', or 'Anime') to lock in your desired aesthetic."
  },
  {
    question: "How does the credit system work?",
    answer: "Each image generation in a studio room consumes 1 credit from your balance. New users get free starter credits upon registration, and additional credit packs can be purchased securely through Razorpay in the Pricing section."
  }
];

const Faq = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <Motion.div
      initial={{ opacity: 0, y: 50 }}
      transition={{ duration: 0.8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="max-w-4xl mx-auto py-12 sm:py-20 px-4 sm:px-6"
    >
      {/* Header Section */}
      <div className="text-center mb-10 sm:mb-14">
        <span className="text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-widest text-xs sm:text-sm mb-2 block transition-colors">
          Got Questions?
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 text-gray-900 dark:text-white transition-colors">
          Frequently Asked Questions
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-lg max-w-xl mx-auto transition-colors">
          Everything you need to know about real-time co-creation, shared rooms, and credits.
        </p>
      </div>

      {/* Accordion Container */}
      <div className="flex flex-col gap-4">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div 
              key={index} 
              className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                isOpen 
                  ? 'border-blue-500/80 bg-white dark:bg-gray-800 shadow-md ring-1 ring-blue-500/20' 
                  : 'border-gray-200 dark:border-gray-700/80 bg-gray-50/50 dark:bg-gray-800/40 hover:bg-white dark:hover:bg-gray-800'
              }`}
            >
              <button
                onClick={() => toggleFaq(index)}
                className="flex justify-between items-center w-full p-4 sm:p-5 text-left focus:outline-none cursor-pointer gap-4"
                aria-expanded={isOpen}
              >
                <span className="font-semibold text-gray-900 dark:text-white text-base sm:text-lg transition-colors">
                  {faq.question}
                </span>
                <ChevronDown 
                  className={`text-gray-500 dark:text-gray-400 shrink-0 transition-transform duration-300 ${
                    isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                  }`} 
                  size={20} 
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <Motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                  >
                    <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-gray-100 dark:border-gray-700/60 text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed transition-colors">
                      {faq.answer}
                    </div>
                  </Motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </Motion.div>
  );
};

export default Faq;