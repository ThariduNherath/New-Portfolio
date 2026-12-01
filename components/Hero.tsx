"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Database, Workflow, Rocket, Github, Linkedin, Mail, Download } from "lucide-react";
import BackgroundScene from "./BackgroundScene";
import { useBgMode } from "@/lib/useBgMode";

export default function Hero() {
  const [photoOk, setPhotoOk] = useState(true);
  const [bgMode, , bgReady] = useBgMode();
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center overflow-hidden pt-28 pb-20 sm:pt-24 sm:pb-16"
    >
      {bgReady && bgMode === "off" && <div className="absolute inset-0 grid-bg" />}
      <BackgroundScene />
      <div className="relative z-10 max-w-6xl mx-auto w-full px-5 sm:px-6 md:px-10 grid md:grid-cols-[1.2fr_0.8fr] gap-10 md:gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="order-2 md:order-1 text-center md:text-left"
        >
                    <p className="font-mono text-signal-teal text-xs sm:text-sm mb-4 flex flex-wrap items-center justify-center md:justify-start gap-x-2.5 gap-y-1">
            <span className="flex items-center gap-1.5"><Database size={15} /> source</span>
            <ArrowRight size={14} className="text-signal-teal/50" />
            <span className="flex items-center gap-1.5"><Workflow size={15} /> transform</span>
            <ArrowRight size={14} className="text-signal-teal/50" />
            <span className="flex items-center gap-1.5"><Rocket size={15} /> deploy</span>
          </p>
          <h1 className="font-display font-bold text-[2.1rem] leading-[1.15] sm:text-5xl sm:leading-[1.1] md:text-6xl md:leading-[1.05] text-signal-fog">
            Building products
            <br className="hidden sm:block" /> end to end{" "}
            <span className="text-gradient">code &amp; data.</span>
          </h1>
          <p className="mt-6 text-signal-mist max-w-lg mx-auto md:mx-0 leading-relaxed text-sm sm:text-base">
            I'm Tharidu, a full stack developer &amp; BIT undergraduate crafting
            cinematic web applications with Next.js and React, and engineering
            the data pipelines that feed intelligent products from Airflow ETL
            to real time analytics.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center md:justify-start gap-4">
            <a
              href="#projects"
              className="bg-signal-teal text-signal-bg font-mono text-sm font-medium px-6 py-3 rounded hover:bg-signal-teal/90 transition-colors"
            >
              View Projects
            </a>
            <a
              href="/api/resume"
              download
              className="flex items-center gap-2 bg-signal-bg border border-signal-teal/40 text-signal-teal font-mono text-sm px-6 py-3 rounded hover:bg-signal-teal/10 transition-colors"
            >
              <Download size={16} /> Download CV
            </a>
          </div>
          <div className="mt-10 flex items-center justify-center md:justify-start gap-5 text-signal-mist">
            <a
              href="https://github.com"
              target="_blank"
              className="hover:text-signal-teal transition-colors"
            >
              <Github size={20} />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              className="hover:text-signal-teal transition-colors"
            >
              <Linkedin size={20} />
            </a>
            <a
              href="mailto:hello@example.com"
              className="hover:text-signal-teal transition-colors"
            >
              <Mail size={20} />
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="relative mx-auto order-1 md:order-2"
        >
          <div className="relative w-44 h-44 xs:w-52 xs:h-52 sm:w-64 sm:h-64 md:w-80 md:h-80 animate-float">
            <motion.div
              className="absolute -inset-4 sm:-inset-6 rounded-full border border-signal-teal/20"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-signal-teal shadow-[0_0_12px_2px_rgba(45,212,191,0.7)]" />
            </motion.div>
            <motion.div
              className="absolute -inset-7 sm:-inset-12 rounded-full border border-dashed border-signal-violet/15"
              animate={{ rotate: -360 }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            >
              <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 rounded-full bg-signal-violet shadow-[0_0_10px_2px_rgba(139,124,246,0.6)]" />
            </motion.div>
            <div className="absolute -inset-3 rounded-full bg-gradient-to-br from-signal-teal/30 via-signal-violet/20 to-transparent blur-xl" />
            <div className="relative w-full h-full rounded-full panel overflow-hidden ring-2 ring-signal-line">
              {/* Replace /public/photo.jpg with your own photo */}
              {photoOk && (
                <img
                  src="/photo.jpg"
                  alt="Tharidu portrait"
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500"
                  onError={() => setPhotoOk(false)}
                />
              )}
              {!photoOk && (
                <div className="absolute inset-0 flex items-center justify-center font-mono text-signal-mist text-[10px] sm:text-xs text-center p-6">
                  add your photo at /public/photo.jpg
                </div>
              )}
            </div>
            <motion.div
              className="absolute -bottom-1 -left-2 sm:-bottom-2 sm:-left-6 panel rounded-lg px-2.5 py-1.5 sm:px-3 sm:py-2 font-mono text-[10px] sm:text-xs text-signal-teal shadow-lg"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              &lt;FullStack /&gt;
            </motion.div>
            <motion.div
              className="absolute -top-1 -right-2 sm:-top-2 sm:-right-6 panel rounded-lg px-2.5 py-1.5 sm:px-3 sm:py-2 font-mono text-[10px] sm:text-xs text-signal-amber shadow-lg"
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 3.5, repeat: Infinity }}
            >
              ETL::Pipeline
            </motion.div>
          </div>
        </motion.div>
      </div>

      <motion.a
        href="#stack"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-signal-mist"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      >
        <ArrowDown size={20} />
      </motion.a>
    </section>
  );
}