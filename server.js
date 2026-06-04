const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

app.use(express.json());
app.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(express.static(path.join(__dirname, "public")));

const initialState = {
  services: [
    { id: "liferay", name: "liferay", type: "Application", environment: "prd", status: "Healthy", version: "7.4-u92", build: "portal-main-1842", branch: "main", replicas: 3, cpu: "34%", memory: "61%", lastDeploy: "2026-06-04 08:20" },
    { id: "webserver", name: "webserver", type: "Edge", environment: "prd", status: "Healthy", version: "nginx-1.25", build: "edge-552", branch: "main", replicas: 2, cpu: "18%", memory: "42%", lastDeploy: "2026-06-03 18:12" },
    { id: "search", name: "search", type: "Search", environment: "prd", status: "Warning", version: "opensearch-2.11", build: "search-219", branch: "main", replicas: 2, cpu: "58%", memory: "74%", lastDeploy: "2026-06-02 10:44" },
    { id: "database", name: "database", type: "Persistence", environment: "prd", status: "Healthy", version: "oracle-compatible", build: "managed", branch: "-", replicas: 1, cpu: "22%", memory: "49%", lastDeploy: "managed" },
    { id: "backup", name: "backup", type: "Job", environment: "prd", status: "Healthy", version: "daily-retention-30", build: "backup-87", branch: "-", replicas: 1, cpu: "6%", memory: "18%", lastDeploy: "2026-06-04 02:00" }
  ],
  runtimeInstances: [
    { name: "instance-01", status: "Healthy", cpu: "29%", memory: "54%", latency: "41ms", uptime: "14d", requests: "96/min", health: "Passing" },
    { name: "instance-02", status: "Healthy", cpu: "36%", memory: "60%", latency: "47ms", uptime: "14d", requests: "101/min", health: "Passing" },
    { name: "instance-03", status: "Healthy", cpu: "22%", memory: "51%", latency: "44ms", uptime: "14d", requests: "87/min", health: "Passing" }
  ],
  integrations: [
    { service: "LDAP", latency: "82ms", timeout: "2s", retries: "2", circuitBreaker: "Closed", status: "Degraded" },
    { service: "Oracle", latency: "35ms", timeout: "3s", retries: "1", circuitBreaker: "Closed", status: "Healthy" },
    { service: "API usuarios", latency: "124ms", timeout: "2s", retries: "3", circuitBreaker: "Closed", status: "Healthy" },
    { service: "Bus integracion", latency: "47ms", timeout: "4s", retries: "2", circuitBreaker: "Closed", status: "Healthy" },
    { service: "Servicio pagos", latency: "220ms", timeout: "2s", retries: "3", circuitBreaker: "Half-open", status: "Warning" },
    { service: "Search Engine", latency: "61ms", timeout: "2s", retries: "2", circuitBreaker: "Closed", status: "Healthy" }
  ],
  secrets: [
    { name: "ORACLE_PASSWORD", value: "********", status: "Protected", lastRotation: "2026-05-28 09:00" },
    { name: "LDAP_BIND_PASSWORD", value: "********", status: "Protected", lastRotation: "2026-05-22 11:30" },
    { name: "SMTP_TOKEN", value: "********", status: "Protected", lastRotation: "2026-05-19 16:45" },
    { name: "SEARCH_API_KEY", value: "********", status: "Protected", lastRotation: "2026-05-14 08:15" }
  ],
  envVariables: [
    { name: "APP_ENV", value: "production", environment: "Production", type: "Runtime", updatedAt: "2026-06-01 10:00" },
    { name: "LOG_LEVEL", value: "INFO", environment: "Production", type: "Runtime", updatedAt: "2026-05-28 09:30" },
    { name: "DATABASE_URL", value: "********", environment: "Production", type: "Secret ref", updatedAt: "2026-05-26 13:15" },
    { name: "STORAGE_BUCKET", value: "portal-documents-storage", environment: "Production", type: "Storage", updatedAt: "2026-05-21 12:00" },
    { name: "LDAP_URL", value: "ldaps://ldap.internal", environment: "Production", type: "Integration", updatedAt: "2026-05-18 16:20" },
    { name: "API_GATEWAY_URL", value: "https://api-gateway.internal", environment: "Production", type: "Integration", updatedAt: "2026-05-17 08:40" }
  ],
  liferayConnections: [],
  storageDocuments: [
    { name: "migration-plan.pdf", size: "2.4 MB", access: "Private", uploadedAt: "2026-06-01 11:15" },
    { name: "portal-assets.zip", size: "184 MB", access: "Private", uploadedAt: "2026-05-30 17:50" }
  ],
  deployments: [
    { version: "v1.4.3-dev", environment: "Development", author: "ana.ramos", date: "2026-06-04 08:20", status: "Succeeded", duration: "2m 18s", commit: "a81f2c9" },
    { version: "v1.4.2-rc", environment: "Staging", author: "miguel.soto", date: "2026-06-03 18:12", status: "Succeeded", duration: "3m 01s", commit: "9b42aa1" },
    { version: "v1.4.1", environment: "Production", author: "laura.vega", date: "2026-06-02 10:44", status: "Succeeded", duration: "3m 34s", commit: "0d72e8f" },
    { version: "v1.4.0 rollback", environment: "Production", author: "ops.cloud", date: "2026-05-30 21:10", status: "Rolled back", duration: "1m 56s", commit: "62fc331" }
  ],
  logs: [
    log("INFO", "Runtime", "Runtime started"),
    log("INFO", "Database", "Connected to database"),
    log("WARN", "Database", "Slow query detected"),
    log("ERROR", "Integrations", "Timeout calling LDAP"),
    log("WARN", "Runtime", "Instance restarted"),
    log("INFO", "Deployments", "Deployment completed"),
    log("ERROR", "Integrations", "External API unavailable")
  ],
  incidents: [],
  reviews: [],
  results: [],
  activity: [
    activity("laura.vega", "Deployment ejecutado", "portal-liferay-demo", "Production", "Info"),
    activity("ana.ramos", "Variable modificada", "DATABASE_URL", "Staging", "Medium"),
    activity("ops.cloud", "Secreto rotado", "SMTP_TOKEN", "Production", "High"),
    activity("ops.cloud", "Runtime reiniciado", "instance-03", "Production", "Medium")
  ]
};

