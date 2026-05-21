
import React, { useState } from 'react';
import { usePKI } from '../store/PKIContext';
import { pkiInstance } from '../lib/pki-service';
import { Key, PenTool, Search, CheckCircle2, XCircle, Info, ChevronRight, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

export default function DigitalSignature() {
  const { certs, keyMap, addLog, isChainValid } = usePKI();
  const [message, setMessage] = useState('Hello, this is a secure message from the PKI Simulator.');
  const [selectedCertId, setSelectedCertId] = useState('');
  const [signatureData, setSignatureData] = useState<any>(null);
  const [verifyStatus, setVerifyStatus] = useState<'idle' | 'success' | 'failed' | 'untrusted'>('idle');

  const handleSign = async () => {
    try {
      if (!selectedCertId) return;
      const keys = keyMap.get(selectedCertId);
      if (!keys || !keys.privateKey) throw new Error("Private key not found for selection.");

      // Check if certificate is still valid/not revoked
      if (!isChainValid(selectedCertId)) {
        addLog("Cannot sign with a revoked or untrusted certificate chain.", 'error');
        return;
      }

      addLog(`Initiating digital signature for message: "${message.substring(0, 20)}..."`, 'info');
      const result = await pkiInstance.signMessage(message, keys.privateKey);
      
      setSignatureData(result);
      setVerifyStatus('idle');
      addLog("Digital signature generated successfully.", 'success');
    } catch (error: any) {
      addLog(`Signing failed: ${error.message}`, 'error');
    }
  };

  const handleVerify = async () => {
    try {
      if (!selectedCertId || !signatureData) return;
      
      const cert = certs.find(c => c.id === selectedCertId);
      const keys = keyMap.get(selectedCertId);
      if (!keys || !keys.publicKey || !cert) throw new Error("Identity data not found for selection.");

      addLog("Verifying digital signature integrity...", 'info');
      const isSignatureValid = await pkiInstance.verifySignature(message, signatureData.signature, keys.publicKey);
      
      if (!isSignatureValid) {
        setVerifyStatus('failed');
        addLog("Signature verification FAILED. Data tampering or incorrect key detected.", 'error');
        return;
      }

      // Even if signature is mathematically valid, check the chain
      addLog("Validating trust chain for the signing identity...", 'info');
      const isTrusted = isChainValid(selectedCertId);

      if (isTrusted) {
        setVerifyStatus('success');
        addLog("Signature verification SUCCEEDED. Trust integrity confirmed.", 'success');
      } else {
        setVerifyStatus('untrusted');
        addLog("Signature is valid, but the certificate chain is COMPROMISED or REVOKED.", 'warning');
      }
    } catch (error: any) {
      addLog(`Verification failed: ${error.message}`, 'error');
      setVerifyStatus('failed');
    }
  };

  const activeCerts = certs.filter(c => !c.isRevoked);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-display font-bold mb-2">Digital Signatures</h2>
        <p className="text-cyber-text-muted">Simulate the lifecycle of high-integrity message signing and verification.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="cyber-card">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <PenTool className="w-5 h-5 text-brand" />
              Sign Message
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="cyber-label">Select Source Identity (Private Key)</label>
                <select 
                  value={selectedCertId}
                  onChange={e => setSelectedCertId(e.target.value)}
                  className="cyber-input"
                >
                  <option value="">Select Certificate...</option>
                  {activeCerts.map(c => (
                    <option key={c.id} value={c.id}>{c.commonName} ({c.type})</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="cyber-label">Plaintext Message</label>
                <textarea 
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  className="cyber-input h-32 resize-none"
                  placeholder="Enter message to sign..."
                />
              </div>

              <button 
                onClick={handleSign}
                disabled={!selectedCertId || !message}
                className="cyber-button w-full flex items-center justify-center gap-2"
              >
                <PenTool className="w-4 h-4" /> Generate Signature
              </button>
            </div>
          </div>

          {signatureData && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }}
              className="cyber-card bg-brand-muted border-brand/20"
            >
              <h3 className="text-sm font-bold uppercase tracking-widest text-brand mb-4">Signature Payload</h3>
              <div className="space-y-4 font-mono text-xs">
                <div>
                  <span className="text-cyber-text-muted">Hash (SHA-256):</span>
                  <div className="mt-1 break-all bg-black/30 p-2 rounded">{signatureData.hash}</div>
                </div>
                <div>
                  <span className="text-cyber-text-muted">Algorithm:</span>
                  <div className="mt-1 text-brand font-bold">{signatureData.algorithm}</div>
                </div>
                <div>
                  <span className="text-cyber-text-muted">Signature Bytes:</span>
                  <div className="mt-1 break-all bg-black/30 p-2 rounded h-24 overflow-y-auto whitespace-pre-wrap">
                    {signatureData.signature}
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex gap-4">
                <button 
                  onClick={handleVerify}
                  className="flex-1 cyber-button flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" /> Verify Now
                </button>
                <button 
                  onClick={() => {
                    setMessage(message + ' [edited]');
                    setVerifyStatus('idle');
                  }}
                  className="flex-1 cyber-button-outline text-xs"
                >
                  Tamper with Data
                </button>
              </div>
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
          <div className="cyber-card">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-blue-400" />
              Verification Engine
            </h3>
            
            {verifyStatus === 'idle' ? (
              <div className="flex flex-col items-center justify-center h-64 text-cyber-text-muted text-center italic">
                <div className="p-4 bg-white/5 rounded-full mb-4">
                  <Key className="w-8 h-8 opacity-20" />
                </div>
                <p>Signature data required for verification.<br/>Generate one using the signing panel.</p>
              </div>
            ) : (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-6"
              >
                <div className={`p-8 rounded-xl border flex flex-col items-center justify-center text-center ${verifyStatus === 'success' ? 'bg-brand/10 border-brand/50' : verifyStatus === 'untrusted' ? 'bg-warning/10 border-warning/50' : 'bg-danger/10 border-danger/50'}`}>
                  {verifyStatus === 'success' ? (
                    <CheckCircle2 className="w-12 h-12 text-brand mb-4" />
                  ) : verifyStatus === 'untrusted' ? (
                    <ShieldAlert className="w-12 h-12 text-warning mb-4" />
                  ) : (
                    <XCircle className="w-12 h-12 text-danger mb-4" />
                  )}
                  <h4 className={`text-xl font-bold ${verifyStatus === 'success' ? 'text-brand' : verifyStatus === 'untrusted' ? 'text-warning' : 'text-danger'}`}>
                    {verifyStatus === 'success' ? 'VALID SIGNATURE' : verifyStatus === 'untrusted' ? 'UNTRUSTED CHAIN' : 'INVALID SIGNATURE'}
                  </h4>
                  <p className="text-sm text-cyber-text-muted mt-2">
                    {verifyStatus === 'success' 
                      ? 'The message integrity is intact and the identity is confirmed.' 
                      : verifyStatus === 'untrusted'
                      ? 'The signature is mathematically valid, but the certificate chain has been REVOKED.'
                      : 'The message has been modified or the public key does not match.'}
                  </p>
                </div>

                <div className="space-y-4">
                  <h5 className="text-xs font-mono uppercase tracking-widest text-cyber-text-muted">Verification Workflow</h5>
                  <div className="space-y-2">
                     <WorkflowStep index={1} label="Hash Extraction" status="complete" description="Message hash recalculated from current message text." />
                     <WorkflowStep index={2} label="Key Retrieval" status="complete" description="Public key retrieved from the associated certificate." />
                     <WorkflowStep index={3} label="Decryption/Verification" status={verifyStatus !== 'failed' ? 'complete' : 'error'} description="Comparing recalculated hash with decrypted signature value." />
                     <WorkflowStep index={4} label="Chain Validation" status={verifyStatus === 'success' ? 'complete' : verifyStatus === 'untrusted' ? 'error' : 'idle'} description="Tracing the trust anchor back to a valid Root CA." />
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <div className="cyber-card bg-blue-500/5">
             <div className="flex gap-4">
                <Info className="w-5 h-5 text-blue-400 shrink-0" />
                <div className="text-xs space-y-2">
                  <p className="font-bold text-blue-400 uppercase tracking-widest">How it works</p>
                  <p className="text-cyber-text-muted">Digital signatures use <strong>Asymmetric Cryptography</strong>. A hash of the message is encrypted with the <strong>Private Key</strong>. To verify, the <strong>Public Key</strong> is used to decrypt the hash, which is then compared to a fresh hash of the message.</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkflowStep({ index, label, status, description }: { index: number, label: string, status: 'complete' | 'error', description: string }) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${status === 'complete' ? 'bg-brand text-cyber-bg' : 'bg-danger text-white'}`}>
          {index}
        </div>
        <div className="w-[1px] h-full bg-cyber-border mt-1" />
      </div>
      <div>
        <div className="text-sm font-bold">{label}</div>
        <div className="text-[11px] text-cyber-text-muted">{description}</div>
      </div>
    </div>
  );
}
