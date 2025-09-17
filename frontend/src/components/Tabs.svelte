<script lang="ts">
    import { createEventDispatcher } from 'svelte';

    export let tabs:any[] = []; // Array of tab objects: [{id, title}]
    export let activeTabId = tabs[0]?.id; // Initially set to the first tab's ID

    const dispatch = createEventDispatcher();

    function setActiveTab(tabId:number) {
        activeTabId = tabId;
        // Dispatch an event so a parent component can react if needed
        dispatch('tabChange', { activeTabId });
    }
</script>
<div>
    <div class="tabs">
        {#each tabs as tab}
            <button
                class="tab"
                class:active={activeTabId === tab.id}
                on:click={() => setActiveTab(tab.id)}
            >
                {#if tab.icon}
                    <img src={tab.icon} alt={tab.title} />
                {:else}
                    {tab.title}
                {/if}
            </button>
        {/each}
    </div>
    
    <slot name="content" {activeTabId} />
</div>

<style>
    /* Tabs Container */
    .tabs {
        display: flex;
        width: 100%;
        background-color: #353535;
        border-bottom: 2px solid #000;
    }

    /* Individual tab styling */
    .tab {
        flex: 1;
        padding: 4px;
        text-align: center;
        cursor: pointer;
        background: #353535;
        color: #fff;
        border: none;
        /* font-weight: bold; */
        transition: background-color 0.3s;
        display: flex;
        justify-content: center;
        align-items: center;
    }

    /* Active tab styling using Svelte's `class:` directive */
    .tab.active {
        background: #000;
        border: 1px solid #353535;
    }

    /* Image inside a button */
    .tab img {
        height: 16px; /* Adjust as needed */
        filter: invert(1);
    }
</style>