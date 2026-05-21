
import React from 'react';
import { Shield, Key, FileText, Activity } from 'lucide-react';
import { usePKI } from '../store/PKIContext';
import { motion } from 'motion/react';

export default function Dashboard() {
  const { certs } = usePKI();

  const stats = [
    { label: 'Total Certificates', value: certs.length, icon: FileText, color: 'text-blue-400' },
    { label: 'Active CAs', value: certs.filter(c => c.type !== 'end-entity').length, icon: Shield, color: 'text-brand' },
    { label: 'Key Pairs', value: certs.length, icon: Key, color: 'text-purple-400' },
    { label: 'Revocations', value: certs.filter(c => c.isRevoked).length, icon: Activity, color: 'text-danger' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-display font-bold mb-2">System Overview</h2>
        <p className="text-cyber-text-muted">Welcome to the PKI Security Operations center. Monitor and manage your trust infrastructure.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="cyber-card flex items-center gap-4"
          >
            <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="cyber-label !mb-0">{stat.label}</p>
              <p className="text-2xl font-display font-bold">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="cyber-card">
          <h3 className="text-xl font-bold mb-6">Introduction to PKI</h3>
          <div className="prose prose-invert prose-brand max-w-none space-y-4 text-sm text-cyber-text-muted leading-relaxed">
            <p>
              Public Key Infrastructure (PKI) is the framework of roles, policies, hardware, software, and procedures 
              needed to create, manage, distribute, use, store, and revoke digital certificates.
            </p>
            <p>
              At the heart of PKI is the <strong>Certificate Authority (CA)</strong>, which acts as a trusted third party. 
              The CA validates identities and issues certificates that bind public keys to those identities.
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Root CA:</strong> The anchor of trust. Usually kept offline and used only to sign Intermediate CAs.</li>
              <li><strong>Intermediate CA:</strong> Operates as a proxy for the Root CA to handle day-to-day signing requests.</li>
              <li><strong>End-Entity Certs:</strong> The actual certificates used by web servers (SSL/TLS), users, or devices.</li>
            </ul>
          </div>
        </div>

        <div className="cyber-card relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Shield className="w-32 h-32" />
          </div>
          <h3 className="text-xl font-bold mb-6">Security Invariants</h3>
          <div className="space-y-6">
            <div>
              <h4 className="text-brand font-mono text-xs uppercase tracking-widest mb-2 font-bold">1. Integrity of the Root</h4>
              <p className="text-sm text-cyber-text-muted">Once compromised, the entire chain is invalidated. Root keys are the most sensitive assets.</p>
            </div>
            <div>
              <h4 className="text-brand font-mono text-xs uppercase tracking-widest mb-2 font-bold">2. Digital Signatures</h4>
              <p className="text-sm text-cyber-text-muted">Ensures non-repudiation. A signature created with a private key can only be verified with the corresponding public key.</p>
            </div>
            <div>
              <h4 className="text-brand font-mono text-xs uppercase tracking-widest mb-2 font-bold">3. Certificate Revocation</h4>
              <p className="text-sm text-cyber-text-muted">Trust must be revocable. If a key is stolen, the certificate must be added to a CRL (Certificate Revocation List).</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