function log(level, source, message) {
  return { id: cryptoId(), date: new Date().toISOString(), level, source, message };
}

function activity(user, action, resource, environment, severity) {
  return { id: cryptoId(), user, action, resource, environment, date: new Date().toISOString(), severity };
}

function cryptoId() {
  return Math.random().toString(36).slice(2, 10);
}

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(initialState, null, 2));
}

function readDb() {
  ensureDb();
  const db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  return migrateDb(db);
}

function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function addActivity(db, user, action, resource, environment, severity) {
  db.activity.unshift(activity(user, action, resource, environment, severity));
}

function migrateDb(db) {
  // Mantiene compatibles los datos creados antes de anadir estado persistente.
  let changed = false;
  for (const [key, value] of Object.entries(initialState)) {
    if (!Array.isArray(db[key])) {
      db[key] = value;
      changed = true;
    }
  }
  if (changed) writeDb(db);
  return db;
}

function formatDate(date = new Date()) {
  return date.toISOString().replace("T", " ").slice(0, 16);
}

function findIntegration(db, serviceName) {
  return db.integrations.find((integration) => integration.service === serviceName) || db.integrations[0];
}

app.get("/api/state", (_req, res) => {
  res.json(readDb());
});

app.post("/api/deployments", (_req, res) => {
  const db = readDb();
  const deployment = {
    version: `v1.4.${db.deployments.length + 1}`,
    environment: "Production",
    author: "training.user",
    date: formatDate(),
    status: "Succeeded",
    duration: `${2 + Math.floor(Math.random() * 3)}m ${10 + Math.floor(Math.random() * 40)}s`,
    commit: cryptoId()
  };
  db.deployments.unshift(deployment);
  db.logs.unshift(log("INFO", "Deployments", `Deployment ${deployment.version} completed`));
  addActivity(db, "training.user", "Deployment ejecutado", deployment.version, deployment.environment, "Info");
  writeDb(db);
  res.status(201).json({ deployment, db });
});

