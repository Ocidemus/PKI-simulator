
import * as pvutils from "pvutils";
import * as asn1js from "asn1js";
import * as pkijs from "pkijs";

export interface CryptoKeyPairs {
  publicKey: CryptoKey;
  privateKey: CryptoKey;
}

export interface CertConfig {
  commonName: string;
  organization: string;
  country: string;
  notBefore: Date;
  notAfter: Date;
  hashAlgorithm?: string;
}

export interface CertData {
  id: string;
  type: 'root' | 'intermediate' | 'end-entity';
  commonName: string;
  issuerId?: string;
  certificate: string; // PEM string
  privateKey?: string; // PEM string (simulated)
  publicKey: string; // PEM string
  isRevoked: boolean;
  createdAt: number;
}

export class PKIService {
  private crypto: Crypto;

  constructor() {
    this.crypto = window.crypto;
    pkijs.setEngine("browser", this.crypto, new pkijs.CryptoEngine({ crypto: this.crypto }));
  }

  async generateKeyPair(algorithm: 'RSA' | 'ECC'): Promise<CryptoKeyPairs> {
    if (algorithm === 'RSA') {
      return await this.crypto.subtle.generateKey(
        {
          name: "RSASSA-PKCS1-v1_5",
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: "SHA-256",
        },
        true,
        ["sign", "verify"]
      ) as CryptoKeyPairs;
    } else {
      return await this.crypto.subtle.generateKey(
        {
          name: "ECDSA",
          namedCurve: "P-256",
        },
        true,
        ["sign", "verify"]
      ) as CryptoKeyPairs;
    }
  }

  async createSelfSignedCert(config: CertConfig, keys: CryptoKeyPairs): Promise<{ certPEM: string, pubKeyPEM: string }> {
    const certificate = new pkijs.Certificate();

    certificate.version = 2; // v3
    certificate.serialNumber = new asn1js.Integer({ value: Math.floor(Math.random() * 10000000) });

    certificate.issuer.typesAndValues.push(new pkijs.AttributeTypeAndValue({
      type: "2.5.4.6", // Country
      value: new asn1js.PrintableString({ value: config.country })
    }));
    certificate.issuer.typesAndValues.push(new pkijs.AttributeTypeAndValue({
      type: "2.5.4.10", // Organization
      value: new asn1js.Utf8String({ value: config.organization })
    }));
    certificate.issuer.typesAndValues.push(new pkijs.AttributeTypeAndValue({
      type: "2.5.4.3", // Common Name
      value: new asn1js.Utf8String({ value: config.commonName })
    }));

    certificate.subject.typesAndValues.push(new pkijs.AttributeTypeAndValue({
      type: "2.5.4.6",
      value: new asn1js.PrintableString({ value: config.country })
    }));
    certificate.subject.typesAndValues.push(new pkijs.AttributeTypeAndValue({
      type: "2.5.4.10",
      value: new asn1js.Utf8String({ value: config.organization })
    }));
    certificate.subject.typesAndValues.push(new pkijs.AttributeTypeAndValue({
      type: "2.5.4.3",
      value: new asn1js.Utf8String({ value: config.commonName })
    }));

    certificate.notBefore.value = config.notBefore;
    certificate.notAfter.value = config.notAfter;

    await certificate.subjectPublicKeyInfo.importKey(keys.publicKey);

    // Basic Constraints extension (is CA)
    const basicConstraints = new pkijs.BasicConstraints({
      cA: true,
      pathLenConstraint: 3
    });
    certificate.extensions = [
      new pkijs.Extension({
        extnID: "2.5.29.19",
        critical: true,
        extnValue: basicConstraints.toSchema().toBER(false),
        parsedValue: basicConstraints
      })
    ];

    await certificate.sign(keys.privateKey, config.hashAlgorithm || "SHA-256");

    const certBuffer = certificate.toSchema(true).toBER(false);
    
    // Export public key to PEM
    const pubKeyBuffer = await this.crypto.subtle.exportKey("spki", keys.publicKey);
    
    return {
      certPEM: this.formatPEM(certBuffer, "CERTIFICATE"),
      pubKeyPEM: this.formatPEM(pubKeyBuffer, "PUBLIC KEY")
    };
  }

