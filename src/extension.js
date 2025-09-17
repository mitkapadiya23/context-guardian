"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const shared_1 = require("./utils/shared");
function activate(context) {
    const provider = new SvelteSidebarProvider(context);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider("contextId", // This must match the ID in package.json
    provider));
    console.log('Congratulations, your extension "context-guardian" is now active!');
    const disposable = vscode.commands.registerCommand("context-guardian.helloWorld", () => {
        vscode.window.showInformationMessage("Hello World from context-guardian!");
    });
    context.subscriptions.push(disposable);
}
class SvelteSidebarProvider {
    context;
    _view;
    constructor(context) {
        this.context = context;
    }
    resolveWebviewView(webviewView
    // context: vscode.WebviewViewResolveContext,
    // token: vscode.CancellationToken
    ) {
        this._view = webviewView;
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [
                vscode.Uri.joinPath(this.context.extensionUri, "dist"),
            ],
        };
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
        webviewView.webview.onDidReceiveMessage(async (message) => {
            switch (message.command) {
                case "triggerGithubAuth":
                    const gitUser = await this.getGitHubSession();
                    if (gitUser) {
                        (0, shared_1.setGithubUserData)(this.context, gitUser);
                    }
                    const text = message.text;
                    vscode.window.showInformationMessage(`Message from Svelte: ${text}`);
                    break;
            }
        });
        (0, shared_1.removeGithubUserAndAccessToken)(this.context);
        this.sendDataToWebview();
    }
    async sendDataToWebview() {
        let payload = {
            activeFile: null,
            accessToken: null,
        };
        payload.accessToken = (await (0, shared_1.getGithubToken)(this.context)) ?? null;
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            payload.activeFile = editor.document.uri.fsPath ?? null;
            if (this._view) {
                this._view.webview.postMessage({
                    command: "CurrentFile",
                    payload,
                });
            }
        }
        const editorDisposable = vscode.window.onDidChangeActiveTextEditor((editor) => {
            if (editor) {
                const documentUri = editor.document.uri;
                payload.activeFile = documentUri.fsPath;
                if (this._view) {
                    this._view.webview.postMessage({
                        command: "CurrentFile",
                        payload,
                    });
                }
                vscode.window.showInformationMessage(`Currently open file: ${payload.activeFile}`);
            }
            else {
                vscode.window.showWarningMessage("No active editor found.");
            }
        });
        this.context.subscriptions.push(editorDisposable);
    }
    _getHtmlForWebview(webview) {
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this.context.extensionUri, "dist", "webview", "index.js"));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this.context.extensionUri, "dist", "webview", "index.css"));
        return `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <link href="${styleUri}" rel="stylesheet">
                <title>Svelte Sidebar</title>
            </head>
            <body>
                <div id="app"></div>
                <script src="${scriptUri}"></script>
            </body>
            </html>`;
    }
    async getGitHubSession() {
        const session = await vscode.authentication.getSession("github", ["repo", "user"], { createIfNone: true });
        console.log(session);
        if (session) {
            // Use the session.accessToken to make authenticated GitHub API calls
            return session;
        }
        return null;
    }
}
// This method is called when your extension is deactivated
function deactivate() { }
//# sourceMappingURL=extension.js.map