export function errorResponse(error: unknown) { const message = error instanceof Error ? error.message : 'INTERNAL_ERROR'; const status = message === 'UNAUTHORIZED' ? 401 : message === 'FORBIDDEN' ? 403 : 500; return Response.json({ error: status === 500 ? 'Internal server error' : message }, { status }); }
export function jsonBody(req: Request) { return req.json().catch(() => null); }
