<script setup>
import { formatDueDate, isOverdue } from '../todo.js';

defineProps({ item: { type: Object, required: true } });
defineEmits(['toggle', 'remove']);
</script>

<template>
  <li class="item" :class="{ done: item.done, overdue: isOverdue(item) }">
    <label>
      <input type="checkbox" :checked="item.done" @change="$emit('toggle', item.id)" />
      <span>{{ item.title }}</span>
      <time v-if="item.dueDate" :datetime="item.dueDate">· due {{ formatDueDate(item.dueDate) }}<template v-if="isOverdue(item)"> (overdue)</template></time>
    </label>
    <button class="remove" :aria-label="`Remove ${item.title}`" @click="$emit('remove', item.id)">✕</button>
  </li>
</template>
