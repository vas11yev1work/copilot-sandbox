function isValidDueDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  if (year === 0 || month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return day <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

const dueDateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', timeZone: 'UTC',
});

export function formatDueDate(value) {
  if (!isValidDueDate(value)) return '';
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return dueDateFormatter.format(date);
}

export function isOverdue(item, now = new Date()) {
  const today = [
    String(now.getFullYear()).padStart(4, '0'),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
  return !item.done && isValidDueDate(item.dueDate) && item.dueDate < today;
}

/**
 * Pure TODO list logic with no Vue or browser APIs, so it stays easy to unit test.
 */
export class TodoList {
  constructor(items = []) {
    this.items = items.map(item => {
      if (item.dueDate === undefined || isValidDueDate(item.dueDate)) return item;
      const { dueDate, ...normalized } = item;
      return normalized;
    });
    // Ids keep growing after removals so an id is never reused for a different task.
    this.nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  }

  add(input) {
    const { title, dueDate } = typeof input === 'object' && input !== null
      ? input : { title: input };
    const trimmed = String(title ?? '').trim();
    if (!trimmed) {
      throw new Error('Title must not be empty.');
    }
    if (dueDate != null && dueDate !== '' && !isValidDueDate(dueDate)) {
      throw new Error('Due date must be a valid YYYY-MM-DD date.');
    }
    const item = { id: this.nextId++, title: trimmed, done: false };
    if (dueDate) item.dueDate = dueDate;
    this.items.push(item);
    return item;
  }

  toggle(id) {
    const item = this.find(id);
    item.done = !item.done;
    return item;
  }

  rename(id, title) {
    const item = this.find(id);
    const trimmed = String(title ?? '').trim();
    if (!trimmed) {
      throw new Error('Title must not be empty.');
    }
    item.title = trimmed;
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
    return this.items
      .filter(item => status === 'open' ? !item.done : status === 'done' ? item.done : true)
      .sort((a, b) => {
        if (!a.dueDate) return b.dueDate ? 1 : 0;
        if (!b.dueDate) return -1;
        return a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0;
      });
  }

  /** Number of tasks still to do, shown as "N items left" in the footer. */
  remaining() {
    return this.items.filter(item => !item.done).length;
  }
}
