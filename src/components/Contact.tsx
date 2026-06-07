"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { Mail, Send } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/Icons";

const socials = [
  {
    icon: GitHubIcon,
    label: "GitHub",
    href: "https://github.com/arjunmoitra",
    username: "@arjunmoitra",
  },
  {
    icon: LinkedInIcon,
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/arjun-moitra-568068278/",
    username: "arjun-moitra",
  },
  {
    icon: Mail,
    label: "Email",
    href: "mailto:arjunmoitra62@gmail.com",
    username: "arjunmoitra62@gmail.com",
  },
];

export default function Contact() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="contact" className="py-28 px-6 bg-white/[0.01]" ref={ref}>
      <div className="max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <p className="text-cyan-400 font-mono text-sm tracking-widest mb-2">05. CONTACT</p>
          <h2 className="text-4xl font-bold text-white mb-6">Get In Touch</h2>
          <div className="mx-auto mb-8 w-12 h-0.5 bg-cyan-400" />
          <p className="text-slate-400 text-lg leading-relaxed mb-12">
            I&apos;m looking for data science and ML roles and open to relocation across Canada. If you have a role, a project, or just a question, drop me a message.
          </p>
        </motion.div>

        <motion.a
          href="mailto:arjunmoitra62@gmail.com"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="inline-flex items-center gap-3 bg-cyan-400 text-[#0d0d14] font-semibold px-8 py-4 rounded-lg hover:bg-cyan-300 transition-colors text-lg mb-14"
        >
          <Send size={18} />
          Say Hello
        </motion.a>

        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith("mailto") ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-5 py-3 rounded-lg border border-white/5 bg-white/[0.02] hover:border-cyan-400/30 hover:bg-cyan-400/[0.03] transition-all text-slate-400 hover:text-cyan-400"
            >
              <s.icon size={16} />
              <div className="text-left">
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className="text-sm font-medium">{s.username}</p>
              </div>
            </a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
