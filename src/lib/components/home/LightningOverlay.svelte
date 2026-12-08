<script lang="ts">
  import { onMount, onDestroy } from 'svelte';

  let {
    storm_intensity,
    flash_power,
    min_delay,
    max_delay,
    flash_enabled = $bindable(),
    max_flashes = 6
  } = $props();

  let flashes = $state([]);
  let intervalId;
  let burstTimers = [];
  let pageHidden = false;
  let mounted = $state(false);

  function clearBurstTimers() {
    for (const id of burstTimers) clearTimeout(id);
    burstTimers = [];
  }

  function stopLoop() {
    clearTimeout(intervalId);
    clearBurstTimers();
    flashes = [];
  }

  function triggerFlash() {
    if (!flash_enabled || pageHidden) return;
    if (flashes.length >= max_flashes) return;

    const id = crypto.randomUUID();
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const max_strength = flash_power + Math.random() * 0.7;
    const min_strength = flash_power - Math.random() * 0.7;
    const strength = min_strength + Math.random() * max_strength;
    const blur = 100 + Math.random() * 100;

    flashes = [...flashes, { id, x, y, strength, blur }];

    setTimeout(() => {
      flashes = flashes.filter((f) => f.id !== id);
    }, 500);
  }

  function scheduleLoop() {
    clearTimeout(intervalId);
    if (!mounted || pageHidden || !flash_enabled) return;

    const delay = min_delay + Math.random() * (max_delay - min_delay);
    const burstCount = 1 + Math.floor(Math.random() * storm_intensity);

    intervalId = setTimeout(() => {
      if (flash_enabled && !pageHidden) {
        for (let i = 0; i < burstCount; i++) {
          const burstId = setTimeout(() => {
            triggerFlash();
          }, Math.random() * 700);
          burstTimers.push(burstId);
        }
      }
      scheduleLoop();
    }, delay);
  }

  function onVisibilityChange() {
    pageHidden = document.hidden;
    if (pageHidden) {
      stopLoop();
    } else if (flash_enabled) {
      scheduleLoop();
    }
  }

  $effect(() => {
    if (!mounted) return;
    if (flash_enabled && !pageHidden) {
      scheduleLoop();
    } else {
      stopLoop();
    }
  });

  onMount(() => {
    mounted = true;
    pageHidden = document.hidden;
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (!pageHidden && flash_enabled) scheduleLoop();

    return () => {
      mounted = false;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stopLoop();
    };
  });

  onDestroy(() => {
    mounted = false;
    stopLoop();
  });
</script>

<style>
  .flash {
    animation: flash 0.4s;
  }

  @keyframes flash {
    0% {
      opacity: 0;
    }
    10% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }
</style>

{#if flash_enabled}
  <div class="inset-0 pointer-events-none z-[9999]">
    {#each flashes as { id, x, y, strength, blur } (id)}
      <div
        class="absolute flash rounded-full bg-white"
        style="
          left: {x}%;
          top: {y}%;
          width: {blur}px;
          height: {blur}px;
          opacity: {strength};
          transform: translate(-50%, -50%);
          filter: blur({blur / 4}px);
        "
      ></div>
    {/each}
  </div>
{/if}
