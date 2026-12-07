/**
 * In-memory TODO list. Persistence lives in store.js so this class stays easy to test.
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

  complete(id) {
    const item = this.items.find(i => i.id === id);
    if (item) {
      item.done = true;
    }
    return item;
  }

  remove(id) {
    const index = this.items.findIndex(i => i.id === id);
    if (index === -1) {
      throw new Error(`Task ${id} not found.`);
    }
    return this.items.splice(index, 1)[0];
  }

  list({ status = 'all' } = {}) {
    if (status === 'open') return this.items.filter(i => !i.done);
    if (status === 'done') return this.items.filter(i => i.done);
    return [...this.items];
  }
}
