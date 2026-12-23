export class ApiError extends Error {
	readonly warnings: string[];

	constructor(message: string, warnings: string[] = []) {
		super(message);
		this.name = 'ApiError';
		this.warnings = warnings;
	}
}

interface RequestOptions<TBody> {
	method?: 'GET' | 'POST' | 'DELETE';
	body?: TBody;
	signal?: AbortSignal;
}

export async function api<TResponse = void, TBody = unknown>(endpoint: string, options: RequestOptions<TBody> = {}): Promise<TResponse> {
	const { method = 'GET', body, signal } = options;
	const response = await fetch('/api' + endpoint, {
		method,
		signal,
		headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
		body: body === undefined ? undefined : JSON.stringify(body)
	});
	if (response.status === 204)
		return undefined as TResponse;
	const payload = await response.json().catch(() => null) as { message?: string; warnings?: string[] } | null;
	if (!response.ok || payload === null) {
		throw new ApiError(
			payload?.message ?? (response.status === 404 ? 'This item could no longer be found.' : 'Roar couldn’t load this request. Please try again.'),
			Array.isArray(payload?.warnings) ? payload.warnings : []
		);
	}
	return payload as TResponse;
}
