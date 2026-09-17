"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { ExternalLink } from "lucide-react";
import { GitHubIcon } from "@/components/Icons";

const projects = [
  {
    title: "Fake Review Detection with LLMs",
    description:
      "How reliable are zero shot LLMs at catching fake reviews? I evaluated Qwen and Mistral on the DIFRAUD dataset and stress tested them by rewording prompts and varying review length. They turned out fragile. Predictions flipped on 34% of reviews from reworded prompts alone, and the most aggressive prompt pushed the model to label almost everything fake, which tanked precision. Against a supervised baseline they fell short. The real lesson is that high recall can hide low reliability.",
    tags: ["RoBERTa", "Qwen", "Mistral", "HuggingFace", "Prompt engineering", "Robustness analysis"],
    github: "https://github.com/arjunmoitra/llm-fake-review-robustness",
    featured: true,
    badge: "Featured",
    metrics: [
      { label: "Best LLM F1", value: "0.65" },
      { label: "Prompt disagreement", value: "34%" },
      { label: "Peak LLM error rate", value: "54%" },
    ],
  },
  {
    title: "Car Insurance Quote Prediction",
    description:
      "101K insurance quotes, about 22% of them actually converted, a classic imbalance problem. I used class weighting with stratified cross validation across five folds, then tuned decision thresholds by simulating revenue tradeoffs rather than just maximizing accuracy.",
    tags: ["Python", "Logistic Regression", "Random Forest", "Class weighting", "scikit-learn"],
    github: "https://github.com/arjunmoitra/insurance-quote-conversion",
    featured: true,
    badge: "Featured",
    metrics: [
      { label: "Training Records", value: "101K+" },
      { label: "Cross validation", value: "5 folds" },
      { label: "Imbalance Fix", value: "Class weights" },
    ],
  },
  {
    title: "ITA Chatbot",
    description:
      "An AI assistant that runs a quantized Mistral 7B entirely on your own machine, with no API keys and no cloud bills. You can talk to it, show it images, or drop in a PDF and ask questions. Built with Streamlit and ChromaDB for the RAG layer.",
    tags: ["Python", "Streamlit", "Mistral 7B", "LLaVA", "Whisper", "ChromaDB", "RAG"],
    github: "https://github.com/arjunmoitra/ITA_Chatbot",
    featured: false,
    badge: null,
    metrics: null,
  },
  {
    title: "DNA Promoter Classification",
    description:
      "Can you tell whether a DNA sequence is a gene promoter just from its three letter patterns? Turns out you can. I used kmer frequency features on 36K sequences and got an SVM to 80.7% accuracy with AUC 0.875, well above logistic regression.",
    tags: ["Python", "scikit-learn", "SVM", "Bioinformatics", "kmers"],
    github: "https://github.com/arjunmoitra/dna-promoter-kmers",
    featured: false,
    badge: null,
    metrics: [
      { label: "SVM Accuracy", value: "80.7%" },
      { label: "ROC AUC", value: "0.875" },
      { label: "Sequences", value: "36K+" },
    ],
  },
  {
    title: "Ames Housing Price Prediction",
    description:
      "Standard dataset, nonstandard approach. I ran forward feature selection across 256 encoded features with early stopping, picked 18, and cut RMSE by 45.8% against the naive baseline. The result is a clean, interpretable model.",
    tags: ["Python", "scikit-learn", "Ridge", "Lasso", "Feature Engineering"],
    github: "https://github.com/arjunmoitra/Ames-Housing-Dataset-Project",
    featured: false,
    badge: null,
    metrics: [
      { label: "Validation R²", value: "0.846" },
      { label: "Best CV RMSE", value: "$23,190" },
      { label: "RMSE Reduction", value: "45.8%" },
    ],
  },
  {
    title: "BC Wildfires Analysis",
    description:
      "Dug into 11 years of BC wildfire data from the provincial service. Parsed KMZ and KML files, built interactive Leaflet maps, and found that lightning fires are bigger on average even though humans start more of them. The 2021 to 2022 spike is real and notable.",
    tags: ["R", "ggplot2", "Leaflet", "sf", "Geospatial", "rvest"],
    github: "https://github.com/arjunmoitra/BC-wildfires-analysis",
    featured: false,
    badge: null,
    metrics: [
      { label: "Years Covered", value: "2013 to 2024" },
      { label: "Human caused", value: "40%" },
      { label: "Data Source", value: "BCWS" },
    ],
  },
];

function MetricBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center px-3 py-2 rounded-lg bg-cyan-400/5 border border-cyan-400/10">
      <p className="text-cyan-400 font-bold text-sm">{value}</p>
      <p className="text-slate-500 text-xs mt-0.5">{label}</p>
    </div>
  );
}

export default function Projects() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="projects" className="py-28 px-6 bg-white/[0.01]" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <p className="text-cyan-400 font-mono text-sm tracking-widest mb-2">02. PROJECTS</p>
          <h2 className="text-4xl font-bold text-white">Things I&apos;ve Built</h2>
          <div className="mt-3 w-12 h-0.5 bg-cyan-400" />
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, i) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className={`group flex flex-col rounded-xl border bg-white/[0.02] p-6 hover:border-cyan-400/30 hover:bg-cyan-400/[0.02] transition-all duration-300 ${
                project.featured
                  ? "border-cyan-400/30 bg-cyan-400/[0.03] md:col-span-2 lg:col-span-1"
                  : "border-white/5"
              }`}
            >
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="text-white font-bold text-lg group-hover:text-cyan-400 transition-colors leading-snug">
                    {project.title}
                  </h3>
                  {project.badge && (
                    <span className="flex-shrink-0 text-xs font-mono text-cyan-400 border border-cyan-400/30 px-2 py-0.5 rounded mt-0.5">
                      {project.badge}
                    </span>
                  )}
                </div>
                <p className="text-slate-400 text-sm leading-relaxed mb-4">{project.description}</p>

                {project.metrics && (
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {project.metrics.map((m) => (
                      <MetricBadge key={m.label} label={m.label} value={m.value} />
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mb-5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono text-slate-500 bg-white/[0.03] border border-white/5 px-2 py-1 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex gap-4">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-slate-500 hover:text-cyan-400 transition-colors text-sm"
                >
                  <GitHubIcon size={14} />
                  Code
                </a>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-10 text-center"
        >
          <a
            href="https://github.com/arjunmoitra"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors text-sm"
          >
            <ExternalLink size={14} />
            View all projects on GitHub
          </a>
        </motion.div>
      </div>
    </section>
  );
}
