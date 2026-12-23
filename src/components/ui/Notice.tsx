import type { Resource } from '../../api/useResource';
import { Button } from './Button';

interface NoticeProps {
	state: Resource<unknown>;
	retry: () => void;
}

export function Notice({ state, retry }: NoticeProps) {
	if (state.loading)
		return <p className="notice" role="status">Loading…</p>;
	if (state.error)
		return <div className="notice"><p role="alert">{state.error}</p><Button variant="outline" onClick={retry}>Try again</Button></div>;
	return null;
}
