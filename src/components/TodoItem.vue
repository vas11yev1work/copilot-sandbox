<script setup>
defineProps({ item: { type: Object, required: true } });
defineEmits(['toggle', 'remove']);
</script>

<template>
  <li class="item" :class="{ done: item.done }">
    <label>
      <input type="checkbox" :checked="item.done" @change="$emit('toggle', item.id)" />
      <span>{{ item.title }}</span>
    </label>
    <button class="remove" :aria-label="`Remove ${item.title}`" @click="$emit('remove', item.id)">✕</button>
  </li>
</template>
