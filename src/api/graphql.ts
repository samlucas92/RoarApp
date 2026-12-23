import { ApiError, apiOrigin } from './client';

interface GraphQlError {
	message: string;
}

interface GraphQlResponse<TData> {
	data?: TData;
	errors?: GraphQlError[];
}

export async function graphQl<TData, TVariables extends Record<string, unknown>>(
	query: string,
	variables: TVariables,
	signal?: AbortSignal
): Promise<TData> {
	const response = await fetch(apiOrigin + '/graphql', {
		method: 'POST',
		signal,
		credentials: 'include',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ query, variables })
	});
	const payload = await response.json().catch(() => null) as GraphQlResponse<TData> | null;
	if (!response.ok || !payload?.data || payload.errors?.length)
		throw new ApiError(payload?.errors?.map(error => error.message).join(' ') || 'Roar couldn’t load discovery. Please try again.');
	return payload.data;
}
