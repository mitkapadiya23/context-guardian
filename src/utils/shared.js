"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setGithubUserData = setGithubUserData;
exports.getGithubUser = getGithubUser;
exports.getGithubToken = getGithubToken;
exports.removeGithubUserAndAccessToken = removeGithubUserAndAccessToken;
function setGithubUserData(context, user) {
    context.secrets.store("user", JSON.stringify(user));
    context.secrets.store("accessToken", user.accessToken);
}
async function getGithubUser(context) {
    const user = (await context.secrets.get("user")) ?? null;
    return user ? JSON.parse(user) : null;
}
async function getGithubToken(context) {
    return await context.secrets.get("accessToken");
}
async function removeGithubUserAndAccessToken(context) {
    await context.secrets.delete("user");
    await context.secrets.delete("accessToken");
}
//# sourceMappingURL=shared.js.map