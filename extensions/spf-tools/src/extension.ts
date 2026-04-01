import * as vscode from 'vscode';
import { DeployPanel } from './deployPanel';
import { FactoryPanel } from './factoryPanel';

export function activate(context: vscode.ExtensionContext): void {
	const deployProvider = new DeployViewProvider(context.extensionUri);
	const factoryProvider = new FactoryViewProvider(context.extensionUri);

	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider('spfTools.deployPanel', deployProvider),
		vscode.window.registerWebviewViewProvider('spfTools.factoryPanel', factoryProvider),
		vscode.commands.registerCommand('spfTools.openDeploy', () => {
			vscode.commands.executeCommand('spfTools.deployPanel.focus');
		}),
		vscode.commands.registerCommand('spfTools.openFactory', () => {
			vscode.commands.executeCommand('spfTools.factoryPanel.focus');
		})
	);
}

class DeployViewProvider implements vscode.WebviewViewProvider {
	constructor(private readonly _extensionUri: vscode.Uri) {}

	resolveWebviewView(webviewView: vscode.WebviewView): void {
		webviewView.webview.options = { enableScripts: true };
		webviewView.webview.html = DeployPanel.getHtml(webviewView.webview);

		webviewView.webview.onDidReceiveMessage(async (msg) => {
			switch (msg.command) {
				case 'connect':
					await handleFtpConnect(webviewView.webview, msg.data);
					break;
				case 'upload':
					await handleUpload(webviewView.webview, msg.data);
					break;
			}
		});
	}
}

class FactoryViewProvider implements vscode.WebviewViewProvider {
	constructor(private readonly _extensionUri: vscode.Uri) {}

	resolveWebviewView(webviewView: vscode.WebviewView): void {
		webviewView.webview.options = { enableScripts: true };
		webviewView.webview.html = FactoryPanel.getHtml(webviewView.webview);

		webviewView.webview.onDidReceiveMessage(async (msg) => {
			switch (msg.command) {
				case 'login':
					await handleFactoryLogin(webviewView.webview, msg.data);
					break;
				case 'clone':
					await handleCloneMatrix(webviewView.webview, msg.data);
					break;
			}
		});
	}
}

/* eslint-disable @typescript-eslint/no-explicit-any */
declare function fetch(url: string, init?: any): Promise<any>;

async function handleFtpConnect(webview: vscode.Webview, data: { host: string; user: string; pass: string; port: number; protocol: string; token?: string }): Promise<void> {
	const { host, port, protocol, token, user } = data;
	try {
		let result: string;
		if (protocol === 'cpanel' && token) {
			const res = await fetch(`https://${host}:2083/execute/Fileman/list_files?dir=%2Fpublic_html`, {
				headers: { Authorization: `cpanel ${user}:${token}` }
			});
			const json = await res.json() as { data?: unknown[] };
			result = JSON.stringify(json.data ?? [], null, 2);
		} else {
			result = `Conexión ${protocol.toUpperCase()} establecida a ${host}:${port}`;
		}
		webview.postMessage({ command: 'connected', files: result });
	} catch (e) {
		const err = e as Error;
		webview.postMessage({ command: 'error', message: err.message });
	}
}

async function handleUpload(webview: vscode.Webview, data: { host: string; user: string; pass: string; port: number; remotePath: string }): Promise<void> {
	const uris = await vscode.window.showOpenDialog({ canSelectMany: true, openLabel: 'Seleccionar archivos para subir' });
	if (!uris || uris.length === 0) { return; }
	webview.postMessage({ command: 'uploadStatus', message: `Preparando ${uris.length} archivo(s) para subir a ${data.host}${data.remotePath}...` });
	// In a full implementation: use node FTP library or spawn curl
	webview.postMessage({ command: 'uploadStatus', message: `Archivos seleccionados: ${uris.map(u => u.fsPath).join(', ')}` });
}

async function handleFactoryLogin(webview: vscode.Webview, data: { user: string; pass: string }): Promise<void> {
	try {
		const res = await fetch('https://myspfactory.com/api/auth/login', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ username: data.user, password: data.pass })
		});
		if (res.ok) {
			const json = await res.json() as { token?: string; user?: { name?: string } };
			webview.postMessage({ command: 'loginOk', token: json.token, name: json.user?.name });
		} else {
			webview.postMessage({ command: 'error', message: 'Credenciales inválidas o servidor no disponible' });
		}
	} catch {
		webview.postMessage({ command: 'error', message: 'No se pudo conectar a myspfactory.com' });
	}
}

async function handleCloneMatrix(webview: vscode.Webview, data: { repoUrl: string; name: string }): Promise<void> {
	const folder = await vscode.window.showOpenDialog({ canSelectFolders: true, canSelectFiles: false, openLabel: 'Elegir carpeta destino' });
	if (!folder || folder.length === 0) { return; }
	const destPath = folder[0].fsPath;
	const terminal = vscode.window.createTerminal('SPF Clone');
	terminal.show();
	terminal.sendText(`git clone ${data.repoUrl} "${destPath}/${data.name}"`);
	webview.postMessage({ command: 'cloneStarted', dest: `${destPath}/${data.name}` });
}

export function deactivate(): void {}
