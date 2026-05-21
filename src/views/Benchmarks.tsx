
import React, { useState, useEffect } from 'react';
import { usePKI } from '../store/PKIContext';
import { pkiInstance } from '../lib/pki-service';
import { BarChart3, Zap, Lock, ShieldCheck, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function Benchmarks() {
  const [benchmarking, setBenchmarking] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const { addLog } = usePKI();

  const runBenchmark = async () => {
    setBenchmarking(true);
    addLog("Starting Cryptographic Benchmarking: RSA-2048 vs ECC-P256", 'info');
    
    const benchmarks = [];

    // KEY GENERATION
    addLog("Measuring Key Generation performance...", "info");
    const rsaStart = performance.now();
    await pkiInstance.generateKeyPair('RSA');
    const rsaEnd = performance.now();

    const eccStart = performance.now();
    await pkiInstance.generateKeyPair('ECC');
    const eccEnd = performance.now();

    benchmarks.push({ 
      name: 'Key Gen (ms)', 
      RSA: parseFloat((rsaEnd - rsaStart).toFixed(2)), 
      ECC: parseFloat((eccEnd - eccStart).toFixed(2)),
      description: 'Time taken to generate a new public/private key pair.'
    });

    // SIGNING
    addLog("Measuring Signing performance...", "info");
    const rsaKeys = await pkiInstance.generateKeyPair('RSA');
    const eccKeys = await pkiInstance.generateKeyPair('ECC');
    const msg = "Benchmark message for signing performance verification.";

    const rsaSignStart = performance.now();
    for(let i=0; i<10; i++) await pkiInstance.signMessage(msg, rsaKeys.privateKey);
    const rsaSignEnd = performance.now();

    const eccSignStart = performance.now();
    for(let i=0; i<10; i++) await pkiInstance.signMessage(msg, eccKeys.privateKey);
    const eccSignEnd = performance.now();

    benchmarks.push({ 
      name: 'Signing x10 (ms)', 
      RSA: parseFloat((rsaSignEnd - rsaSignStart).toFixed(2)), 
      ECC: parseFloat((eccSignEnd - eccSignStart).toFixed(2)),
      description: 'Time taken to perform 10 digital signature operations.'
    });

    // VERIFICATION
    addLog("Measuring Verification performance...", "info");
    const rsaSig = await pkiInstance.signMessage(msg, rsaKeys.privateKey);
    const eccSig = await pkiInstance.signMessage(msg, eccKeys.privateKey);

    const rsaVerStart = performance.now();
    for(let i=0; i<10; i++) await pkiInstance.verifySignature(msg, rsaSig.signature, rsaKeys.publicKey);
    const rsaVerEnd = performance.now();

    const eccVerStart = performance.now();
    for(let i=0; i<10; i++) await pkiInstance.verifySignature(msg, eccSig.signature, eccKeys.publicKey);
    const eccVerEnd = performance.now();

    benchmarks.push({ 
      name: 'Verify x10 (ms)', 
      RSA: parseFloat((rsaVerEnd - rsaVerStart).toFixed(2)), 
      ECC: parseFloat((eccVerEnd - eccVerStart).toFixed(2)),
      description: 'Time taken to perform 10 signature verification operations.'
    });

    // KEY SIZE (EMPIRICAL)
    const rsaPubKey = await pkiInstance.generateKeyPair('RSA');
    const eccPubKey = await pkiInstance.generateKeyPair('ECC');
    const rsaExport = await window.crypto.subtle.exportKey('spki', rsaPubKey.publicKey);
    const eccExport = await window.crypto.subtle.exportKey('spki', eccPubKey.publicKey);

    benchmarks.push({ 
      name: 'Trans. Size (bytes)', 
      RSA: rsaExport.byteLength, 
      ECC: eccExport.byteLength,
      description: 'Actual bytes required to transmit the public key in SPKI format.'
    });

    setResults(benchmarks);
    setBenchmarking(false);
    addLog("Benchmark suite completed. Results updated.", 'success');
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold mb-2">Algorithm Benchmarking</h2>
          <p className="text-cyber-text-muted">Compare performance and efficiency of RSA (Legacy) vs ECC (Modern).</p>
        </div>
        <button 
          onClick={runBenchmark} 
          disabled={benchmarking}
          className="cyber-button flex items-center gap-2"
        >
          {benchmarking ? <Zap className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
          {benchmarking ? 'Running...' : 'Run Test Suite'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="cyber-card lg:col-span-2 min-h-[400px]">
          <h3 className="text-lg font-bold mb-8">Performance Comparison (ms)</h3>
          {results.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-cyber-text-muted italic opacity-50">
               <p>No benchmark data recorded. Execute a test suite to view metrics.</p>
            </div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={results.slice(0, 3)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#20242D" />
                  <XAxis dataKey="name" stroke="#8A8F98" fontSize={12} />
                  <YAxis stroke="#8A8F98" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#12141A', border: '1px solid #20242D', borderRadius: '8px' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Legend verticalAlign="top" height={40}/>
                  <Bar dataKey="RSA" fill="#8884d8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ECC" fill="#00FFAD" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="cyber-card">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Lock className="w-5 h-5 text-brand" />
            Key Size Comparison
          </h3>
          <div className="space-y-4">
             <div className="p-4 bg-white/5 rounded-xl border border-cyber-border">
               <div className="flex justify-between items-center mb-2">
                 <span className="text-xs font-mono text-cyber-text-muted">RSA-2048</span>
                 <span className="text-xs font-bold font-mono">2048 Bits</span>
               </div>
               <div className="w-full h-2 bg-cyber-bg rounded-full overflow-hidden">
                 <div className="h-full bg-purple-500 w-full" />
               </div>
             </div>
             <div className="p-4 bg-white/5 rounded-xl border border-cyber-border">
               <div className="flex justify-between items-center mb-2">
                 <span className="text-xs font-mono text-brand">ECC-P256</span>
                 <span className="text-xs font-bold font-mono">256 Bits</span>
               </div>
               <div className="w-full h-2 bg-cyber-bg rounded-full overflow-hidden">
                 <div className="h-full bg-brand w-[12.5%]" />
               </div>
             </div>
             <p className="text-xs text-cyber-text-muted leading-relaxed mt-4">
              <strong>Trivia:</strong> An ECC 256-bit key provides roughly the same security level as an RSA 3072-bit key, while being significantly smaller and faster to process on mobile devices.
             </p>
          </div>
        </div>

        <div className="cyber-card bg-brand-muted border-brand/20">
          <div className="flex gap-4">
             <Info className="w-5 h-5 text-brand shrink-0" />
             <div className="text-xs space-y-2">
                <h4 className="font-bold text-brand uppercase tracking-widest">Why ECC is winning</h4>
                <p className="text-cyber-text-muted leading-relaxed">
                  Elliptic Curve Cryptography (ECC) relies on the algebraic structure of elliptic curves. It permits much smaller keys to provide equivalent security, meaning:
                </p>
                <ul className="list-disc pl-4 text-cyber-text-muted space-y-1">
                  <li>Lighter CPU load for signing/verification</li>
                  <li>Lower power consumption (critical for IoT/Mobile)</li>
                  <li>Less bandwidth required for certificate transmission</li>
                  <li>Higher security throughput for servers</li>
                </ul>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
