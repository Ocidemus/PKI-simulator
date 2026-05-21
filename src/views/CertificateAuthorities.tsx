
import React, { useState } from 'react';
import { usePKI } from '../store/PKIContext';
import { ShieldCheck, Plus, ExternalLink, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function CertificateAuthorities() {
  const { certs, createRootCA, createIntermediateCA, revokeCert } = usePKI();
  const [showRootForm, setShowRootForm] = useState(false);
  const [showInterForm, setShowInterForm] = useState(false);

  const roots = certs.filter(c => c.type === 'root');
  const allIssuers = certs.filter(c => (c.type === 'root' || c.type === 'intermediate') && !c.isRevoked);

  const [formData, setFormData] = useState({
    commonName: 'Demo Certificate Authority',
    organization: 'CyberSim Labs',
    country: 'US',
    validityYears: 10,
    algorithm: 'RSA' as 'RSA' | 'ECC',
    issuerId: ''
  });

  const handleCreateRoot = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRootCA({
      ...formData,
      notBefore: new Date(),
      notAfter: new Date(Date.now() + formData.validityYears * 365 * 24 * 60 * 60 * 1000)
    });
    setShowRootForm(false);
  };

  const handleCreateInter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.issuerId) return;
    await createIntermediateCA({
      ...formData,
      notBefore: new Date(),
      notAfter: new Date(Date.now() + formData.validityYears * 365 * 24 * 60 * 60 * 1000)
    }, formData.issuerId);
    setShowInterForm(false);
  };

  const renderTree = (parentId: string | null = null, level: number = 0) => {
    const children = certs.filter(c => c.issuerId === parentId && (c.type === 'root' || c.type === 'intermediate'))
                       .sort((a, b) => a.createdAt - b.createdAt);
    
    // If we're looking for roots (parentId is null)
    if (parentId === null) {
      return roots.sort((a, b) => a.createdAt - b.createdAt).map(root => (
        <div key={root.id} className="space-y-4">
          <CACard cert={root} onRevoke={() => revokeCert(root.id)} />
          <div className="pl-8 border-l-2 border-cyber-border ml-6 space-y-4">
             {renderTree(root.id, level + 1)}
          </div>
        </div>
      ));
    }

    return children.map(child => (
      <div key={child.id} className="space-y-4">
        <CACard cert={child} level={level} onRevoke={() => revokeCert(child.id)} />
        <div className="pl-8 border-l-2 border-cyber-border ml-6 space-y-4">
           {renderTree(child.id, level + 1)}
        </div>
      </div>
    ));
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold mb-2">Certificate Authorities</h2>
          <p className="text-cyber-text-muted">Manage your Root and Intermediate Trust Anchors.</p>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setShowRootForm(true)} className="cyber-button flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Root CA
          </button>
          <button onClick={() => setShowInterForm(true)} className="cyber-button-outline flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Intermediate
          </button>
        </div>
      </div>

      {showRootForm && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="cyber-card border-brand/50">
          <form onSubmit={handleCreateRoot} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-full font-bold text-brand uppercase tracking-tighter">New Root CA Generator</div>
            <div>
              <label className="cyber-label">Common Name</label>
              <input 
                value={formData.commonName} 
                onChange={e => setFormData({...formData, commonName: e.target.value})}
                className="cyber-input" placeholder="e.g. Acme Root CA" 
              />
            </div>
            <div>
              <label className="cyber-label">Organization</label>
              <input 
                 value={formData.organization} 
                 onChange={e => setFormData({...formData, organization: e.target.value})}
                 className="cyber-input" placeholder="e.g. Acme Corp" 
              />
            </div>
            <div>
              <label className="cyber-label">Algorithm</label>
              <select 
                value={formData.algorithm}
                onChange={e => setFormData({...formData, algorithm: e.target.value as any})}
                className="cyber-input"
              >
                <option value="RSA">RSA (2048-bit)</option>
                <option value="ECC">ECC (P-256)</option>
              </select>
            </div>
            <div>
              <label className="cyber-label">Validity (Years)</label>
              <input 
                type="number"
                value={formData.validityYears} 
                onChange={e => setFormData({...formData, validityYears: parseInt(e.target.value)})}
                className="cyber-input" 
              />
            </div>
            <div className="col-span-full flex gap-4 pt-4">
              <button type="submit" className="cyber-button">Generate Root</button>
              <button type="button" onClick={() => setShowRootForm(false)} className="px-4 py-2 text-cyber-text-muted hover:text-cyber-text transition-colors">Cancel</button>
            </div>
          </form>
        </motion.div>
      )}

      {showInterForm && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="cyber-card border-brand/50">
          <form onSubmit={handleCreateInter} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-full font-bold text-brand uppercase tracking-tighter">New Intermediate CA Generator</div>
            <div>
              <label className="cyber-label">Signing Authority (Issuer)</label>
              <select 
                value={formData.issuerId}
                onChange={e => setFormData({...formData, issuerId: e.target.value})}
                className="cyber-input"
                required
              >
                <option value="">Select Issuer...</option>
                {allIssuers.map(r => <option key={r.id} value={r.id}>{r.type === 'root' ? '[ROOT]' : '[INTER]'} {r.commonName}</option>)}
              </select>
            </div>
            <div>
              <label className="cyber-label">Common Name</label>
              <input 
                value={formData.commonName} 
                onChange={e => setFormData({...formData, commonName: e.target.value})}
                className="cyber-input" placeholder="e.g. Regional Sub-CA" 
              />
            </div>
            <div>
              <label className="cyber-label">Algorithm</label>
              <select 
                value={formData.algorithm}
                onChange={e => setFormData({...formData, algorithm: e.target.value as any})}
                className="cyber-input"
              >
                <option value="RSA">RSA (2048-bit)</option>
                <option value="ECC">ECC (P-256)</option>
              </select>
            </div>
             <div className="col-span-full flex gap-4 pt-4">
              <button type="submit" className="cyber-button">Issue Intermediate</button>
              <button type="button" onClick={() => setShowInterForm(false)} className="px-4 py-2 text-cyber-text-muted hover:text-cyber-text transition-colors">Cancel</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="space-y-6">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-brand" />
          Trust Hierarchy
        </h3>
        {roots.length === 0 && (
          <div className="p-12 border border-dashed border-cyber-border rounded-xl text-center text-cyber-text-muted">
            No Root CAs found. Create one to begin the trust chain.
          </div>
        )}
        <div className="space-y-8">
          {renderTree()}
        </div>
      </div>
    </div>
  );
}

