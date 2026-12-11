<script setup>
import { computed, reactive, ref, watch } from 'vue';
import TodoForm from './components/TodoForm.vue';
import TodoItem from './components/TodoItem.vue';
import { TodoList } from './todo.js';
import { loadItems, saveItems } from './storage.js';

const FILTERS = ['all', 'open', 'done'];

const todos = reactive(new TodoList(loadItems()));
const filter = ref('all');

const visible = computed(() => todos.list({ status: filter.value }));
const hasCompleted = computed(() => todos.list({ status: 'done' }).length > 0);

watch(() => todos.items, items => saveItems(items), { deep: true });
</script>

<template>
  <main class="app">
    <h1>TODO</h1>
    <TodoForm @add="todos.add($event)" />
    <ul class="list">
      <TodoItem v-for="item in visible" :key="item.id" :item="item" @toggle="todos.toggle($event)" @remove="todos.remove($event)" @rename="(id, title) => todos.rename(id, title)" />
    </ul>
    <p v-if="visible.length === 0" class="empty">
      {{ todos.items.length === 0 ? 'No tasks yet. Add one above.' : filter === 'open' ? 'No open tasks.' : 'No completed tasks.' }}
    </p>
    <footer class="footer">
      <span data-test="remaining" aria-live="polite">{{ todos.remaining() }} {{ todos.remaining() === 1 ? 'item' : 'items' }} left</span>
      <button v-if="hasCompleted" type="button" data-test="clear-completed" @click="todos.clearCompleted()">Clear completed</button>
      <nav aria-label="Filter tasks">
        <button v-for="f in FILTERS" :key="f" type="button" :class="{ active: filter === f }" :aria-pressed="filter === f" @click="filter = f">{{ f }}</button>
      </nav>
    </footer>
  </main>
</template>