app.post("/api/deployments/rollback", (_req, res) => {
  const db = readDb();
  const deployment = {
    version: `v1.4.${db.deployments.length + 1} rollback`,
    environment: "Production",
    author: "ops.cloud",
    date: formatDate(),
    status: "Rolled back",
    duration: "1m 42s",
    commit: cryptoId()
  };
  db.deployments.unshift(deployment);
  db.logs.unshift(log("WARN", "Deployments", `Rollback executed for ${deployment.version}`));
  addActivity(db, "ops.cloud", "Rollback ejecutado", deployment.version, deployment.environment, "High");
  writeDb(db);
  res.status(201).json({ deployment, db });
});

app.post("/api/services/:id/action", (req, res) => {
  const db = readDb();
  const service = db.services.find((item) => item.id === req.params.id);
  if (!service) return res.status(404).json({ error: "Service not found" });

  const actionName = req.body.action || "restart";
  if (actionName === "restart") {
    service.status = "Restarting";
    service.cpu = "12%";
    db.logs.unshift(log("WARN", "Runtime", `${service.name} restart requested`));
    addActivity(db, "ops.cloud", "Servicio reiniciado", service.name, service.environment, "Medium");
  }
  if (actionName === "deploy") {
    service.status = "Deploying";
    service.build = `${service.name}-${1000 + Math.floor(Math.random() * 9000)}`;
    service.lastDeploy = formatDate();
    db.logs.unshift(log("INFO", "Deployments", `${service.name} deployment started from ${service.branch}`));
    addActivity(db, "training.user", "Deployment de servicio", service.name, service.environment, "Info");
  }
  if (actionName === "scale") {
    service.replicas += 1;
    service.status = "Healthy";
    db.logs.unshift(log("INFO", "Runtime", `${service.name} scaled to ${service.replicas} replicas`));
    addActivity(db, "ops.cloud", "Servicio escalado", service.name, service.environment, "Info");
  }
  if (actionName === "logs") {
    db.logs.unshift(log("INFO", "Runtime", `Opened live logs for ${service.name}`));
    addActivity(db, "training.user", "Logs consultados", service.name, service.environment, "Info");
  }

  writeDb(db);
  res.json({ service, db });
});

app.post("/api/logs/incident", (_req, res) => {
  const db = readDb();
  const incident = { id: cryptoId(), date: new Date().toISOString(), title: "External dependency latency", status: "Open", severity: "High" };
  db.incidents.unshift(incident);
  db.logs.unshift(log("ERROR", "Integrations", "External API unavailable during checkout flow"));
  db.logs.unshift(log("WARN", "Runtime", "Request latency above threshold"));
  addActivity(db, "observability.bot", "Incidencia generada", "API usuarios", "Production", "High");
  writeDb(db);
  res.status(201).json({ incident, db });
});

app.post("/api/runtime/restart", (_req, res) => {
  const db = readDb();
  const instance = db.runtimeInstances.find((item) => item.name === "instance-03");
  if (instance) {
    instance.status = "Restarting";
    instance.cpu = "18%";
    instance.memory = "48%";
    instance.latency = "92ms";
    instance.uptime = "0m";
    instance.health = "Recovering";
  }
  db.logs.unshift(log("WARN", "Runtime", "instance-03 restarting"));
  addActivity(db, "ops.cloud", "Runtime reiniciado", "instance-03", "Production", "Medium");
  writeDb(db);
  res.json({ db });
});

