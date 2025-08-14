declare module 'jwks-client' {
  interface JwksClient {
    getSigningKey(kid: string, callback: (err: any, key?: any) => void): void;
  }
  
  interface JwksClientOptions {
    jwksUri: string;
    cache?: boolean;
    cacheMaxEntries?: number;
    cacheMaxAge?: number;
    jwksRequestsPerMinute?: number;
    rateLimit?: boolean;
  }

  function jwksClient(options: JwksClientOptions): JwksClient;
  
  export = jwksClient;
}