function CACard({ cert, level = 0, onRevoke }: { cert: any, level?: number, onRevoke: () => void }) {
  const [showCert, setShowCert] = useState(false);
  
  return (
    <div className={`cyber-card relative overflow-hidden ${cert.isRevoked ? 'opacity-50 grayscale' : ''} ${level > 0 ? 'bg-white/[0.03] scale-[0.98] origin-left' : ''}`}>
      {cert.isRevoked && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="bg-danger text-white px-8 py-2 rotate-[-10deg] font-bold text-xl border-4 border-white shadow-xl uppercase">
            REVOKED
          </div>
        </div>
      )}
      <div className="flex justify-between items-start">
        <div className="flex gap-4">
          <div className={`p-3 rounded-xl bg-white/5 ${cert.type === 'root' ? 'text-brand' : 'text-purple-400'}`}>
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-cyber-text-muted mb-1">
              {cert.type === 'root' ? 'ROOT TRUST ANCHOR' : 'INTERMEDIATE CA'}
            </div>
            <h4 className="text-lg font-bold">{cert.commonName}</h4>
            <div className="text-sm text-cyber-text-muted mt-1 font-mono">
              Serial: {cert.id.split('-')[0].toUpperCase()}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowCert(!showCert)}
            className="p-2 hover:bg-white/5 rounded-lg text-cyber-text-muted hover:text-brand transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
          {!cert.isRevoked && (
            <button 
              onClick={onRevoke}
              className="p-2 hover:bg-danger/20 rounded-lg text-cyber-text-muted hover:text-danger transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {showCert && (
        <motion.div 
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="mt-6 pt-6 border-t border-cyber-border overflow-hidden"
        >
          <div className="bg-black/50 p-4 rounded-lg space-y-4">
            <div>
              <div className="text-[10px] text-brand font-bold mb-2 uppercase tracking-widest">Public Key (SPKI)</div>
              <pre className="text-[9px] font-mono leading-tight whitespace-pre-wrap break-all text-cyber-text-muted opacity-80">
                {cert.publicKey}
              </pre>
            </div>
            <div>
              <div className="text-[10px] text-brand font-bold mb-2 uppercase tracking-widest">X.509 Certificate (PEM)</div>
              <pre className="text-[9px] font-mono leading-tight whitespace-pre-wrap break-all text-cyber-text-muted">
                {cert.certificate}
              </pre>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 text-xs font-mono">
             <div>
               <span className="text-cyber-text-muted">ISSUER:</span><br/>
               {cert.type === 'root' ? 'SELF-SIGNED' : cert.issuerId?.split('-')[0]}
             </div>
             <div>
               <span className="text-cyber-text-muted">CREATED:</span><br/>
               {new Date(cert.createdAt).toLocaleDateString()}
             </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
