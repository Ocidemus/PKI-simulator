
import React from 'react';
import { usePKI } from '../store/PKIContext';
import { ShieldAlert, Trash2, CheckCircle2, History, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

export default function RevocationView() {
  const { certs, revokeCert } = usePKI();

  const revokedCerts = certs.filter(c => c.isRevoked);
  const activeCerts = certs.filter(c => !c.isRevoked);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-display font-bold mb-2">Certificate Revocation</h2>
        <p className="text-cyber-text-muted">Manage CRLs (Certificate Revocation Lists) and monitor revoked trust anchors.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="cyber-card">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-danger" />
              Revocation Dashboard
            </h3>
            
            <div className="space-y-4">
              {activeCerts.length === 0 && revokedCerts.length === 0 && (
                <div className="p-12 text-center text-cyber-text-muted italic opacity-50">
                  No certificates available for management.
                </div>
              )}
              
              {activeCerts.map(cert => (
                <div key={cert.id} className="flex items-center justify-between p-4 bg-cyber-bg border border-cyber-border rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-muted flex items-center justify-center text-brand">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{cert.commonName}</h4>
                      <p className="text-[10px] font-mono text-cyber-text-muted uppercase tracking-widest">{cert.type}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => revokeCert(cert.id)}
                    className="flex items-center gap-2 text-xs font-bold text-danger hover:bg-danger/10 px-4 py-2 rounded-lg transition-all"
                  >
                    <Trash2 className="w-3 h-3" /> Revoke
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="cyber-card">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <History className="w-5 h-5 text-cyber-text-muted" />
              Certificate Revocation List (CRL)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-cyber-border text-cyber-text-muted uppercase tracking-widest">
                    <th className="text-left py-3 px-4">Serial Number</th>
                    <th className="text-left py-3 px-4">Common Name</th>
                    <th className="text-left py-3 px-4">Revocation Date</th>
                    <th className="text-left py-3 px-4">Issuer</th>
                  </tr>
                </thead>
                <tbody>
                  {revokedCerts.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-cyber-text-muted opacity-50 italic">
                        CRL is currently empty. No active revocations.
                      </td>
                    </tr>
                  )}
                  {revokedCerts.map(cert => (
                    <motion.tr 
                      key={cert.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b border-cyber-border bg-danger/5"
                    >
                      <td className="py-3 px-4 text-danger font-bold">{cert.id.split('-')[0].toUpperCase()}</td>
                      <td className="py-3 px-4">{cert.commonName}</td>
                      <td className="py-3 px-4 text-cyber-text-muted">{format(Date.now(), 'yyyy-MM-dd HH:mm')}</td>
                      <td className="py-3 px-4 text-cyber-text-muted">{certs.find(c => c.id === cert.issuerId)?.commonName || 'System'}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
           <div className="cyber-card bg-danger/5 border-danger/20">
             <div className="flex gap-4">
                <Info className="w-5 h-5 text-danger shrink-0" />
                <div className="text-xs space-y-2">
                  <p className="font-bold text-danger uppercase tracking-widest">The Danger Zone</p>
                  <p className="text-cyber-text-muted">Revocation is permanent in this simulator. Once a certificate is added to the CRL, it will fail all future validation and signing checks.</p>
                  <p className="text-danger font-bold mt-2 font-mono text-[10px]">CRITICAL: Revoking a Root or Intermediate CA will automatically revoke all certificates in its trust chain.</p>
                </div>
             </div>
          </div>

          <div className="cyber-card">
            <h4 className="text-sm font-bold mb-4 uppercase tracking-widest text-cyber-text-muted">CRL Distribution Points</h4>
            <div className="p-4 bg-black/40 rounded-lg font-mono text-[10px] text-cyber-text-muted break-all">
              ldap://pki.simulator/crl/main.crl<br/>
              http://crl.pki.sim/revoked.der
            </div>
            <p className="text-[10px] text-cyber-text-muted mt-4 mt-2 italic">
              * Simulated URLs for educational architecture reference.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
