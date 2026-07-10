'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Camera, Search, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { href: '/', label: '首页' },
  { href: '/videos', label: '发现' },
  { href: '/guide', label: '录制指南' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-pov-border bg-pov-bg/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pov-accent to-cyan-400 flex items-center justify-center text-pov-bg font-bold text-sm group-hover:shadow-lg group-hover:shadow-pov-accent/30 transition-all duration-300">
              POV
            </div>
            <span className="font-heading text-lg font-bold tracking-tight hidden sm:block">
              POV<span className="text-pov-accent">Hands</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-200"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <Link
              href="/app"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-pov-accent to-cyan-500 text-pov-bg text-sm font-semibold hover:shadow-lg hover:shadow-pov-accent/25 transition-all duration-300"
            >
              <Download size={16} />
              下载App
            </Link>
            <Link
              href="/videos"
              className="p-2 rounded-lg hover:bg-white/5 transition-colors"
              title="搜索"
            >
              <Search size={20} />
            </Link>
            
            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-white/5 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-pov-border bg-pov-bg/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1">
              <Link
                href="/app"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-pov-accent to-cyan-500 text-pov-bg text-sm font-semibold mb-2"
              >
                <Download size={16} />
                下载 POVHands App
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
