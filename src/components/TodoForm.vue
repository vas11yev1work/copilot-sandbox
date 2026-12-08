<script setup>
import { ref } from 'vue';

const emit = defineEmits(['add']);
const title = ref('');
const dueDate = ref('');

function submit() {
  if (!title.value.trim()) return;
  emit('add', { title: title.value, dueDate: dueDate.value });
  title.value = '';
  dueDate.value = '';
}
</script>

<template>
  <form class="form" @submit.prevent="submit">
    <input v-model="title" placeholder="What needs to be done?" aria-label="New task" />
    <input v-model="dueDate" type="date" aria-label="Due date (optional)" />
    <button type="submit">Add</button>
  </form>
</template>
