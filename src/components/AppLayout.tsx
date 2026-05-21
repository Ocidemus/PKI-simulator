
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Terminal from './Terminal';
import Dashboard from '../views/Dashboard';
import CertificateAuthorities from '../views/CertificateAuthorities';
import EndCertificates from '../views/EndCertificates';
import DigitalSignature from '../views/DigitalSignature';
import NetworkVisualizer from '../views/NetworkVisualizer';
import Benchmarks from '../views/Benchmarks';
import RevocationView from '../views/RevocationView';
import { PKIProvider } from '../store/PKIContext';

export default function Layout() {
  const [activeView, setActiveView] = useState('dashboard');

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <Dashboard />;
      case 'ca': return <CertificateAuthorities />;
      case 'certs': return <EndCertificates />;
      case 'sign': return <DigitalSignature />;
      case 'visualize': return <NetworkVisualizer />;
      case 'revocation': return <RevocationView />;
      case 'benchmarks': return <Benchmarks />;
      default: return <Dashboard />;
    }
  };

  const getTitle = () => {
    switch (activeView) {
      case 'dashboard': return 'System Overview';
      case 'ca': return 'Certificate Authorities';
      case 'certs': return 'Digital Certificates';
      case 'sign': return 'Signature Lab';
      case 'visualize': return 'Trust Chain Visualization';
      case 'revocation': return 'Revocation Monitoring';
      case 'benchmarks': return 'Performance Metrics';
      default: return 'PKI Simulator';
    }
  };

  return (
    <PKIProvider>
      <div className="flex h-screen bg-cyber-bg text-cyber-text overflow-hidden relative">
        <Sidebar activeView={activeView} setActiveView={setActiveView} />
        
        <main className="flex-1 flex flex-col overflow-hidden relative">
          <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-[#0C0C0E] shrink-0">
            <div className="flex items-center space-x-4">
              <h2 className="text-lg font-medium text-white font-display">{getTitle()}</h2>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right hidden md:block">
                <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Global Status</div>
                <div className="text-xs text-zinc-300 font-mono">TLS_V1.3 / AES-256</div>
              </div>
              <button 
                onClick={() => setActiveView('certs')}
                className="px-4 py-1.5 bg-brand hover:brightness-110 text-black text-[10px] font-bold rounded transition-colors uppercase tracking-widest"
              >
                Issue Certificate
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto grid-bg p-8">
            <div className="max-w-6xl mx-auto mb-32">
              {renderView()}
            </div>
          </div>
        </main>

        <Terminal />
      </div>
    </PKIProvider>
  );
}
