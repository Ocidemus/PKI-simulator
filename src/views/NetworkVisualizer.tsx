
import React from 'react';
import { usePKI } from '../store/PKIContext';
import { Network, Shield, ShieldCheck, FileCheck, ArrowRight, ChevronRight, Info } from 'lucide-react';
import { motion } from 'motion/react';

export default function NetworkVisualizer() {
  const { certs } = usePKI();

  const roots = certs.filter(c => c.type === 'root');

  const buildTree = (issuerId: string) => {
    return certs.filter(c => c.issuerId === issuerId);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-display font-bold mb-2">Trust Chain Visualization</h2>
        <p className="text-cyber-text-muted">Explore the hierarchical relationships of your Public Key Infrastructure.</p>
      </div>

      <div className="cyber-card min-h-[500px] flex items-center justify-center p-12 bg-black/20 overflow-x-auto">
        {roots.length === 0 ? (
          <div className="text-center space-y-4 opacity-50">
             <div className="p-4 bg-white/5 rounded-full inline-block">
               <Network className="w-12 h-12" />
             </div>
             <p className="italic">No trust chain discovered. Start by creating a Root CA.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-16 min-w-full">
            {roots.map(root => (
              <div key={root.id} className="flex flex-col items-center gap-12 w-full">
                <Node cert={root} />
                <div className="flex flex-wrap justify-center gap-24 relative w-full px-12">
                   {/* Vertical Line from parent */}
                   <div className="absolute top-[-48px] left-1/2 w-[2px] h-12 bg-brand/30" />
                   
                   {buildTree(root.id).map(inter => (
                     <div key={inter.id} className="flex flex-col items-center gap-12 relative">
                        <div className="absolute top-[-48px] left-1/2 w-[2px] h-12 bg-purple-400/30" />
                        <Node cert={inter} />
                        <div className="flex flex-wrap justify-center gap-16 relative">
                          <div className="absolute top-[-48px] left-1/2 w-[2px] h-12 bg-blue-400/30" />
                          {buildTree(inter.id).map(leaf => (
                            <div key={leaf.id} className="relative">
                               <div className="absolute top-[-48px] left-1/2 w-[2px] h-12 bg-blue-400/30" />
                               <Node cert={leaf} />
                            </div>
                          ))}
                        </div>
                     </div>
                   ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="cyber-card flex items-start gap-3">
          <div className="w-3 h-3 rounded-full bg-brand shrink-0 mt-1" />
          <div className="text-xs">
            <p className="font-bold mb-1 uppercase tracking-wider text-brand">Root CA</p>
            <p className="text-cyber-text-muted">Self-signed anchor. Validates the entire sovereignty of the PKI ecosystem.</p>
          </div>
        </div>
        <div className="cyber-card flex items-start gap-3">
          <div className="w-3 h-3 rounded-full bg-purple-400 shrink-0 mt-1" />
          <div className="text-xs">
            <p className="font-bold mb-1 uppercase tracking-wider text-purple-400">Intermediate CA</p>
            <p className="text-cyber-text-muted">Authorized signatory. Bridges Root security with operational flexibility.</p>
          </div>
        </div>
        <div className="cyber-card flex items-start gap-3">
          <div className="w-3 h-3 rounded-full bg-blue-400 shrink-0 mt-1" />
          <div className="text-xs">
            <p className="font-bold mb-1 uppercase tracking-wider text-blue-400">End Certificate</p>
            <p className="text-cyber-text-muted">Service/User identities. The final link in the chain used for encryption and signing.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Node({ cert }: { cert: any }) {
  const Icon = cert.type === 'root' ? ShieldCheck : cert.type === 'intermediate' ? Shield : FileCheck;
  const colorClass = cert.type === 'root' ? 'border-brand text-brand' : cert.type === 'intermediate' ? 'border-purple-400 text-purple-400' : 'border-blue-400 text-blue-400';

  return (
    <motion.div 
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ y: -5 }}
      className={`relative w-48 p-4 rounded-xl border bg-cyber-card flex flex-col items-center gap-3 shadow-lg z-10 ${colorClass} ${cert.isRevoked ? 'opacity-30 grayscale saturate-0' : ''}`}
    >
      <Icon className="w-8 h-8" />
      <div className="text-center overflow-hidden w-full">
         <div className="text-[10px] font-mono uppercase tracking-widest opacity-60 mb-1">{cert.type}</div>
         <div className="text-xs font-bold truncate text-cyber-text">{cert.commonName}</div>
      </div>
      {cert.isRevoked && (
        <div className="absolute top-2 right-2">
           <div className="w-2 h-2 rounded-full bg-danger shadow-[0_0_5px_#FF4B4B]" />
        </div>
      )}
    </motion.div>
  );
}
