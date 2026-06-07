"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Mail, ChevronDown } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/Icons";


export default function Hero() {
  return (
    <section
      id="hero"
      className="min-h-screen flex flex-col items-center justify-center relative px-6 pt-20"
    >
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(#06b6d4 1px, transparent 1px), linear-gradient(90deg, #06b6d4 1px, transparent 1px)",
          backgroundSize: "50px 50px",
        }}
      />

      {/* Radial glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl w-full mx-auto flex flex-col-reverse md:flex-row items-center justify-between gap-12 relative z-10">
        {/* Text */}
        <div className="flex-1 text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 mb-5"
          >
            <span className="flex items-center gap-2 text-xs font-medium text-green-400 bg-green-400/10 border border-green-400/20 px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Open to work
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-cyan-400 font-mono text-sm mb-3 tracking-widest"
          >
            Hi there, I&apos;m
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold text-white mb-2"
          >
            Arjun
          </motion.h1>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold text-cyan-400 mb-6"
          >
            Moitra
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-slate-400 text-lg md:text-xl max-w-lg mb-8 leading-relaxed"
          >
            Master&apos;s in Data Science at Guelph (4.0 GPA), CS from IIIT Delhi. I build applied ML and NLP with a finance lean. That means fake review detection with RoBERTa and LLMs, an insurance risk model, and financial news classification at Finstinct.ai. My current MDS research applies LLaMA and BERT to 10M+ Reuters articles a year for stock return prediction. I care more about how a model fails than how often it wins.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 items-center md:items-start justify-center md:justify-start"
          >
            <a
              href="#projects"
              className="bg-cyan-400 text-[#0d0d14] font-semibold px-6 py-3 rounded hover:bg-cyan-300 transition-colors"
            >
              View My Work
            </a>
            <a
              href="#contact"
              className="border border-slate-600 text-slate-300 px-6 py-3 rounded hover:border-cyan-400 hover:text-cyan-400 transition-colors"
            >
              Get In Touch
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="flex gap-5 mt-8 justify-center md:justify-start"
          >
            <a
              href="https://github.com/arjunmoitra"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-cyan-400 transition-colors"
            >
              <GitHubIcon size={20} />
            </a>
            <a
              href="https://www.linkedin.com/in/arjun-moitra-568068278/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-cyan-400 transition-colors"
            >
              <LinkedInIcon size={20} />
            </a>
            <a
              href="mailto:arjunmoitra62@gmail.com"
              className="text-slate-500 hover:text-cyan-400 transition-colors"
            >
              <Mail size={20} />
            </a>
          </motion.div>
        </div>

        {/* Photo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative flex-shrink-0"
        >
          <div className="w-56 h-56 md:w-72 md:h-72 relative">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-400/20 to-blue-600/20 blur-xl" />
            <div className="absolute inset-0 rounded-full border-2 border-cyan-400/30" />
            <Image
              src="/arjun-v2.png"
              alt="Arjun Moitra"
              fill
              className="object-cover object-top rounded-full"
              priority
            />
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.a
        href="#about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{ duration: 1.5, delay: 1, repeat: Infinity }}
        className="absolute bottom-10 text-slate-500 hover:text-cyan-400 transition-colors"
      >
        <ChevronDown size={24} />
      </motion.a>
    </section>
  );
}
