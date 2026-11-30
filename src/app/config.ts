// URLs de los microservicios: locales en desarrollo y el API Gateway en la nube (build "cloud").
export { API_URL, ADMIN_API_URL, ANALITICA_API_URL, KAFKA_ADMIN_API_URL } from './endpoints';

// CLIENT_ID y TENANT_ID son identificadores PUBLICOS de Azure AD (no son secretos): una SPA no usa
// client secret, la seguridad se basa en PKCE + redirect URI registrada. Falso positivo SAST revisado.
export const CLIENT_ID = '82adc866-3948-44f8-993d-5658734ad794'; // nosemgrep: generic-api-key
export const TENANT_ID = '015cad58-1396-4898-9f0a-4cb1e1191c38';
export const API_SCOPE = `api://${CLIENT_ID}/Pedidos.Access`;
