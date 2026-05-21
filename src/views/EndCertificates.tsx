
import React, { useState } from 'react';
import { usePKI } from '../store/PKIContext';
import { FileCheck, Plus, ExternalLink, Trash2, Globe, User, Shield } from 'lucide-react';
import { motion } from 'motion/react';

export default function EndCertificates() {
  const { certs, createEndCert, revokeCert } = usePKI();
  const [showForm, setShowForm] = useState(false);

  const issuers = certs.filter(c => c.type !== 'end-entity' && !c.isRevoked);
  const leafCerts = certs.filter(c => c.type === 'end-entity');

  const [formData, setFormData] = useState({
    commonName: 'example.com',
    organization: 'Web Services Inc',
    country: 'US',
    validityYears: 2,
    algorithm: 'RSA' as 'RSA' | 'ECC',
    issuerId: '',
    useType: 'server' as 'server' | 'user'
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.issuerId) return;
    await createEndCert({
      ...formData,
      notBefore: new Date(),
      notAfter: new Date(Date.now() + formData.validityYears * 365 * 24 * 60 * 60 * 1000)
    }, formData.issuerId);
    setShowForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold mb-2">End-Entity Certificates</h2>
          <p className="text-cyber-text-muted">Issue and manage certificates for servers, users, and automated services.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="cyber-button flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Issue New Certificate
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="cyber-card border-brand/50">
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-full font-bold text-brand uppercase tracking-tighter">Certificate Issuance Request</div>
            <div>
              <label className="cyber-label">Issuing Authority</label>
              <select 
                value={formData.issuerId}
                onChange={e => setFormData({...formData, issuerId: e.target.value})}
                className="cyber-input"
                required
              >
                <option value="">Select Issuer...</option>
                {issuers.map(i => <option key={i.id} value={i.id}>{i.commonName} ({i.type})</option>)}
              </select>
            </div>
            <div>
              <label className="cyber-label">Common Name (CN)</label>
              <input 
                value={formData.commonName} 
                onChange={e => setFormData({...formData, commonName: e.target.value})}
                className="cyber-input" placeholder="e.g. secure.app.com or John Doe" 
              />
            </div>
            <div>
              <label className="cyber-label">Certificate Type</label>
              <div className="flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setFormData({...formData, useType: 'server'})}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all ${formData.useType === 'server' ? 'bg-brand/10 border-brand text-brand' : 'border-cyber-border text-cyber-text-muted'}`}
                >
                  <Globe className="w-4 h-4" /> Server
                </button>
                <button 
                  type="button" 
                  onClick={() => setFormData({...formData, useType: 'user'})}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all ${formData.useType === 'user' ? 'bg-brand/10 border-brand text-brand' : 'border-cyber-border text-cyber-text-muted'}`}
                >
                  <User className="w-4 h-4" /> User
                </button>
              </div>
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
              <button type="submit" className="cyber-button">Issue Certificate</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-cyber-text-muted hover:text-cyber-text transition-colors">Cancel</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {leafCerts.length === 0 && (
          <div className="col-span-full p-12 border border-dashed border-cyber-border rounded-xl text-center text-cyber-text-muted">
            No active leaf certificates. Use an Intermediate CA to sign end-entity certs.
          </div>
        )}
        {leafCerts.map(cert => (
          <CertificateItem key={cert.id} cert={cert} onRevoke={() => revokeCert(cert.id)} />
        ))}
      </div>
    </div>
  );
}

function CertificateItem({ cert, onRevoke }: { cert: any, onRevoke: () => void, key?: string }) {
  const [showCert, setShowCert] = useState(false);
  const { certs } = usePKI();
  const issuer = certs.find(c => c.id === cert.issuerId);

  return (
    <div className={`cyber-card relative overflow-hidden ${cert.isRevoked ? 'opacity-50' : ''}`}>
      <div className="flex justify-between items-start">
        <div className="flex gap-4">
          <div className="p-3 rounded-xl bg-white/5 text-blue-400">
            <FileCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold">{cert.commonName}</h4>
            <div className="text-xs text-cyber-text-muted mt-1 font-mono">
              Signed by: {issuer?.commonName || 'Unknown'}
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
          className="mt-4 pt-4 border-t border-cyber-border overflow-hidden"
        >
          <div className="bg-black/50 p-3 rounded-lg mb-4 space-y-4">
            <div>
              <div className="text-[9px] text-brand font-bold mb-1 uppercase">Public Key</div>
              <pre className="text-[8px] font-mono leading-tight whitespace-pre-wrap break-all text-cyber-text-muted opacity-70">
                {cert.publicKey}
              </pre>
            </div>
            <div>
              <div className="text-[9px] text-brand font-bold mb-1 uppercase">Certificate</div>
              <pre className="text-[8px] font-mono leading-tight whitespace-pre-wrap break-all text-cyber-text-muted">
                {cert.certificate}
              </pre>
            </div>
          </div>
          <div className="text-[10px] font-mono grid grid-cols-2 gap-2 text-cyber-text-muted italic">
            <div>Valid From: {new Date(cert.createdAt).toLocaleDateString()}</div>
            <div>Status: {cert.isRevoked ? 'REVOKED' : 'VALID'}</div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