app.post("/api/runtime/recover", (_req, res) => {
  const db = readDb();
  const instance = db.runtimeInstances.find((item) => item.name === "instance-03");
  if (instance) {
    instance.status = "Healthy";
    instance.cpu = "24%";
    instance.memory = "52%";
    instance.latency = "45ms";
    instance.uptime = "1m";
    instance.health = "Passing";
  }
  db.logs.unshift(log("INFO", "Runtime", "instance-03 recovered and passed health checks"));
  addActivity(db, "runtime.controller", "Runtime recuperado", "instance-03", "Production", "Info");
  writeDb(db);
  res.json({ db });
});

app.post("/api/database/slow-query", (_req, res) => {
  const db = readDb();
  db.logs.unshift(log("WARN", "Database", "Slow query detected: 1840ms on JournalArticle index"));
  addActivity(db, "db.monitor", "Query lenta detectada", "Oracle compatible", "Production", "Medium");
  writeDb(db);
  res.json({ db });
});

app.post("/api/secrets/exposed", (_req, res) => {
  const db = readDb();
  db.logs.unshift(log("ERROR", "Security", "Potential hardcoded credential detected in artifact scan"));
  addActivity(db, "security.bot", "Secreto expuesto simulado", "ORACLE_PASSWORD", "Production", "Critical");
  writeDb(db);
  res.json({ db });
});

app.post("/api/secrets/rotate", (_req, res) => {
  const db = readDb();
  const secretName = _req.body?.name || "SMTP_TOKEN";
  const secret = db.secrets.find((item) => item.name === secretName) || db.secrets[0];
  secret.lastRotation = formatDate();
  secret.status = "Rotated";
  db.logs.unshift(log("INFO", "Security", `${secret.name} rotated successfully`));
  addActivity(db, "ops.cloud", "Secreto rotado", secret.name, "Production", "High");
  writeDb(db);
  res.json({ secret, db });
});

app.post("/api/variables", (req, res) => {
  const db = readDb();
  const variable = normalizeVariable(req.body);
  const existing = db.envVariables.find((item) => item.name === variable.name && item.environment === variable.environment);
  if (existing) Object.assign(existing, variable);
  else db.envVariables.unshift(variable);
  db.logs.unshift(log("INFO", "Configuration", `${variable.name} configured for ${variable.environment}`));
  addActivity(db, "training.user", existing ? "Variable editada" : "Variable anadida", variable.name, variable.environment, "Medium");
  writeDb(db);
  res.status(existing ? 200 : 201).json({ variable, db });
});

app.put("/api/variables/:name", (req, res) => {
  const db = readDb();
  const originalName = req.params.name;
  const index = db.envVariables.findIndex((item) => item.name === originalName);
  if (index === -1) return res.status(404).json({ error: "Variable not found" });
  const variable = normalizeVariable(req.body);
  db.envVariables[index] = variable;
  db.logs.unshift(log("INFO", "Configuration", `${originalName} updated to ${variable.name}`));
  addActivity(db, "training.user", "Variable editada", variable.name, variable.environment, "Medium");
  writeDb(db);
  res.json({ variable, db });
});

app.post("/api/liferay/connect", (req, res) => {
  const db = readDb();
  const connection = {
    id: cryptoId(),
    workspace: req.body.workspace || "portal-enterprise-workspace",
    clientId: req.body.clientId || "dxp-training-client",
    region: req.body.region || "eu-west",
    environment: req.body.environment || "Production",
    status: "Connected",
    connectedAt: formatDate()
  };
  db.liferayConnections.unshift(connection);
  db.logs.unshift(log("INFO", "Integrations", `Liferay workspace ${connection.workspace} connected`));
  addActivity(db, "training.user", "Conexion Liferay creada", connection.workspace, connection.environment, "Info");
  writeDb(db);
  res.status(201).json({ connection, db });
});

app.post("/api/liferay/sync", (_req, res) => {
  const db = readDb();
  const connection = db.liferayConnections[0];
  if (!connection) return res.status(400).json({ error: "No Liferay workspace connected" });
  connection.status = "Connected";
  connection.lastSync = formatDate();
  db.logs.unshift(log("INFO", "Integrations", `Workspace ${connection.workspace} synchronized`));
  addActivity(db, "training.user", "Workspace sincronizado", connection.workspace, connection.environment, "Info");
  writeDb(db);
  res.json({ connection, db });
});

