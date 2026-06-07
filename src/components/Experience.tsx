"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

const experiences = [
  {
    role: "Research Assistant",
    org: "University of Guelph",
    period: "Summer 2026 · In progress",
    tag: "Research",
    tagColor: "text-violet-400 bg-violet-400/10 border-violet-400/20",
    summary: "Building an NLP pipeline over the Reuters news archive, which holds more than 10 million articles a year going back to 1996 across 50,000 companies, to predict stock returns using LLaMA and BERT. Currently on the data engineering stage, cleaning raw JSON, building ETL into a queryable database, and merging news with market data.",
    highlights: ["10M+ articles/yr", "LLaMA / BERT", "Reuters + market data", "ETL"],
  },
  {
    role: "Undergraduate Researcher",
    org: "ETIDM Lab",
    period: "2024 to 2025",
    tag: "Research",
    tagColor: "text-violet-400 bg-violet-400/10 border-violet-400/20",
    summary: "Built EduBot, a VR educational chatbot for Meta Quest 2 that lets students query their own course PDFs inside an immersive environment. I wired together ASR, TTS, and LLM based document Q&A in Python, keeping latency low enough to not break the VR experience. Ran a user study and shipped improvements based on what actually confused people.",
    highlights: ["ASR + TTS + LLM Q&A pipeline", "Latency-optimised for VR", "User study + iteration"],
  },
  {
    role: "Machine Learning Intern",
    org: "Finstinct.ai",
    period: "Summer 2024",
    tag: "Industry",
    tagColor: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20",
    summary: "Prototyped an NLP classifier to sort financial news and reports into risk categories for the internal analyst team. Owned the full pipeline from raw text to documented results.",

    highlights: ["Financial NLP", "Text classification"],
  },
  {
    role: "Content Developer",
    org: "Shipd · Freelance",
    period: "Fall 2024",
    tag: "Freelance",
    tagColor: "text-amber-400 bg-amber-400/10 border-amber-400/20",
    summary: "Wrote SQL, Python, and math problems with full step by step solutions for AI training datasets, the kind where the wrong answer has to look almost right.",
    highlights: ["AI training data", "SQL · Python · Math", "Difficulty calibration"],
  },
  {
    role: "UI Designer",
    org: "Nahar Group · Intern",
    period: "Spring 2024",
    tag: "Design",
    tagColor: "text-pink-400 bg-pink-400/10 border-pink-400/20",
    summary: "Designed 35+ Figma screens for a FinTech application. Turned out good data products and good UI have a lot in common, both live or die by how you handle edge cases.",
    highlights: ["35+ Figma screens", "FinTech", "End-to-end design"],
  },
];

export default function Experience() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="experience" className="py-28 px-6 bg-white/[0.01]" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <p className="text-cyan-400 font-mono text-sm tracking-widest mb-2">03. EXPERIENCE</p>
          <h2 className="text-4xl font-bold text-white">Where I&apos;ve Worked</h2>
          <div className="mt-3 w-12 h-0.5 bg-cyan-400" />
        </motion.div>

        <div className="grid md:grid-cols-2 gap-5">
          {experiences.map((exp, i) => (
            <motion.div
              key={exp.org + exp.role}
              initial={{ opacity: 0, y: 28 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group rounded-2xl border border-white/5 bg-white/[0.02] hover:border-cyan-400/20 hover:bg-cyan-400/[0.02] transition-all p-6 flex flex-col gap-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-white font-bold text-lg leading-tight">{exp.org}</p>
                  <p className="text-slate-500 text-sm mt-0.5">{exp.role}</p>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <span className={`text-xs font-mono border px-2 py-0.5 rounded-full ${exp.tagColor}`}>
                    {exp.tag}
                  </span>
                  <span className="text-slate-600 text-xs font-mono">{exp.period}</span>
                </div>
              </div>

              <p className="text-slate-400 text-sm leading-relaxed">{exp.summary}</p>

              <div className="flex flex-wrap gap-2 mt-auto">
                {exp.highlights.map((h) => (
                  <span
                    key={h}
                    className="text-xs text-slate-400 bg-white/[0.03] border border-white/[0.06] px-3 py-1 rounded-full"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
