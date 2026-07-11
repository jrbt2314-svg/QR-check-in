import { NextResponse } from "next/server";
import { subscribe } from "@/lib/event-bus";

export async function GET(request: Request) {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode("retry: 10000\n"));

      const unsubscribe = subscribe((payload) => {
        const message = `event: ${payload.event}\ndata: ${JSON.stringify(payload.data)}\n\n`;
        controller.enqueue(new TextEncoder().encode(message));
      });

      request.signal.addEventListener("abort", () => {
        unsubscribe();
        controller.close();
      });
    },
  });

  return new NextResponse(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
