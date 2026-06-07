"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

const stats = [
  { value: "4.0", label: "GPA at Guelph", suffix: "/4.0" },
  { value: "Top 1.3%", label: "JEE Main 2021", suffix: "" },
  { value: "6+", label: "ML / DS Projects", suffix: "" },
  { value: "3", label: "Industry Roles", suffix: "" },
];

export default function Stats() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-4 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 rounded-2xl overflow-hidden border border-white/5"
        >
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="flex flex-col items-center justify-center py-10 px-6 bg-[#0d0d14] hover:bg-cyan-400/[0.03] transition-colors text-center"
            >
              <p className="text-3xl md:text-4xl font-bold text-white mb-1">
                {s.value}
                {s.suffix && <span className="text-slate-500 text-xl font-normal">{s.suffix}</span>}
              </p>
              <p className="text-slate-500 text-sm">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
