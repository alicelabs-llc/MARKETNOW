# MarketNow — Infraestructura de confianza para agentes de IA

[English README](README.md) · [Catálogo](https://marketnow.site) · [Estado](https://status.marketnow.site) · [npm](https://www.npmjs.com/package/marketnow-mcp)

MarketNow ayuda a localizar herramientas MCP, revisar su procedencia y evidencia de seguridad y verificar credenciales firmadas antes de autorizar acciones. Un resultado favorable no autoriza instalar una herramienta.

## Inicio rápido

- Remoto (Streamable HTTP): `https://marketnow.site/api/mcp` (usa un cliente compatible).
- Local (stdio, Node.js 18+): `npx -y marketnow-mcp`.
- Busca una capacidad en el catálogo y revisa sus permisos, licencia y evidencia antes de instalar.

Consulta el [README principal en inglés](README.md) para configuración, ejemplo de búsqueda, arquitectura, prueba local reproducible, métricas y navegación. La [documentación del paquete](mcp-server/README.md) contiene las 15 herramientas y las instrucciones por cliente.

Los recuentos del catálogo cambian: [estadísticas oficiales](https://www.marketnow.site/api/stats.json). Para el modelo de confianza, utiliza claves CA independientes y evidencia de revocación cuando corresponda.

## Licencias

El paquete npm declara MIT y tiene su [licencia](mcp-server/LICENSE). La raíz del repositorio contiene una [licencia propietaria distinta](LICENSE). Este documento no cambia los términos ni amplía permisos sobre componentes propietarios.

[Reportar problemas](https://github.com/alicelabs-llc/MARKETNOW/issues) · [Seguridad](SECURITY.md) · [Contribuir](CONTRIBUTING.md)

Hecho por AliceLabs LLC.