"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

export default function About() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  const card = (delay: number, className: string, children: React.ReactNode) => (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
      className={`rounded-2xl border border-white/5 bg-white/[0.02] hover:border-cyan-400/20 hover:bg-cyan-400/[0.02] transition-all p-6 ${className}`}
    >
      {children}
    </motion.div>
  );

  return (
    <section id="about" className="py-28 px-6" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <p className="text-cyan-400 font-mono text-sm tracking-widest mb-2">01. ABOUT ME</p>
          <h2 className="text-4xl font-bold text-white">Who I Am</h2>
          <div className="mt-3 w-12 h-0.5 bg-cyan-400" />
        </motion.div>

        {/* Bento grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-auto gap-4">

          {/* Bio — spans 2 cols, 2 rows */}
          {card(0.1, "col-span-2 row-span-2",
            <div className="h-full flex flex-col justify-between gap-6">
              <div className="space-y-4 text-slate-400 leading-relaxed text-sm md:text-base">
                <p>
                  CS at IIIT Delhi, now finishing a Master&apos;s in Data Science at Guelph at a 4.0.
                </p>
                <p>
                  Most of my work is applied ML and NLP on messy, real data. I ran a robustness study benchmarking RoBERTa against prompted LLMs for fake review detection, built a risk model on 100K insurance quotes that tunes thresholds by revenue rather than raw accuracy, and prototyped financial news classification at Finstinct.ai. My current MDS research applies LLaMA and BERT to predict stock returns from more than a decade of Reuters news.
                </p>
                <p>
                  I care a lot about how a model fails, whether that is class imbalance, noisy labels, or overfitting to the wrong signal, not just headline accuracy.
                </p>
              </div>
            </div>
          )}

          {/* GPA card */}
          {card(0.2, "col-span-1",
            <div>
              <p className="text-slate-500 text-xs font-mono uppercase tracking-widest mb-2">GPA</p>
              <p className="text-4xl font-bold text-white">4.0<span className="text-slate-600 text-2xl">/4.0</span></p>
              <p className="text-slate-500 text-sm mt-1">University of Guelph</p>
            </div>
          )}

          {/* Research card */}
          {card(0.25, "col-span-1",
            <div>
              <p className="text-slate-500 text-xs font-mono uppercase tracking-widest mb-2">Research</p>
              <p className="text-white text-sm font-semibold leading-snug">Stock-return prediction</p>
              <p className="text-cyan-400 text-xs mt-1">LLaMA / BERT · In progress</p>
            </div>
          )}

          {/* Currently card */}
          {card(0.3, "col-span-1",
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <p className="text-slate-400 text-xs font-mono uppercase tracking-widest">Currently</p>
              </div>
              <p className="text-white text-sm font-medium leading-relaxed">M.Data Science @ Guelph</p>
              <p className="text-slate-500 text-xs mt-1">Open to DS / ML roles</p>
            </div>
          )}

          {/* Stack card */}
          {card(0.35, "col-span-1",
            <div>
              <p className="text-slate-500 text-xs font-mono uppercase tracking-widest mb-3">Stack</p>
              <div className="flex flex-wrap gap-1.5">
                {["Python", "PyTorch", "HuggingFace", "scikit-learn", "R", "SQL", "Docker"].map(s => (
                  <span key={s} className="text-xs font-mono text-cyan-300 bg-cyan-400/10 border border-cyan-400/10 px-2 py-0.5 rounded-full">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </section>
  );
}
