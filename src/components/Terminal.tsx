
import React from 'react';
import { usePKI } from '../store/PKIContext';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Terminal() {
  const { logs } = usePKI();
  const [isOpen, setIsOpen] = React.useState(true);

  return (
    <div className={`fixed bottom-0 right-0 w-full md:w-[450px] lg:w-[600px] z-50 transition-all duration-300 ${isOpen ? 'h-64' : 'h-10'}`}>
      <div className="bg-[#121214] border border-white/10 h-full shadow-2xl flex flex-col overflow-hidden rounded-tl-xl">
        <div 
          className="flex items-center justify-between px-4 py-2 border-b border-white/5 cursor-pointer bg-[#18181B]"
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Operations Log</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-600">PKI_CORE_V1</span>
            {isOpen ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronUp className="w-4 h-4 text-zinc-500" />}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 font-mono text-[11px] bg-black/40 space-y-1.5 scrollbar-thin">
          <AnimatePresence mode="popLayout">
            {logs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex gap-3 leading-relaxed"
              >
                <span className="text-zinc-600 shrink-0">
                  [{format(log.timestamp, 'HH:mm:ss')}]
                </span>
                <span className={cn(
                  "font-medium",
                  log.type === 'error' ? 'text-danger' : 
                  log.type === 'success' ? 'text-success' :
                  log.type === 'warning' ? 'text-warning' :
                  'text-zinc-300'
                )}>
                  <span className="font-bold opacity-80 mr-2">{log.type.toUpperCase()}:</span>
                  {log.message}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
          {logs.length === 0 && (
            <div className="text-zinc-600 italic">
              System kernel initialized. Awaiting cryptographic entropy...
            </div>
          )}
          <motion.div 
            animate={{ opacity: [1, 0] }} 
            transition={{ duration: 0.8, repeat: Infinity }}
            className="w-1.5 h-3 bg-zinc-400 inline-block align-middle ml-1"
          />
        </div>
      </div>
    </div>
  );
}
