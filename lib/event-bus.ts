const listeners: Array<(data: { event: string; data: unknown }) => void> = [];

export function subscribe(listener: (data: { event: string; data: unknown }) => void) {
  listeners.push(listener);
  return () => {
    const index = listeners.indexOf(listener);
    if (index !== -1) listeners.splice(index, 1);
  };
}

export function broadcastEvent(event: string, data: unknown) {
  for (const listener of listeners) {
    listener({ event, data });
  }
}

