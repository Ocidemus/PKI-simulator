
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CertData, pkiInstance, CryptoKeyPairs } from '../lib/pki-service';

interface PKIContextType {
  certs: CertData[];
  keyMap: Map<string, CryptoKeyPairs>;
  logs: LogEntry[];
  addLog: (message: string, type?: 'info' | 'success' | 'error' | 'warning') => void;
  createRootCA: (config: any) => Promise<void>;
  createIntermediateCA: (config: any, issuerId: string) => Promise<void>;
  createEndCert: (config: any, issuerId: string) => Promise<void>;
  revokeCert: (id: string) => void;
  isChainValid: (id: string) => boolean;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
}

const PKIContext = createContext<PKIContextType | undefined>(undefined);

export function PKIProvider({ children }: { children: ReactNode }) {
  const [certs, setCerts] = useState<CertData[]>([]);
  const [keyMap] = useState<Map<string, CryptoKeyPairs>>(new Map());
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = (message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') => {
    setLogs(prev => [
      { id: Math.random().toString(36).substr(2, 9), timestamp: Date.now(), message, type },
      ...prev.slice(0, 99)
    ]);
  };

  const createRootCA = async (config: any) => {
    try {
      addLog(`Generating ${config.algorithm} key pair for Root CA...`, 'info');
      const keys = await pkiInstance.generateKeyPair(config.algorithm);
      
      addLog("Key pair generated. Self-signing Root Certificate...", "info");
      const { certPEM, pubKeyPEM } = await pkiInstance.createSelfSignedCert(config, keys);
      
      const id = crypto.randomUUID();
      const newCert: CertData = {
        id,
        type: 'root',
        commonName: config.commonName,
        certificate: certPEM,
        publicKey: pubKeyPEM,
        isRevoked: false,
        createdAt: Date.now()
      };

      keyMap.set(id, keys);
      setCerts(prev => [...prev, newCert]);
      addLog(`Root CA "${config.commonName}" created successfully.`, 'success');
    } catch (error: any) {
      addLog(`Failed to create Root CA: ${error.message}`, 'error');
    }
  };

  const createIntermediateCA = async (config: any, issuerId: string) => {
    try {
      const issuerKeys = keyMap.get(issuerId);
      const issuerCert = certs.find(c => c.id === issuerId);
      if (!issuerKeys || !issuerCert) throw new Error("Issuer keys or certificate not found");

      addLog(`Generating ${config.algorithm} key pair for Intermediate CA...`, 'info');
      const keys = await pkiInstance.generateKeyPair(config.algorithm);
      
      addLog(`Signing Intermediate CA certificate with Root CA: ${issuerCert.commonName}...`, "info");
      const { certPEM, pubKeyPEM } = await pkiInstance.createSignedCert(config, keys, issuerCert.certificate, issuerKeys.privateKey, true);
      
      const id = crypto.randomUUID();
      const newCert: CertData = {
        id,
        type: 'intermediate',
        issuerId,
        commonName: config.commonName,
        certificate: certPEM,
        publicKey: pubKeyPEM,
        isRevoked: false,
        createdAt: Date.now()
      };

      keyMap.set(id, keys);
      setCerts(prev => [...prev, newCert]);
      addLog(`Intermediate CA "${config.commonName}" created and signed.`, 'success');
    } catch (error: any) {
      addLog(`Failed to create Intermediate CA: ${error.message}`, 'error');
    }
  };

  const createEndCert = async (config: any, issuerId: string) => {
    try {
      const issuerKeys = keyMap.get(issuerId);
      const issuerCert = certs.find(c => c.id === issuerId);
      if (!issuerKeys || !issuerCert) throw new Error("Issuer keys or certificate not found");

      addLog(`Generating ${config.algorithm} key pair for end-entity...`, 'info');
      const keys = await pkiInstance.generateKeyPair(config.algorithm);
      
      addLog(`Signing end-entity certificate with ${issuerCert.commonName}...`, "info");
      const { certPEM, pubKeyPEM } = await pkiInstance.createSignedCert(config, keys, issuerCert.certificate, issuerKeys.privateKey, false);
      
      const id = crypto.randomUUID();
      const newCert: CertData = {
        id,
        type: 'end-entity',
        issuerId,
        commonName: config.commonName,
        certificate: certPEM,
        publicKey: pubKeyPEM,
        isRevoked: false,
        createdAt: Date.now()
      };

      keyMap.set(id, keys);
      setCerts(prev => [...prev, newCert]);
      addLog(`Certificate for "${config.commonName}" issued successfully.`, 'success');
    } catch (error: any) {
      addLog(`Failed to issue certificate: ${error.message}`, 'error');
    }
  };

  const revokeCert = (id: string) => {
    setCerts(prev => {
      const toRevoke = new Set<string>();
      
      const findDescendants = (parentId: string) => {
        toRevoke.add(parentId);
        prev.filter(c => c.issuerId === parentId).forEach(child => findDescendants(child.id));
      };

      findDescendants(id);
      
      return prev.map(c => toRevoke.has(c.id) ? { ...c, isRevoked: true } : c);
    });
    
    const cert = certs.find(c => c.id === id);
    addLog(`Certificate "${cert?.commonName}" ${cert?.type === 'end-entity' ? '' : 'and all its descendants have'} been revoked due to compromise.`, 'warning');
  };

  const isChainValid = (certId: string): boolean => {
    const cert = certs.find(c => c.id === certId);
    if (!cert || cert.isRevoked) return false;
    if (cert.type === 'root') return !cert.isRevoked;
    if (!cert.issuerId) return false;
    return isChainValid(cert.issuerId);
  };

  return (
    <PKIContext.Provider value={{ 
      certs, keyMap, logs, addLog, 
      createRootCA, createIntermediateCA, createEndCert, revokeCert, isChainValid 
    }}>
      {children}
    </PKIContext.Provider>
  );
}

export function usePKI() {
  const context = useContext(PKIContext);
  if (context === undefined) {
    throw new Error('usePKI must be used within a PKIProvider');
  }
  return context;
}
