const sections = [
  "Dashboard", "Projects", "Environments", "Runtime", "Deployments", "Logs",
  "Environment Variables", "Secrets", "Database", "Storage", "Integrations",
  "Activity / Audit", "Cloud Readiness Review", "Results"
];

const app = document.querySelector("#app");
const nav = document.querySelector("#nav");
const title = document.querySelector("#pageTitle");
const trainingMode = document.querySelector("#trainingMode");
const toasts = document.querySelector("#toasts");
const modalRoot = document.querySelector("#modalRoot");
let state = {};
let current = "Dashboard";
let recoveryTimer = null;

const staticData = {
  environments: [
    ["Development", "Healthy", "v1.4.3-dev", "Low", "99.1%", 1, "Passing"],
    ["Staging", "Healthy", "v1.4.2-rc", "Medium", "99.5%", 2, "Passing"],
    ["Production", "Healthy", "v1.4.1", "Low", "99.98%", 3, "Passing"]
  ],
  review: ["Runtime", "Configuracion", "Secretos", "Persistencia", "Observabilidad", "Delivery", "Integraciones", "Seguridad"]
};

function badge(value) {
  const text = String(value);
  const cls = /healthy|connected|available|active|succeeded|passing|running|low|cloud-ready/i.test(text)
    ? "green" : /warn|medium|partial|rollback|degraded|restarting/i.test(text)
      ? "amber" : /error|critical|high|open|failed|no|down/i.test(text) ? "red" : "blue";
  return `<span class="badge ${cls}">${text}</span>`;
}

function toast(message, type = "info") {
  const item = document.createElement("div");
  item.className = `toast ${type}`;
  item.innerHTML = `<strong>${type === "error" ? "Accion critica" : "Accion completada"}</strong><span>${message}</span>`;
  toasts.appendChild(item);
  setTimeout(() => item.classList.add("visible"), 10);
  setTimeout(() => {
    item.classList.remove("visible");
    setTimeout(() => item.remove(), 220);
  }, 4200);
}

function openModal(title, body) {
  modalRoot.innerHTML = `
    <div class="modal-backdrop" data-modal-close="true">
      <section class="modal" role="dialog" aria-modal="true" aria-label="${title}">
        <header class="modal-header">
          <h2>${title}</h2>
          <button class="icon-btn" data-modal-close="true" aria-label="Cerrar">x</button>
        </header>
        ${body}
      </section>
    </div>`;
}

function closeModal() {
  modalRoot.innerHTML = "";
}

function input(name, label, value = "", type = "text") {
  return `<label class="form-field"><span>${label}</span><input name="${name}" type="${type}" value="${value}" required></label>`;
}

function select(name, label, value, options) {
  return `<label class="form-field"><span>${label}</span><select name="${name}">${options.map((option) => `<option value="${option}" ${option === value ? "selected" : ""}>${option}</option>`).join("")}</select></label>`;
}

function formToObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function explain(title, text) {
  if (!trainingMode.checked) return "";
  return `<div class="explain"><strong>${title}</strong><p>${text}</p></div>`;
}

function card(label, value) {
  return `<article class="card metric"><span>${label}</span><strong>${value}</strong></article>`;
}

