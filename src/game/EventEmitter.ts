type Listener = () => void;

export class EventEmitter {
  private listeners = new Set<Listener>();

  on(_event: 'changed', listener: Listener) {
    this.listeners.add(listener);
  }

  emit(_event: 'changed') {
    for (const listener of this.listeners) listener();
  }
}
