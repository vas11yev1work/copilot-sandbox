/**
 * Pure TODO list logic with no Vue or browser APIs, so it stays easy to unit test.
 */
export class TodoList {
  constructor(items = []) {
    this.items = items;
    // Ids keep growing after removals so an id is never reused for a different task.
    this.nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  }

  add(title) {
    const trimmed = String(title ?? '').trim();
    if (!trimmed) {
      throw new Error('Title must not be empty.');
    }
    const item = { id: this.nextId++, title: trimmed, done: false };
    this.items.push(item);
    return item;
  }

  toggle(id) {
    const item = this.find(id);
    item.done = !item.done;
    return item;
  }

  remove(id) {
    const index = this.items.findIndex(i => i.id === id);
    if (index === -1) {
      throw new Error(`Task ${id} not found.`);
    }
    return this.items.splice(index, 1)[0];
  }

  clearCompleted() {
    const removed = [];
    for (let index = this.items.length - 1; index >= 0; index--) {
      if (this.items[index].done) {
        removed.push(this.items.splice(index, 1)[0]);
      }
    }
    return removed.reverse();
  }

  find(id) {
    const item = this.items.find(i => i.id === id);
    if (!item) {
      throw new Error(`Task ${id} not found.`);
    }
    return item;
  }

  list({ status = 'all' } = {}) {
    if (status === 'open') return this.items.filter(i => !i.done);
    if (status === 'done') return this.items.filter(i => i.done);
    return [...this.items];
  }

  /** Number of tasks still to do, shown as "N items left" in the footer. */
  remaining() {
    return this.items.filter(item => !item.done).length;
  }
}