app.post("/api/storage/documents", (req, res) => {
  const db = readDb();
  const document = {
    name: req.body.name || `document-${db.storageDocuments.length + 1}.pdf`,
    size: req.body.size || `${1 + Math.floor(Math.random() * 40)} MB`,
    access: req.body.access || "Private",
    uploadedAt: formatDate()
  };
  db.storageDocuments.unshift(document);
  db.logs.unshift(log("INFO", "Storage", `${document.name} uploaded to object storage`));
  addActivity(db, "training.user", "Documento subido", document.name, "Production", "Info");
  writeDb(db);
  res.status(201).json({ document, db });
});

app.post("/api/integrations/timeout", (_req, res) => {
  const db = readDb();
  const integration = findIntegration(db, "LDAP");
  integration.status = integration.status === "Warning" ? "Error" : "Warning";
  integration.latency = integration.status === "Error" ? "2100ms" : "860ms";
  integration.circuitBreaker = integration.status === "Error" ? "Open" : "Half-open";
  db.logs.unshift(log(integration.status === "Error" ? "ERROR" : "WARN", "Integrations", `${integration.service} timeout detected`));
  addActivity(db, "observability.bot", "Timeout simulado", integration.service, "Production", integration.status === "Error" ? "High" : "Medium");
  writeDb(db);
  res.json({ integration, db });
});

app.post("/api/integrations/down", (_req, res) => {
  const db = readDb();
  const integration = findIntegration(db, "Servicio pagos");
  integration.status = "DOWN";
  integration.latency = "timeout";
  integration.circuitBreaker = "Open";
  db.logs.unshift(log("ERROR", "Integrations", `${integration.service} is down`));
  addActivity(db, "observability.bot", "Servicio caido simulado", integration.service, "Production", "Critical");
  writeDb(db);
  res.json({ integration, db });
});

app.post("/api/reviews", (req, res) => {
  const answers = req.body.answers || {};
  const values = Object.values(answers);
  const points = values.reduce((sum, value) => sum + ({ yes: 3, partial: 2, no: 0, unknown: 1 }[value] || 0), 0);
  const max = values.length * 3 || 1;
  const score = Math.round((points / max) * 100);
  const label = score >= 85 ? "Cloud-ready" : score >= 65 ? "Buen punto de partida cloud" : score >= 40 ? "Requiere adaptacion" : "Riesgo alto";
  const riskCount = values.filter((value) => value === "no" || value === "unknown").length;
  const result = {
    id: cryptoId(),
    group: "Portal Enterprise Migration",
    score,
    label,
    date: new Date().toISOString(),
    risks: riskCount,
    recommendations: buildRecommendations(score)
  };
  const db = readDb();
  db.reviews.unshift({ id: result.id, answers, score, label, date: result.date });
  db.results.unshift(result);
  addActivity(db, "training.user", "Cloud Readiness Review completada", "Portal Enterprise Migration", "Production", score < 65 ? "High" : "Info");
  writeDb(db);
  res.status(201).json({ result, db });
});

function buildRecommendations(score) {
  if (score >= 85) return "Formalizar SLOs, automatizar rollback y mantener revisiones por release.";
  if (score >= 65) return "Mejorar secretos, observabilidad y validaciones antes de produccion.";
  if (score >= 40) return "Separar configuracion, revisar persistencia y endurecer integraciones.";
  return "Priorizar runtime stateless, gestion de secretos, logs centralizados y backups.";
}

function normalizeVariable(input) {
  return {
    name: String(input.name || "NEW_VARIABLE").trim().toUpperCase().replace(/\s+/g, "_"),
    value: String(input.value || ""),
    environment: input.environment || "Production",
    type: input.type || "Runtime",
    updatedAt: formatDate()
  };
}

ensureDb();
app.listen(PORT, () => {
  console.log(`Liferay Cloud training console running on http://localhost:${PORT}`);
});
