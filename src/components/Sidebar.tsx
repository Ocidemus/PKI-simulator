
import React from 'react';
import { 
  ShieldCheck, 
  Key, 
  FileCheck, 
  Network, 
  BarChart3, 
  Terminal as TerminalIcon,
  ShieldAlert,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Overview', icon: Info },
  { id: 'ca', label: 'Certificate Authorities', icon: ShieldCheck },
  { id: 'certs', label: 'Certificates', icon: FileCheck },
  { id: 'sign', label: 'Sign & Verify', icon: Key },
  { id: 'visualize', label: 'Trust Chain', icon: Network },
  { id: 'revocation', label: 'Revocation (CRL)', icon: ShieldAlert },
  { id: 'benchmarks', label: 'Benchmarks', icon: BarChart3 },
];

export default function Sidebar({ activeView, setActiveView }: SidebarProps) {
  return (
    <aside className="w-64 bg-[#121214] border-r border-white/5 flex flex-col h-full font-sans">
      <nav className="flex-1 py-6 px-3 space-y-1">
        <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mb-3 px-3">Cyber Operations</div>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm font-medium group",
              activeView === item.id 
                ? "bg-white/5 text-brand border border-brand/20 shadow-lg shadow-brand/5" 
                : "text-zinc-500 hover:text-white"
            )}
          >
            <item.icon className={cn(
              "w-4 h-4 transition-colors",
              activeView === item.id ? "text-brand" : "text-zinc-600 group-hover:text-zinc-400"
            )} />
            <span className="flex-1 text-left">{item.label}</span>
            {activeView === item.id && (
              <motion.div 
                layoutId="active-nav-dot"
                className="w-1.5 h-1.5 bg-brand rounded-full shadow-[0_0_8px_#06B6D4]"
              />
            )}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5">
      </div>
    </aside>
  );
}
