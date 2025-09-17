<script lang="ts">
  // export let tabId; // The ID of this specific content block
  // export let activeTabId; // The ID of the currently active tab
  export let activeFile: any;
</script>

<!-- {#if activeTabId === tabId}
    <div class="tab-content">
        <slot />
    </div>
{/if} -->
<div>
  <h2>{activeFile}</h2>
  <p>
    <button class="border-white border-1 rounded-sm bg-blue px-5 py-10"
      >Github Login</button
    >
  </p>
</div>

<!-- <slot name="content" {activeTabId} /> -->

<style>
  /* .tab-content {
        padding: 16px;
        background-color: #1f1f1fff;
        display: block;
    } */
</style>
