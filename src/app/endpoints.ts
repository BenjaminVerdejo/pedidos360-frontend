// URLs de los microservicios en el entorno LOCAL (docker compose en el equipo).
// El build "cloud" reemplaza este archivo por endpoints.cloud.ts (ver angular.json).
export const API_URL = 'http://localhost:8081'; // bff-service: pedidos y catalogo
export const ADMIN_API_URL = 'http://localhost:8082'; // rabbit-admin-service
export const ANALITICA_API_URL = 'http://localhost:8083'; // analitica-service (Kafka)
export const KAFKA_ADMIN_API_URL = 'http://localhost:8084'; // kafka-admin-service