function table(headers, rows) {
  return `<table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

function chart(name, values) {
  return `<article class="card"><h3>${name}</h3><div class="chart">${values.map((value) => `<div class="bar" style="height:${value}%"></div>`).join("")}</div></article>`;
}

function renderNav() {
  nav.innerHTML = sections.map((section) => `<button class="nav-btn ${section === current ? "active" : ""}" data-section="${section}">${section}</button>`).join("");
}

async function api(path, options = {}) {
  const response = await fetch(path, { headers: { "Content-Type": "application/json" }, ...options });
  if (!response.ok) throw new Error(`API error ${response.status}`);
  return response.json();
}

async function load() {
  state = await api("/api/state");
  render();
}

function render() {
  renderNav();
  title.textContent = current;
  const routes = {
    Dashboard: dashboard,
    Projects: projects,
    Environments: environments,
    Runtime: runtime,
    Deployments: deployments,
    Logs: logs,
    "Environment Variables": variables,
    Secrets: secrets,
    Database: database,
    Storage: storage,
    Integrations: integrations,
    "Activity / Audit": activity,
    "Cloud Readiness Review": review,
    Results: results
  };
  app.innerHTML = routes[current]();
}

function dashboard() {
  const latestDeployment = state.deployments[0] || { version: "Sin deployments" };
  const connection = state.liferayConnections[0];
  const connected = Boolean(connection);
  const unhealthyServices = state.services.filter((service) => !/healthy/i.test(service.status)).length;
  const serviceRows = state.services.map((service) => [
    `<strong class="service-name">${service.name}</strong><span class="muted">${service.type}</span>`,
    service.environment,
    badge(service.status),
    service.version,
    service.build,
    service.replicas,
    service.cpu,
    service.memory,
    service.lastDeploy,
    `<div class="row-actions">
      <button class="secondary compact" data-action="serviceLogs" data-service="${service.id}">Logs</button>
      <button class="secondary compact" data-action="serviceRestart" data-service="${service.id}">Restart</button>
      <button class="secondary compact" data-action="serviceScale" data-service="${service.id}">Scale</button>
      <button class="primary compact" data-action="serviceDeploy" data-service="${service.id}">Deploy</button>
    </div>`
  ]);
  const recentActivity = state.activity.slice(0, 6).map((item) => [
    item.action,
    item.resource,
    badge(item.severity),
    new Date(item.date).toLocaleTimeString()
  ]);
  return `
    ${explain("Que representa", "Vista ejecutiva del estado cloud: runtime, delivery, observabilidad, persistencia y capacidad actual. Para equipos Java enterprise ayuda a conectar operacion con cambios de codigo y configuracion.")}
    <section class="product-header">
      <div>
        <p class="eyebrow">Project Environment</p>
        <h2>${connected ? connection.workspace : "portal-enterprise-workspace"}</h2>
        <div class="env-tabs">
          <button>dev</button>
          <button>uat</button>
          <button class="active">prd</button>
        </div>
      </div>
      <dl class="summary-strip">
        <div><dt>Health</dt><dd>${badge(unhealthyServices ? "Warning" : "Healthy")}</dd></div>
        <div><dt>Services</dt><dd>${state.services.length}</dd></div>
        <div><dt>Release</dt><dd>${latestDeployment.version}</dd></div>
        <div><dt>Region</dt><dd>${connected ? connection.region : "eu-west"}</dd></div>
      </dl>
      <div class="toolbar">
        <button class="primary" data-action="openConnect">${connected ? "Connection" : "Connect"}</button>
        <button class="secondary" data-action="syncLiferay" ${connected ? "" : "disabled"}>Sync</button>
        <button class="secondary" data-action="addVariable">New env var</button>
      </div>
    </section>

    <section class="ops-layout">
      <div>
        <div class="section-title">
          <h2>Services</h2>
          <div class="toolbar tight">
            <button class="secondary" data-jump="Deployments">Deployments</button>
            <button class="secondary" data-jump="Logs">Logs</button>
            <button class="secondary" data-jump="Environment Variables">Environment variables</button>
          </div>
        </div>
        ${table(["Service", "Env", "Status", "Version", "Build", "Replicas", "CPU", "Memory", "Last deploy", "Actions"], serviceRows)}
      </div>
      <aside class="side-panel">
        <h2>Release pipeline</h2>
        <div class="mini-pipeline">
          ${["Source", "Build", "Scan", "Deploy", "Health"].map((step) => `<span>${step}</span>`).join("")}
        </div>
        <button class="primary full" data-action="deploy">Run deployment</button>
        <button class="secondary full" data-action="rollback">Rollback release</button>
        <button class="danger full" data-action="incident">Open incident</button>

        <h2>Recent activity</h2>
        ${recentActivity.length ? table(["Action", "Resource", "Severity", "Time"], recentActivity) : "<div class='card'>Sin actividad todavia.</div>"}
      </aside>
    </section>`;
}

function projects() {
  const connectionRows = state.liferayConnections.length
    ? state.liferayConnections.map((item) => [item.workspace, item.clientId, item.region, item.environment, badge(item.status), item.connectedAt])
    : [["Sin conexion", "-", "-", "-", badge("Pending"), "-"]];
  return `
    ${explain("Proyecto cloud", "Un proyecto cloud agrupa recursos, despliegues, configuracion, logs y entornos. Centralizarlo facilita trazabilidad, permisos y operacion.")}
    <div class="grid two">
      <div class="card"><h2>Portal Enterprise Cloud Migration</h2>${table(["Campo", "Valor"], [
        ["Region", "eu-west enterprise zone"],
        ["Equipo", "DXP Migration Squad"],
        ["Runtime", "Node/Java compatible PaaS"],
        ["Estado migracion", badge("Requiere adaptacion")],
        ["Tipo aplicacion", "Portal enterprise"],
        ["Stack tecnologico", "Java, Node.js, Oracle, LDAP, Object Storage"]
      ])}</div>
      <div class="card"><h2>Conectar Liferay</h2><p>Simula la vinculacion de un workspace, cliente OAuth y entorno para operar despliegues y observabilidad desde la consola.</p><div class="toolbar"><button class="primary" data-action="openConnect">Conectar workspace</button><button class="secondary" data-action="testConnection">Probar conexion</button></div></div>
    </div>
    <section class="section">${table(["Workspace", "Client ID", "Region", "Entorno", "Estado", "Conectado"], connectionRows)}</section>`;
}

function environments() {
  const rows = staticData.environments.map((row) => [...row.slice(0, 1), badge(row[1]), ...row.slice(2, 4), row[4], row[5], badge(row[6]), `<div class="toolbar"><button class="secondary" data-jump="Runtime">Ver runtime</button><button class="secondary" data-jump="Environment Variables">Ver variables</button><button class="secondary" data-jump="Logs">Ver logs</button><button class="secondary" data-action="deploy">Ejecutar deploy</button><button class="secondary" data-action="rollback">Ejecutar rollback</button></div>`]);
  return `${explain("Entornos", "Development, Staging y Production deben comportarse de forma consistente, separando riesgo y configuracion por etapa.")}${table(["Entorno", "Estado", "Version", "Riesgo", "Uptime", "Instancias", "Health check", "Acciones"], rows)}`;
}

function runtime() {
  const rows = state.runtimeInstances.map((instance) => [
    instance.name,
    badge(instance.status),
    instance.cpu,
    instance.memory,
    instance.latency,
    instance.uptime,
    instance.requests,
    badge(instance.health)
  ]);
  return `
    ${explain("Runtime efimero", "En cloud, las instancias son efimeras y pueden recrearse automaticamente. Por eso el estado debe vivir fuera del filesystem local.")}
    ${table(["Instancia", "Estado", "CPU", "Memoria", "Latencia", "Uptime", "Requests", "Health"], rows)}
    <div class="toolbar"><button class="primary" data-action="restart">Reiniciar instance-03</button></div>`;
}

function deployments() {
  return `
    ${explain("Delivery cloud", "El pipeline empaqueta, valida y promueve cambios. Guardar historico permite auditar releases y ejecutar rollback con criterio.")}
    <div class="toolbar"><button class="primary" data-action="deploy">Nuevo deployment</button><button class="secondary" data-jump="Logs">Ver logs deployment</button><button class="secondary" data-action="rollback">Ejecutar rollback</button></div>
    <div id="pipeline" class="pipeline">${["Build started", "Running tests", "Packaging artifact", "Deploying runtime", "Running health checks", "Deployment completed"].map((s) => `<div class="step">${s}</div>`).join("")}</div>
    ${table(["Version", "Entorno", "Autor", "Fecha", "Estado", "Duracion", "Commit"], state.deployments.map((d) => [d.version, d.environment, d.author, d.date, badge(d.status), d.duration, d.commit]))}`;
}

function logs() {
  return `
    ${explain("Observabilidad", "Los logs permiten diagnosticar fallos de runtime, integraciones y seguridad sin entrar en una maquina concreta.")}
    <div class="toolbar">${["INFO", "WARN", "ERROR", "Runtime", "Security", "Deployments"].map((f) => `<button class="secondary" data-filter="${f}">${f}</button>`).join("")}<button class="danger" data-action="incident">Abrir incidencia</button></div>
    <div class="console">${state.logs.map((l) => `<div class="log-line" data-line="${l.level} ${l.source}"><span>${new Date(l.date).toLocaleTimeString()}</span><strong class="${l.level}">${l.level}</strong><span>${l.source}</span><span>${l.message}</span></div>`).join("")}</div>`;
}

function variables() {
  const rows = state.envVariables.map((item) => [
    item.name,
    item.value,
    item.environment,
    item.type,
    item.updatedAt,
    `<button class="secondary" data-action="editVariable" data-name="${item.name}">Editar</button>`
  ]);
  return `${explain("Configuracion externa", "Las variables de entorno permiten cambiar configuracion sin modificar codigo, algo clave para promover el mismo artefacto entre entornos.")}<div class="toolbar"><button class="primary" data-action="addVariable">Anadir variable</button><button class="secondary" data-action="showConfigHelp">Ver explicacion</button></div><div id="inlinePanel"></div>${table(["Nombre", "Valor", "Entorno", "Tipo", "Ultima modificacion", "Accion"], rows)}`;
}

function secrets() {
  return `
    ${explain("Secretos", "Las credenciales no deben hardcodearse. Deben rotarse, auditarse y exponerse al runtime de forma controlada.")}
    <div class="toolbar"><button class="primary" data-action="rotateSecret">Rotar secreto</button><button class="danger" data-action="secret">Simular secreto expuesto</button><button class="secondary" data-jump="Activity / Audit">Ver auditoria</button></div>
    <div id="secretAlert"></div>
    ${table(["Secreto", "Valor", "Estado", "Ultima rotacion", "Accion"], state.secrets.map((s) => [s.name, s.value, badge(s.status), s.lastRotation, `<button class="secondary" data-action="rotateSecret" data-name="${s.name}">Rotar</button>`]))}`;
}

function database() {
  return `
    ${explain("Persistencia", "La base de datos es un servicio externo al runtime. Una query lenta puede degradar latencia y consumo de conexiones.")}
    <div class="grid three">
      ${card("Motor", "Oracle compatible")}
      ${card("Estado conexion", badge("Connected"))}
      ${card("Pool conexiones", "42 / 80")}
      ${card("Queries lentas", "3")}
      ${card("Ultimo backup", "2026-06-04 02:00")}
      ${card("Disponibilidad", "99.95%")}
    </div>
    <div class="toolbar"><button class="secondary" data-action="showDbMetrics">Ver metricas</button><button class="danger" data-action="slowQuery">Registrar query lenta</button><button class="secondary" data-action="showBackups">Ver backups</button></div><div id="inlinePanel"></div>`;
}

function storage() {
  return `${explain("Object storage", "En cloud, los documentos no deben depender del filesystem local. Object storage mantiene persistencia aunque el runtime se recree.")}<div class="grid two"><div class="card"><h2>portal-documents-storage</h2>${table(["Campo", "Valor"], [["Documentos", state.storageDocuments.length], ["Tamano", "842 GB demo"], ["Durabilidad", "99.999999999%"], ["Acceso", "Private signed URLs"], ["Estado", badge("Available")]])}</div><div class="card"><h2>Acciones</h2><div class="toolbar"><button class="primary" data-action="uploadDocument">Subir documento</button><button class="secondary" data-action="showStoragePermissions">Ver permisos</button><button class="secondary" data-action="showStorageHelp">Explicar object storage</button></div><div id="inlinePanel"></div></div></div><section class="section">${table(["Documento", "Tamano", "Acceso", "Subido"], state.storageDocuments.map((doc) => [doc.name, doc.size, doc.access, doc.uploadedAt]))}</section>`;
}

function integrations() {
  const rows = state.integrations.map((item) => [item.service, item.latency, item.timeout, item.retries, item.circuitBreaker, badge(item.status)]);
  return `${explain("Integraciones", "Las plataformas enterprise dependen de LDAP, APIs, bus y buscadores. Timeouts, retries y circuit breakers evitan cascadas de fallos.")}<div class="toolbar"><button class="primary" data-action="openConnect">Conectar Liferay</button><button class="danger" data-action="timeout">Forzar timeout</button><button class="danger" data-action="serviceDown">Marcar servicio caido</button><button class="secondary" data-action="showRecommendation">Ver recomendacion</button></div><div id="inlinePanel"></div>${table(["Servicio", "Latencia", "Timeout", "Retries", "Circuit breaker", "Estado"], rows)}`;
}

function activity() {
  return `${explain("Auditoria", "Cloud requiere trazabilidad y auditoria: quien cambio que, donde, cuando y con que severidad.")}${table(["Usuario", "Accion", "Recurso", "Entorno", "Fecha", "Severidad"], state.activity.map((a) => [a.user, a.action, a.resource, a.environment, new Date(a.date).toLocaleString(), badge(a.severity)]))}`;
}

function review() {
  const rows = staticData.review.map((category) => `<div class="question"><strong>${category}</strong>${["yes:Si", "partial:Parcial", "no:No", "unknown:No lo sabemos"].map((item) => {
    const [value, label] = item.split(":");
    return `<label><input type="radio" name="${category}" value="${value}" ${value === "partial" ? "checked" : ""}>${label}</label>`;
  }).join("")}</div>`).join("");
  return `${explain("Cloud Readiness Review", "El checklist convierte riesgos tecnicos en una puntuacion accionable para priorizar adaptaciones antes del despliegue.")}<div class="card review-grid">${rows}</div><div class="toolbar"><button class="primary" data-action="review">Calcular score y guardar</button></div><div id="reviewResult"></div>`;
}

function results() {
  const rows = state.results.map((r) => [r.group, `${r.score}% ${badge(r.label)}`, new Date(r.date).toLocaleString(), r.risks, r.recommendations]);
  return `${explain("Resultados", "El historico muestra evolucion de madurez cloud por grupo y ayuda a preparar sesiones de mejora.")}${rows.length ? table(["Grupo", "Puntuacion", "Fecha", "Riesgos detectados", "Recomendaciones"], rows) : "<div class='card'>Todavia no hay reviews guardadas.</div>"}`;
}

async function runAction(action, sourceEvent) {
  try {
    if (action === "deploy") {
      animatePipeline();
      const data = await api("/api/deployments", { method: "POST" });
      state = data.db;
      render();
      toast(`Deployment ${data.deployment.version} creado. Revisa Deployments, Logs y Activity.`);
    }
    if (action === "rollback") {
      const data = await api("/api/deployments/rollback", { method: "POST" });
      state = data.db;
      render();
      toast(`Rollback ${data.deployment.version} guardado visualmente.`, "error");
    }
    if (action === "incident") {
      const data = await api("/api/logs/incident", { method: "POST" });
      state = data.db;
      render();
      toast("Incidencia generada con logs y auditoria visibles.", "error");
    }
    if (action === "restart") {
      const data = await api("/api/runtime/restart", { method: "POST" });
      state = data.db;
      render();
      toast("instance-03 esta reiniciando. Volvera a Healthy en 5 segundos.");
      scheduleRuntimeRecovery();
    }
    if (action === "slowQuery") {
      const data = await api("/api/database/slow-query", { method: "POST" });
      state = data.db;
      render();
      toast("Query lenta registrada en Logs y Activity.", "error");
    }
    if (action === "secret") {
      const data = await api("/api/secrets/exposed", { method: "POST" });
      state = data.db;
      render();
      toast("Secreto expuesto simulado. Revisa Logs y Activity.", "error");
    }
    if (action === "rotateSecret") {
      const secretName = sourceEvent?.target?.dataset?.name || "SMTP_TOKEN";
      const data = await api("/api/secrets/rotate", { method: "POST", body: JSON.stringify({ name: secretName }) });
      state = data.db;
      render();
      toast(`${data.secret.name} rotado. La fecha se actualizo en la tabla.`);
    }
    if (action === "timeout") {
      const data = await api("/api/integrations/timeout", { method: "POST" });
      state = data.db;
      render();
      toast(`${data.integration.service} cambio a ${data.integration.status}. Log y auditoria creados.`, "error");
    }
    if (action === "serviceDown") {
      const data = await api("/api/integrations/down", { method: "POST" });
      state = data.db;
      render();
      toast(`${data.integration.service} cambio a DOWN. Log y auditoria creados.`, "error");
    }
    if (action === "review") await submitReview();
    if (action === "serviceLogs") await runServiceAction(sourceEvent.target.dataset.service, "logs");
    if (action === "serviceRestart") await runServiceAction(sourceEvent.target.dataset.service, "restart");
    if (action === "serviceScale") await runServiceAction(sourceEvent.target.dataset.service, "scale");
    if (action === "serviceDeploy") await runServiceAction(sourceEvent.target.dataset.service, "deploy");
    if (action === "addVariable") openVariableModal();
    if (action === "editVariable") openVariableModal(sourceEvent.target.dataset.name);
    if (action === "showConfigHelp") showPanel("Las variables se guardan en JSON y se pueden editar sin tocar codigo. Cambia entorno, tipo o valor y la tabla se actualiza.");
    if (action === "openConnect") openConnectModal();
    if (action === "syncLiferay") {
      const data = await api("/api/liferay/sync", { method: "POST" });
      state = data.db;
      render();
      toast(`Workspace ${data.connection.workspace} sincronizado.`);
    }
    if (action === "testConnection") {
      toast(state.liferayConnections.length ? "Conexion simulada correcta con el workspace." : "Primero conecta un workspace Liferay.", state.liferayConnections.length ? "info" : "error");
    }
    if (action === "uploadDocument") openDocumentModal();
    if (action === "showStoragePermissions") showPanel("Permisos actuales: bucket privado, URLs firmadas, escritura solo desde runtime y lectura auditada.");
    if (action === "showStorageHelp") showPanel("Object storage evita depender del disco local. Si una instancia se reinicia, los documentos siguen disponibles.");
    if (action === "showDbMetrics") showPanel("Metricas: p95 query 184ms, pool 42/80, errores 0.2%, replica disponible.");
    if (action === "showBackups") showPanel("Backups: ultimo 2026-06-04 02:00, retencion 30 dias, restauracion estimada 12 minutos.");
    if (action === "showRecommendation") showPanel("Recomendacion: configura timeouts cortos, retries con backoff, circuit breaker y logs correlados por request id.");
  } catch (error) {
    toast("No se pudo completar la accion. Revisa el servidor local.", "error");
    console.error(error);
  }
}

async function runServiceAction(serviceId, action) {
  const data = await api(`/api/services/${serviceId}/action`, { method: "POST", body: JSON.stringify({ action }) });
  state = data.db;
  render();
  toast(`${data.service.name}: ${action} ejecutado.`);
}

function showPanel(text) {
  const panel = document.querySelector("#inlinePanel");
  if (panel) panel.innerHTML = `<div class="alert">${text}</div>`;
}

function openVariableModal(name) {
  const variable = state.envVariables.find((item) => item.name === name) || {
    name: "",
    value: "",
    environment: "Production",
    type: "Runtime"
  };
  openModal(name ? "Editar variable" : "Anadir variable", `
    <form class="form-grid" data-form="${name ? "editVariable" : "addVariable"}" data-name="${name || ""}">
      ${input("name", "Nombre", variable.name)}
      ${input("value", "Valor", variable.value)}
      ${select("environment", "Entorno", variable.environment, ["Development", "Staging", "Production"])}
      ${select("type", "Tipo", variable.type, ["Runtime", "Secret ref", "Storage", "Integration"])}
      <div class="modal-actions"><button class="secondary" type="button" data-modal-close="true">Cancelar</button><button class="primary" type="submit">Guardar</button></div>
    </form>`);
}

function openConnectModal() {
  openModal("Conectar workspace Liferay", `
    <form class="form-grid" data-form="connectLiferay">
      ${input("workspace", "Workspace", "portal-enterprise-workspace")}
      ${input("clientId", "Client ID", "dxp-training-client")}
      ${select("region", "Region", "eu-west", ["eu-west", "us-east", "sa-east"])}
      ${select("environment", "Entorno", "Production", ["Development", "Staging", "Production"])}
      <div class="modal-actions"><button class="secondary" type="button" data-modal-close="true">Cancelar</button><button class="primary" type="submit">Conectar</button></div>
    </form>`);
}

function openDocumentModal() {
  openModal("Subir documento simulado", `
    <form class="form-grid" data-form="uploadDocument">
      ${input("name", "Nombre del documento", `document-${state.storageDocuments.length + 1}.pdf`)}
      ${input("size", "Tamano", "12 MB")}
      ${select("access", "Acceso", "Private", ["Private", "Internal", "Signed URL"])}
      <div class="modal-actions"><button class="secondary" type="button" data-modal-close="true">Cancelar</button><button class="primary" type="submit">Subir</button></div>
    </form>`);
}

function scheduleRuntimeRecovery() {
  if (recoveryTimer) clearTimeout(recoveryTimer);
  recoveryTimer = setTimeout(async () => {
    const data = await api("/api/runtime/recover", { method: "POST" });
    state = data.db;
    render();
    toast("instance-03 vuelve a Healthy tras pasar health checks.");
  }, 5000);
}

function animatePipeline() {
  document.querySelectorAll(".step").forEach((step, index) => {
    setTimeout(() => step.classList.add("done"), index * 280);
  });
}

async function submitReview() {
  const answers = {};
  staticData.review.forEach((category) => {
    answers[category] = document.querySelector(`input[name="${category}"]:checked`).value;
  });
  const data = await api("/api/reviews", { method: "POST", body: JSON.stringify({ answers }) });
  state = data.db;
  document.querySelector("#reviewResult").innerHTML = `<div class="alert">${data.result.label}: ${data.result.score}%. ${data.result.recommendations}</div>`;
  toast("Review guardada. El resultado ya aparece en Results.");
}

nav.addEventListener("click", (event) => {
  const button = event.target.closest("[data-section]");
  if (!button) return;
  current = button.dataset.section;
  render();
});

app.addEventListener("click", (event) => {
  const jump = event.target.closest("[data-jump]");
  const action = event.target.closest("[data-action]");
  const filter = event.target.closest("[data-filter]");
  if (jump) {
    current = jump.dataset.jump;
    render();
  }
  if (action) runAction(action.dataset.action, event);
  if (filter) {
    document.querySelectorAll(".log-line").forEach((line) => {
      line.style.display = line.dataset.line.includes(filter.dataset.filter) ? "grid" : "none";
    });
  }
});

document.addEventListener("click", (event) => {
  if (event.target.dataset.modalClose === "true") closeModal();
});

document.addEventListener("submit", async (event) => {
  const form = event.target.closest("[data-form]");
  if (!form) return;
  event.preventDefault();
  const payload = formToObject(form);
  const mode = form.dataset.form;
  try {
    if (mode === "addVariable") {
      const data = await api("/api/variables", { method: "POST", body: JSON.stringify(payload) });
      state = data.db;
      closeModal();
      render();
      toast(`Variable ${data.variable.name} anadida.`);
    }
    if (mode === "editVariable") {
      const originalName = encodeURIComponent(form.dataset.name);
      const data = await api(`/api/variables/${originalName}`, { method: "PUT", body: JSON.stringify(payload) });
      state = data.db;
      closeModal();
      render();
      toast(`Variable ${data.variable.name} actualizada.`);
    }
    if (mode === "connectLiferay") {
      const data = await api("/api/liferay/connect", { method: "POST", body: JSON.stringify(payload) });
      state = data.db;
      closeModal();
      render();
      toast(`Workspace ${data.connection.workspace} conectado.`);
    }
    if (mode === "uploadDocument") {
      const data = await api("/api/storage/documents", { method: "POST", body: JSON.stringify(payload) });
      state = data.db;
      closeModal();
      render();
      toast(`Documento ${data.document.name} subido.`);
    }
  } catch (error) {
    toast("No se pudo guardar el formulario.", "error");
    console.error(error);
  }
});

trainingMode.addEventListener("change", render);
load();
