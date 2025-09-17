import * as vscode from "vscode";

type User = {
  id: string;
  accessToken: string;
  account: { label: string; id: string };
  scopes: readonly string[];
};

export function setGithubUserData(
  context: vscode.ExtensionContext,
  user: User
) {
  context.secrets.store("user", JSON.stringify(user));
  context.secrets.store("accessToken", user.accessToken);
}

export async function getGithubUser(context: vscode.ExtensionContext) {
  const user: string | null = (await context.secrets.get("user")) ?? null;
  return user ? JSON.parse(user) : null;
}

export async function getGithubToken(
  context: vscode.ExtensionContext
): Promise<string | undefined> {
  return await context.secrets.get("accessToken");
}

export async function removeGithubUserAndAccessToken(
  context: vscode.ExtensionContext
) {
  await context.secrets.delete("user");
  await context.secrets.delete("accessToken");
}