  async createSignedCert(config: CertConfig, subjectKeys: CryptoKeyPairs, issuerCertPEM: string, issuerPrivateKey: CryptoKey, isCA: boolean = false): Promise<{ certPEM: string, pubKeyPEM: string }> {
    const issuerCertBuffer = this.pemToBinary(issuerCertPEM);
    const asn1Cert = asn1js.fromBER(issuerCertBuffer);
    const issuerCertificate = new pkijs.Certificate({ schema: asn1Cert.result });

    const certificate = new pkijs.Certificate();
    certificate.version = 2;
    certificate.serialNumber = new asn1js.Integer({ value: Math.floor(Math.random() * 10000000) });

    certificate.issuer = issuerCertificate.subject;

    certificate.subject.typesAndValues.push(new pkijs.AttributeTypeAndValue({
      type: "2.5.4.6",
      value: new asn1js.PrintableString({ value: config.country })
    }));
    certificate.subject.typesAndValues.push(new pkijs.AttributeTypeAndValue({
      type: "2.5.4.10",
      value: new asn1js.Utf8String({ value: config.organization })
    }));
    certificate.subject.typesAndValues.push(new pkijs.AttributeTypeAndValue({
      type: "2.5.4.3",
      value: new asn1js.Utf8String({ value: config.commonName })
    }));

    certificate.notBefore.value = config.notBefore;
    certificate.notAfter.value = config.notAfter;

    await certificate.subjectPublicKeyInfo.importKey(subjectKeys.publicKey);

    if (isCA) {
      const basicConstraints = new pkijs.BasicConstraints({ cA: true, pathLenConstraint: 2 });
      certificate.extensions = [
        new pkijs.Extension({
          extnID: "2.5.29.19",
          critical: true,
          extnValue: basicConstraints.toSchema().toBER(false),
          parsedValue: basicConstraints
        })
      ];
    }

    await certificate.sign(issuerPrivateKey, config.hashAlgorithm || "SHA-256");

    const certBuffer = certificate.toSchema(true).toBER(false);
    
    const pubKeyBuffer = await this.crypto.subtle.exportKey("spki", subjectKeys.publicKey);

    return {
      certPEM: this.formatPEM(certBuffer, "CERTIFICATE"),
      pubKeyPEM: this.formatPEM(pubKeyBuffer, "PUBLIC KEY")
    };
  }

  async signMessage(message: string, privateKey: CryptoKey): Promise<{ signature: string, hash: string, algorithm: string }> {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    
    // Hash first for display (standard algorithms often do this internally but we want to show it)
    const hashBuffer = await this.crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    const signatureBuffer = await this.crypto.subtle.sign(
      privateKey.algorithm.name === "RSASSA-PKCS1-v1_5" 
        ? { name: "RSASSA-PKCS1-v1_5" } 
        : { name: "ECDSA", hash: { name: "SHA-256" } },
      privateKey,
      data
    );

    const signatureArray = Array.from(new Uint8Array(signatureBuffer));
    const signatureHex = signatureArray.map(b => b.toString(16).padStart(2, '0')).join(':');

    return {
      signature: signatureHex,
      hash: hashHex,
      algorithm: privateKey.algorithm.name
    };
  }

  async verifySignature(message: string, signatureHex: string, publicKey: CryptoKey): Promise<boolean> {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    
    const signatureArray = new Uint8Array(
      signatureHex.split(':').map(h => parseInt(h, 16))
    );

    return await this.crypto.subtle.verify(
      publicKey.algorithm.name === "RSASSA-PKCS1-v1_5" 
        ? { name: "RSASSA-PKCS1-v1_5" } 
        : { name: "ECDSA", hash: { name: "SHA-256" } },
      publicKey,
      signatureArray,
      data
    );
  }

  private formatPEM(buffer: ArrayBuffer, label: string): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = window.btoa(binary);
    const result = base64.match(/.{1,64}/g)!.join("\n");
    return `-----BEGIN ${label}-----\n${result}\n-----END ${label}-----`;
  }

  private pemToBinary(pem: string): ArrayBuffer {
    const base64 = pem
      .replace(/-----BEGIN [^-]+-----/g, "")
      .replace(/-----END [^-]+-----/g, "")
      .replace(/\s/g, "");
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }
}

export const pkiInstance = new PKIService();
