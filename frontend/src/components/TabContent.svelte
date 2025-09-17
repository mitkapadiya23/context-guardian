<script>
    export let tabId; // The ID of this specific content block
    export let activeTabId; // The ID of the currently active tab
</script>

{#if activeTabId === tabId}
    <div class="tab-content">
        <slot />
    </div>
{/if}

<!-- <slot name="content" {activeTabId} /> -->

<style>
    .tab-content {
        padding: 16px;
        /* background-color: #1f1f1fff; */
        display: block;
    }
</style>