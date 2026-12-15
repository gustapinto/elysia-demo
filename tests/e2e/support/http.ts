export type Handler = { handle: (r: Request) => Response | Promise<Response> }

export const makeCaller = (getApp: () => Handler) =>
  (method: string, path: string, body?: unknown) =>
    getApp().handle(new Request(`http://localhost${path}`, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }))
