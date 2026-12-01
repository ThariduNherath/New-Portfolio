"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import DataEngineering from "@/components/DataEngineering";
import Projects from "@/components/Projects";
import Timeline from "@/components/Timeline";
import Certificates from "@/components/Certificates";
import NotesPreview from "@/components/NotesPreview";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import LoadingScreen from "@/components/LoadingScreen";
import ScrollProgress from "@/components/ScrollProgress";
import Tracker from "@/components/Tracker";

export default function Home() {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      {!loaded && <LoadingScreen onDone={() => setLoaded(true)} />}
      <ScrollProgress />
      <Tracker />
      <main className="bg-signal-bg min-h-screen overflow-x-hidden">
        <Navbar />
        <Hero />
        <About />
        <Skills />
        <DataEngineering />
        <Projects />
        <Timeline />
        <Certificates />
        <NotesPreview />
        <Contact />
        <Footer />
      </main>
    </>
  );
}