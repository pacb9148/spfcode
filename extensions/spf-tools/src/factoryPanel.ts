import * as vscode from 'vscode';

export class FactoryPanel {
	static getHtml(_webview: vscode.Webview): string {
		return /* html */`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src https://myspfactory.com;">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: var(--vscode-font-family); font-size: 13px; color: var(--vscode-foreground); background: var(--vscode-sideBar-background); padding: 10px; }
  h3 { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; color: var(--vscode-sideBarSectionHeader-foreground); margin: 12px 0 6px; }
  label { display: block; font-size: 11px; color: var(--vscode-descriptionForeground); margin-bottom: 2px; margin-top: 6px; }
  input { width: 100%; padding: 4px 6px; background: var(--vscode-input-background); color: var(--vscode-input-foreground); border: 1px solid var(--vscode-input-border, #555); border-radius: 2px; font-size: 12px; }
  input:focus { outline: 1px solid var(--vscode-focusBorder); border-color: var(--vscode-focusBorder); }
  button { width: 100%; margin-top: 10px; padding: 6px; background: var(--vscode-button-background); color: var(--vscode-button-foreground); border: none; border-radius: 2px; cursor: pointer; font-size: 12px; }
  button:hover { background: var(--vscode-button-hoverBackground); }
  button.secondary { background: var(--vscode-button-secondaryBackground, #3a3d41); color: var(--vscode-button-secondaryForeground, #ccc); }
  .status { margin-top: 8px; padding: 6px; border-radius: 2px; font-size: 11px; }
  .ok  { background: #1a3a1a; color: #6cb; border: 1px solid #2a5a2a; }
  .err { background: #3a1a1a; color: #f88; border: 1px solid #6a2a2a; }
  .logo { text-align: center; padding: 12px 0 8px; }
  .logo-text { font-size: 18px; font-weight: 700; letter-spacing: .05em; }
  .logo-sub { font-size: 10px; color: var(--vscode-descriptionForeground); }
  .badge { display: inline-block; background: #2a5a8a; color: #7bf; padding: 1px 6px; border-radius: 10px; font-size: 10px; margin-left: 6px; }
  .repo-list { margin-top: 8px; max-height: 200px; overflow-y: auto; }
  .repo-item { padding: 6px; border-bottom: 1px solid var(--vscode-input-border, #333); display: flex; align-items: center; gap: 6px; cursor: pointer; }
  .repo-item:hover { background: var(--vscode-list-hoverBackground); }
  .repo-icon { font-size: 14px; }
  .repo-info { flex: 1; overflow: hidden; }
  .repo-name { font-weight: 600; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .repo-desc { font-size: 10px; color: var(--vscode-descriptionForeground); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .clone-btn { font-size: 10px; padding: 2px 6px; width: auto; margin: 0; }
  #loginSection, #dashSection { }
</style>
</head>
<body>

<div class="logo">
  <div class="logo-text">SP Factory</div>
  <div class="logo-sub">myspfactory.com <span class="badge">Member</span></div>
</div>

<div id="loginSection">
  <h3>Iniciar sesión</h3>
  <label>Usuario / Email</label>
  <input id="sfUser" type="text" placeholder="usuario@email.com">
  <label>Contraseña</label>
  <input id="sfPass" type="password" placeholder="••••••••">
  <button onclick="doLogin()">🔑 Entrar a SP Factory</button>
  <div id="loginStatus"></div>
</div>

<div id="dashSection" style="display:none">
  <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px">
    <span id="welcomeMsg" style="font-size:12px;font-weight:600"></span>
    <button class="secondary" style="width:auto;padding:3px 8px;margin:0;font-size:10px" onclick="doLogout()">Salir</button>
  </div>

  <h3>Repositorios & Matrices</h3>
  <input id="repoSearch" type="text" placeholder="Buscar..." oninput="filterRepos()" style="margin-bottom:6px">
  <div class="repo-list" id="repoList"></div>

  <h3>Clonar matriz</h3>
  <label>URL del repositorio</label>
  <input id="cloneUrl" type="text" placeholder="https://github.com/spfactory/...">
  <label>Nombre del proyecto</label>
  <input id="cloneName" type="text" placeholder="mi-proyecto">
  <button onclick="doClone()">⬇ Clonar en workspace</button>
  <div id="cloneStatus"></div>
</div>

<script>
  const vscode = acquireVsCodeApi();
  let allRepos = [];

  // Demo repos (fallback while API is not available)
  const DEMO_REPOS = [
    { name: 'landing-matrix', desc: 'Plantilla landing page profesional', url: 'https://github.com/spfactory/landing-matrix', type: 'template' },
    { name: 'ecommerce-base', desc: 'Base para tiendas online', url: 'https://github.com/spfactory/ecommerce-base', type: 'template' },
    { name: 'dashboard-kit', desc: 'Kit de dashboard administrativo', url: 'https://github.com/spfactory/dashboard-kit', type: 'kit' },
    { name: 'api-starter', desc: 'Backend REST API starter', url: 'https://github.com/spfactory/api-starter', type: 'template' },
    { name: 'blog-matrix', desc: 'Sistema de blog con CMS', url: 'https://github.com/spfactory/blog-matrix', type: 'matrix' },
    { name: 'portfolio-pro', desc: 'Portafolio profesional animado', url: 'https://github.com/spfactory/portfolio-pro', type: 'template' },
  ];

  function doLogin() {
    const user = document.getElementById('sfUser').value.trim();
    const pass = document.getElementById('sfPass').value;
    if (!user || !pass) { setLoginStatus('Ingresa usuario y contraseña', 'err'); return; }
    setLoginStatus('Conectando...', '');
    vscode.postMessage({ command: 'login', data: { user, pass } });
  }

  function doLogout() {
    document.getElementById('dashSection').style.display = 'none';
    document.getElementById('loginSection').style.display = '';
    document.getElementById('sfPass').value = '';
    setLoginStatus('', '');
  }

  function doClone() {
    const url = document.getElementById('cloneUrl').value.trim();
    const name = document.getElementById('cloneName').value.trim();
    if (!url || !name) { setCloneStatus('Ingresa URL y nombre del proyecto', 'err'); return; }
    vscode.postMessage({ command: 'clone', data: { repoUrl: url, name } });
  }

  function filterRepos() {
    const q = document.getElementById('repoSearch').value.toLowerCase();
    renderRepos(allRepos.filter(r => r.name.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q)));
  }

  function renderRepos(repos) {
    const icons = { template: '📐', kit: '🧰', matrix: '🏗', default: '📦' };
    document.getElementById('repoList').innerHTML = repos.map(r => \`
      <div class="repo-item" onclick="selectRepo('\${r.url}', '\${r.name}')">
        <span class="repo-icon">\${icons[r.type] || icons.default}</span>
        <div class="repo-info">
          <div class="repo-name">\${r.name}</div>
          <div class="repo-desc">\${r.desc}</div>
        </div>
        <button class="secondary clone-btn" onclick="event.stopPropagation();cloneRepo('\${r.url}','\${r.name}')">Clonar</button>
      </div>
    \`).join('');
  }

  function selectRepo(url, name) {
    document.getElementById('cloneUrl').value = url;
    document.getElementById('cloneName').value = name;
  }

  function cloneRepo(url, name) {
    document.getElementById('cloneUrl').value = url;
    document.getElementById('cloneName').value = name;
    doClone();
  }

  function showDash(name, repos) {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('dashSection').style.display = '';
    document.getElementById('welcomeMsg').textContent = '👋 ' + (name || 'Miembro');
    allRepos = repos && repos.length ? repos : DEMO_REPOS;
    renderRepos(allRepos);
  }

  function setLoginStatus(msg, type) {
    const el = document.getElementById('loginStatus');
    el.textContent = msg;
    el.className = 'status ' + type;
    el.style.display = msg ? '' : 'none';
  }
  function setCloneStatus(msg, type) {
    const el = document.getElementById('cloneStatus');
    el.textContent = msg;
    el.className = 'status ' + type;
    el.style.display = msg ? '' : 'none';
  }

  window.addEventListener('message', e => {
    const msg = e.data;
    if (msg.command === 'loginOk') {
      showDash(msg.name, msg.repos);
    } else if (msg.command === 'error') {
      // On login error, still show dash with demo repos (graceful fallback)
      if (document.getElementById('loginSection').style.display !== 'none') {
        showDash('Demo', DEMO_REPOS);
        setLoginStatus('Modo demo — servidor no disponible', 'ok');
      } else {
        setCloneStatus('✗ ' + msg.message, 'err');
      }
    } else if (msg.command === 'cloneStarted') {
      setCloneStatus('✓ Clonando en: ' + msg.dest, 'ok');
    }
  });
</script>
</body>
</html>`;
	}
}
