"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

const skillGroups = [
  {
    category: "Languages",
    skills: ["Python", "R", "SQL", "Java", "JavaScript"],
  },
  {
    category: "ML & NLP",
    skills: [
      "scikit-learn",
      "PyTorch",
      "TensorFlow",
      "HuggingFace Transformers",
      "spaCy",
      "pandas",
      "NumPy",
      "text classification",
      "NER",
      "embeddings",
      "SMOTE",
    ],
  },
  {
    category: "AI & LLMs",
    skills: [
      "Mistral 7B",
      "LLaVA",
      "Whisper",
      "ChromaDB",
      "RAG",
      "FastAPI",
      "Docker",
    ],
  },
  {
    category: "Tools & Cloud",
    skills: [
      "Git",
      "Jupyter",
      "Streamlit",
      "Azure",
      "Google Cloud",
      "ggplot2",
      "Leaflet",
      "Matplotlib",
      "Seaborn",
    ],
  },
];

export default function Skills() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="skills" className="py-28 px-6" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <p className="text-cyan-400 font-mono text-sm tracking-widest mb-2">04. SKILLS</p>
          <h2 className="text-4xl font-bold text-white">Technologies I Use</h2>
          <div className="mt-3 w-12 h-0.5 bg-cyan-400" />
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-8">
          {skillGroups.map((group, gi) => (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: gi * 0.1 }}
              className="p-6 rounded-xl border border-white/5 bg-white/[0.02] hover:border-cyan-400/20 transition-all"
            >
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" />
                {group.category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {group.skills.map((skill, si) => (
                  <motion.span
                    key={skill}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={inView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ duration: 0.3, delay: gi * 0.1 + si * 0.04 }}
                    className="text-sm font-mono text-slate-300 bg-white/[0.04] border border-white/[0.06] px-3 py-1.5 rounded-full hover:border-cyan-400/40 hover:text-cyan-300 hover:bg-cyan-400/[0.05] transition-all cursor-default"
                  >
                    {skill}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
