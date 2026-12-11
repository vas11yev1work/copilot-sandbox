<script setup>
import { nextTick, ref } from 'vue';
import { formatDueDate, isOverdue } from '../todo.js';

const props = defineProps({ item: { type: Object, required: true } });
const emit = defineEmits(['toggle', 'remove', 'rename']);
const editing = ref(false);
const title = ref('');
const editInput = ref(null);
const editButton = ref(null);

async function startEditing() {
  title.value = props.item.title;
  editing.value = true;
  await nextTick();
  editInput.value?.focus();
}

async function finishEditing(restoreFocus = false) {
  editing.value = false;
  if (restoreFocus) {
    await nextTick();
    editButton.value?.focus();
  }
}

function saveTitle(restoreFocus = false) {
  if (!editing.value) return;
  if (title.value.trim()) emit('rename', props.item.id, title.value);
  finishEditing(restoreFocus);
}
</script>

<template>
  <li class="item" :class="{ done: item.done, overdue: isOverdue(item) }">
    <div class="item-content">
      <label>
        <input type="checkbox" :checked="item.done" :aria-label="item.title" @change="$emit('toggle', item.id)" />
        <span v-if="!editing" @dblclick.prevent="startEditing">{{ item.title }}</span>
      </label>
      <input v-if="editing" ref="editInput" v-model="title" class="edit-title" aria-label="Edit task title"
        @blur="saveTitle()" @keydown.enter.prevent="saveTitle(true)" @keydown.esc.prevent="finishEditing(true)" />
      <time v-if="item.dueDate" :datetime="item.dueDate">· due {{ formatDueDate(item.dueDate) }}<template v-if="isOverdue(item)"> (overdue)</template></time>
    </div>
    <div class="item-actions">
      <button v-if="!editing" ref="editButton" class="edit" :aria-label="`Edit ${item.title}`" @click="startEditing">Edit</button>
      <button class="remove" :aria-label="`Remove ${item.title}`" @click="$emit('remove', item.id)">✕</button>
    </div>
  </li>
</template>
