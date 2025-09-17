import * as vscode from "vscode";
import {
  getGithubToken,
  getGithubUser,
  removeGithubUserAndAccessToken,
  setGithubUserData,
} from "./utils/shared";

export function activate(context: vscode.ExtensionContext) {
  const provider = new SvelteSidebarProvider(context);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      "contextId", // This must match the ID in package.json
      provider
    )
  );

  console.log(
    'Congratulations, your extension "context-guardian" is now active!'
  );

  const disposable = vscode.commands.registerCommand(
    "context-guardian.helloWorld",
    () => {
      vscode.window.showInformationMessage(
        "Hello World from context-guardian!"
      );
    }
  );

  context.subscriptions.push(disposable);
}

class SvelteSidebarProvider implements vscode.WebviewViewProvider {
  private _view?: vscode.WebviewView;

  constructor(private readonly context: vscode.ExtensionContext) {}

  public resolveWebviewView(
    webviewView: vscode.WebviewView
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
            setGithubUserData(this.context, gitUser);
          }
          const text = message.text;
          vscode.window.showInformationMessage(`Message from Svelte: ${text}`);
          break;
      }
    });
    removeGithubUserAndAccessToken(this.context);
    this.sendDataToWebview();
  }

  private async sendDataToWebview() {
    let payload: {
      activeFile: string | null;
      accessToken: string | null | undefined;
    } = {
      activeFile: null,
      accessToken: null,
    };

    payload.accessToken = (await getGithubToken(this.context)) ?? null;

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

    const editorDisposable = vscode.window.onDidChangeActiveTextEditor(
      (editor) => {
        if (editor) {
          const documentUri = editor.document.uri;
          payload.activeFile = documentUri.fsPath;
          if (this._view) {
            this._view.webview.postMessage({
              command: "CurrentFile",
              payload,
            });
          }
          vscode.window.showInformationMessage(
            `Currently open file: ${payload.activeFile}`
          );
        } else {
          vscode.window.showWarningMessage("No active editor found.");
        }
      }
    );
    this.context.subscriptions.push(editorDisposable);
  }

  private _getHtmlForWebview(webview: vscode.Webview) {
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(
        this.context.extensionUri,
        "dist",
        "webview",
        "index.js"
      )
    );
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(
        this.context.extensionUri,
        "dist",
        "webview",
        "index.css"
      )
    );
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
    const session = await vscode.authentication.getSession(
      "github",
      ["repo", "user"],
      { createIfNone: true }
    );
    console.log(session);
    if (session) {
      // Use the session.accessToken to make authenticated GitHub API calls
      return session;
    }
    return null;
  }
}

// This method is called when your extension is deactivated
export function deactivate() {}
