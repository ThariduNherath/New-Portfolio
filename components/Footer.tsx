export default function Footer() {
  return (
    <footer className="border-t border-signal-line py-8">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-signal-mist">
        <p>© {new Date().getFullYear()} Tharidu — built with Next.js &amp; Three.js</p>
        <p>Colombo, Sri Lanka</p>
      </div>
    </footer>
  );
}
