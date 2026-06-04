# Liferay Cloud

Simulador web full-stack de una consola cloud enterprise para formacion de desarrolladores. La app usa Node.js, Express, HTML, CSS, JavaScript y persistencia JSON.

> Nota: es una experiencia didactica original inspirada en plataformas PaaS modernas; no es una copia oficial ni una implementacion real de ninguna plataforma comercial.

## Ejecutar en local

```bash
npm install
npm start
```

Abre `http://localhost:3000`.

## Desplegar en Render

1. Sube la carpeta a un repositorio Git.
2. Crea un Web Service en Render.
3. Usa estos comandos:
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Render usara la variable `PORT` automaticamente.

## Uso en formacion

La demo esta pensada para una sesion de 30-45 minutos:

- Dashboard: estado general del proyecto, runtime, storage, base de datos y metricas.
- Projects: contexto del proyecto cloud y stack enterprise.
- Environments: diferencias entre Development, Staging y Production.
- Runtime: instancias efimeras, health checks y reinicio simulado.
- Deployments: pipeline visual y registro persistente de deployments.
- Logs: consola de observabilidad con filtros y generacion de incidencias.
- Environment Variables: configuracion externa por entorno.
- Secrets: secretos ocultos, rotacion y alerta de secreto expuesto.
- Database: conexion, pool, backups y query lenta simulada.
- Storage: object storage para documentos persistentes.
- Integrations: latencias, timeouts, retries y circuit breakers.
- Activity / Audit: trazabilidad operativa.
- Cloud Readiness Review: checklist interactivo con puntuacion.
- Results: historico persistente de resultados y recomendaciones.

## Persistencia

Los datos se guardan en `data/db.json`:

- deployments
- logs
- incidencias
- readiness reviews
- resultados
- activity logs

Si necesitas reiniciar la demo, elimina `data/db.json` y vuelve a arrancar la app.
