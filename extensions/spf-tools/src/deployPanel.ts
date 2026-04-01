import * as vscode from 'vscode';

export class DeployPanel {
	static getHtml(_webview: vscode.Webview): string {
		return /* html */`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: var(--vscode-font-family); font-size: 13px; color: var(--vscode-foreground); background: var(--vscode-sideBar-background); padding: 10px; }
  h3 { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; color: var(--vscode-sideBarSectionHeader-foreground); margin: 12px 0 6px; }
  label { display: block; font-size: 11px; color: var(--vscode-descriptionForeground); margin-bottom: 2px; margin-top: 6px; }
  input, select { width: 100%; padding: 4px 6px; background: var(--vscode-input-background); color: var(--vscode-input-foreground); border: 1px solid var(--vscode-input-border, #555); border-radius: 2px; font-size: 12px; }
  input:focus, select:focus { outline: 1px solid var(--vscode-focusBorder); border-color: var(--vscode-focusBorder); }
  button { width: 100%; margin-top: 10px; padding: 6px; background: var(--vscode-button-background); color: var(--vscode-button-foreground); border: none; border-radius: 2px; cursor: pointer; font-size: 12px; }
  button:hover { background: var(--vscode-button-hoverBackground); }
  button.secondary { background: var(--vscode-button-secondaryBackground, #3a3d41); color: var(--vscode-button-secondaryForeground, #ccc); }
  .status { margin-top: 8px; padding: 6px; border-radius: 2px; font-size: 11px; line-height: 1.4; white-space: pre-wrap; word-break: break-all; }
  .ok  { background: #1a3a1a; color: #6cb; border: 1px solid #2a5a2a; }
  .err { background: #3a1a1a; color: #f88; border: 1px solid #6a2a2a; }
  .row2 { display: grid; grid-template-columns: 1fr 80px; gap: 6px; }
  .tabs { display: flex; gap: 4px; margin-bottom: 10px; }
  .tab { flex: 1; padding: 4px; text-align: center; cursor: pointer; border-radius: 2px; font-size: 11px; background: var(--vscode-button-secondaryBackground, #3a3d41); color: var(--vscode-foreground); border: none; }
  .tab.active { background: var(--vscode-button-background); color: var(--vscode-button-foreground); }
  #fileList { margin-top: 8px; font-size: 11px; max-height: 150px; overflow-y: auto; border: 1px solid var(--vscode-input-border, #555); border-radius: 2px; padding: 4px; }
  .file-entry { padding: 2px 0; display: flex; align-items: center; gap: 4px; }
  .file-entry span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
</head>
<body>
<div class="tabs">
  <button class="tab active" onclick="showTab('ftp')">FTP / SFTP</button>
  <button class="tab" onclick="showTab('api')">API / cPanel</button>
</div>

<div id="tab-ftp">
  <h3>Servidor</h3>
  <div class="row2">
    <div>
      <label>Host</label>
      <input id="ftpHost" type="text" placeholder="ftp.midominio.com">
    </div>
    <div>
      <label>Puerto</label>
      <input id="ftpPort" type="number" value="21">
    </div>
  </div>
  <label>Protocolo</label>
  <select id="ftpProtocol">
    <option value="ftp">FTP</option>
    <option value="ftps">FTPS</option>
    <option value="sftp">SFTP</option>
  </select>
  <label>Usuario</label>
  <input id="ftpUser" type="text" placeholder="usuario">
  <label>Contraseña</label>
  <input id="ftpPass" type="password" placeholder="••••••••">
  <label>Ruta remota</label>
  <input id="ftpRemote" type="text" value="/public_html" placeholder="/public_html">
  <button onclick="connectFtp()">⚡ Conectar</button>
  <button class="secondary" onclick="uploadFiles()" style="margin-top:6px">☁ Subir archivos...</button>
</div>

<div id="tab-api" style="display:none">
  <h3>cPanel / API</h3>
  <label>Host / Dominio</label>
  <input id="apiHost" type="text" placeholder="midominio.com">
  <label>Usuario cPanel</label>
  <input id="apiUser" type="text" placeholder="usuario">
  <label>API Token</label>
  <input id="apiToken" type="password" placeholder="token generado en cPanel">
  <label>Ruta remota</label>
  <input id="apiRemote" type="text" value="/public_html" placeholder="/public_html">
  <button onclick="connectApi()">⚡ Conectar cPanel</button>
  <button class="secondary" onclick="uploadFiles()" style="margin-top:6px">☁ Subir archivos...</button>
</div>

<div id="status"></div>
<div id="fileList" style="display:none"></div>

<script>
  const vscode = acquireVsCodeApi();
  let currentConn = null;

  function showTab(t) {
    document.getElementById('tab-ftp').style.display = t === 'ftp' ? '' : 'none';
    document.getElementById('tab-api').style.display = t === 'api' ? '' : 'none';
    document.querySelectorAll('.tab').forEach((b,i) => b.classList.toggle('active', (t==='ftp'&&i===0)||(t==='api'&&i===1)));
  }

  function connectFtp() {
    const data = {
      protocol: document.getElementById('ftpProtocol').value,
      host: document.getElementById('ftpHost').value.trim(),
      port: parseInt(document.getElementById('ftpPort').value) || 21,
      user: document.getElementById('ftpUser').value.trim(),
      pass: document.getElementById('ftpPass').value,
      remotePath: document.getElementById('ftpRemote').value.trim() || '/public_html'
    };
    if (!data.host || !data.user) { setStatus('Ingresa host y usuario', 'err'); return; }
    setStatus('Conectando...', '');
    currentConn = data;
    vscode.postMessage({ command: 'connect', data });
  }

  function connectApi() {
    const data = {
      protocol: 'cpanel',
      host: document.getElementById('apiHost').value.trim(),
      port: 2083,
      user: document.getElementById('apiUser').value.trim(),
      pass: '',
      token: document.getElementById('apiToken').value.trim(),
      remotePath: document.getElementById('apiRemote').value.trim() || '/public_html'
    };
    if (!data.host || !data.user || !data.token) { setStatus('Ingresa host, usuario y token', 'err'); return; }
    setStatus('Conectando a cPanel...', '');
    currentConn = data;
    vscode.postMessage({ command: 'connect', data });
  }

  function uploadFiles() {
    if (!currentConn) { setStatus('Conéctate primero a un servidor', 'err'); return; }
    vscode.postMessage({ command: 'upload', data: currentConn });
  }

  function setStatus(msg, type) {
    const el = document.getElementById('status');
    el.textContent = msg;
    el.className = 'status ' + type;
    el.style.display = msg ? '' : 'none';
  }

  window.addEventListener('message', e => {
    const msg = e.data;
    if (msg.command === 'connected') {
      setStatus('✓ Conectado', 'ok');
      const fl = document.getElementById('fileList');
      fl.style.display = '';
      try {
        const files = JSON.parse(msg.files);
        fl.innerHTML = Array.isArray(files)
          ? files.map(f => '<div class="file-entry">📄 <span>' + (f.file||f.name||JSON.stringify(f)) + '</span></div>').join('')
          : '<pre>' + msg.files + '</pre>';
      } catch { fl.textContent = msg.files; }
    } else if (msg.command === 'error') {
      setStatus('✗ ' + msg.message, 'err');
    } else if (msg.command === 'uploadStatus') {
      setStatus(msg.message, 'ok');
    }
  });
</script>
</body>
</html>`;
	}
}
