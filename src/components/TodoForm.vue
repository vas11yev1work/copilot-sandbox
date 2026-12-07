<script setup>
import { ref } from 'vue';

const emit = defineEmits(['add']);
const title = ref('');

function submit() {
  if (!title.value.trim()) return;
  emit('add', title.value);
  title.value = '';
}
</script>

<template>
  <form class="form" @submit.prevent="submit">
    <input v-model="title" placeholder="What needs to be done?" aria-label="New task" />
    <button type="submit">Add</button>
  </form>
</template>
