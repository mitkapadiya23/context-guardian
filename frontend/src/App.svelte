<script lang="ts">
  import Tabs from "./components/Tabs.svelte";
  import TabContent from "./components/TabContent.svelte";
  import ContextTab from "./components/ContextTab.svelte";
  import contextIcon from "./assets/context.svg";
  import chatIcon from "./assets/chat.svg";
  import { onMount } from "svelte";

  const vscode = acquireVsCodeApi();

  const tabData = [
    { id: "tab1", title: "Tab 1", icon: contextIcon },
    { id: "tab2", title: "Tab 2", icon: chatIcon },
  ];

  let activeTabId = tabData[0].id;
  let extensionPayload: {
    activeFile: string | null;
    accessToken: string | null | undefined;
  } = {
    activeFile: null,
    accessToken: null,
  };

  onMount(() => {
    window.addEventListener("message", async (event) => {
      const message = event.data;

      switch (message.command) {
        case "CurrentFile":
          extensionPayload = message.payload;
          break;
      }
    });
  });

  function githubAuth() {
    vscode.postMessage({
      command: "triggerGithubAuth",
      text: "Hello from Svelte!",
    });
  }
</script>

<main>
  {#if extensionPayload.accessToken}
    <Tabs tabs={tabData} bind:activeTabId>
      <svelte:fragment slot="content">
        <TabContent tabId="tab1" {activeTabId}>
          <ContextTab activeFile={extensionPayload.activeFile} />
        </TabContent>
        <TabContent tabId="tab2" {activeTabId}>
          <h2>Tab 2 View</h2>
          <p>This is the second tab's content.</p>
        </TabContent>
        <TabContent tabId="tab3" {activeTabId}>
          <h2>Tab 3 View</h2>
          <p>This is the third tab's content.</p>
        </TabContent>
      </svelte:fragment>
    </Tabs>
  {:else}
    <button
      class="border-white border-1 rounded-sm bg-blue px-5 py-10"
      on:click={() => githubAuth()}>Github Login</button
    >
  {/if}
</main>
