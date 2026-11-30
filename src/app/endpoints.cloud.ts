// URLs en la NUBE: todo pasa por el API Manager (AWS API Gateway), que valida el JWT de Azure AD
// y reenvia cada ruta al microservicio que corresponde en la instancia EC2.
// Reemplazar por la URL que entrega scripts/aws/crear-api-gateway.sh (sin "/" al final).
export const API_GATEWAY_URL = 'https://REEMPLAZAR.execute-api.us-east-1.amazonaws.com';

export const API_URL = API_GATEWAY_URL;
export const ADMIN_API_URL = API_GATEWAY_URL;
export const ANALITICA_API_URL = API_GATEWAY_URL;
export const KAFKA_ADMIN_API_URL = API_GATEWAY_URL;
