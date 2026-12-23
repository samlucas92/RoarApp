import { useEffect, useState } from 'react';
import { api } from './client';

export type Resource<T> =
	| { loading: true; data?: never; error?: never }
	| { loading?: false; data: T; error?: never }
	| { loading?: false; data?: never; error: string };

type ResourceState<T> = Resource<T> & { endpoint?: string; revision?: number };

export function useResource<T>(endpoint: string | null, revision = 0): Resource<T> {
	const [state, setState] = useState<ResourceState<T>>({ loading: true });
	useEffect(() => {
		if (!endpoint)
			return;
		const controller = new AbortController();
		setState({ endpoint, revision, loading: true });
		api<T>(endpoint, { signal: controller.signal }).then(data => {
			if (!controller.signal.aborted)
				setState({ endpoint, revision, data });
		}).catch((error: unknown) => {
			if (!controller.signal.aborted)
				setState({ endpoint, revision, error: error instanceof Error ? error.message : 'Unknown error.' });
		});
		return () => controller.abort();
	}, [endpoint, revision]);
	return state.endpoint === endpoint && state.revision === revision ? state : { loading: true };
}
