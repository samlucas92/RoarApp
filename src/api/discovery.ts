import { useEffect, useState } from 'react';
import type { ExploreVenue } from '../types/api';
import type { Resource } from './useResource';
import { graphQl } from './graphql';

const discoveryQuery = `
	query Discovery($day: String!, $skip: Int!, $first: Int!) {
		discovery(day: $day, skip: $skip, first: $first) {
			items {
				id
				name
				area
				cuisine
				price
				image
				description
				rating
				reviewCount
				demand
				times { time remaining offer }
			}
		}
	}
`;

interface DiscoveryData {
	discovery: {
		items: Array<{
			id: string;
			name: string;
			area: string;
			cuisine: string;
			price: string;
			image: string;
			description: string;
			rating: number;
			reviewCount: number;
			demand: string;
			times: ExploreVenue['times'];
		}>;
	};
}

interface DiscoveryVariables extends Record<string, unknown> {
	day: string;
	skip: number;
	first: number;
}

export function useDiscovery(day: string, revision: number): Resource<ExploreVenue[]> {
	const [state, setState] = useState<Resource<ExploreVenue[]>>({ loading: true });
	useEffect(() => {
		const controller = new AbortController();
		setState({ loading: true });
		graphQl<DiscoveryData, DiscoveryVariables>(discoveryQuery, { day, skip: 0, first: 20 }, controller.signal)
			.then(data => {
				if (!controller.signal.aborted) {
					setState({ data: data.discovery.items.map(item => ({
						venue: {
							id: item.id,
							name: item.name,
							area: item.area,
							cuisine: item.cuisine,
							price: item.price,
							image: item.image,
							description: item.description
						},
						times: item.times,
						rating: item.rating,
						reviewCount: item.reviewCount,
						demand: item.demand
					})) });
				}
			})
			.catch((error: unknown) => {
				if (!controller.signal.aborted)
					setState({ error: error instanceof Error ? error.message : 'Unknown discovery error.' });
			});
		return () => controller.abort();
	}, [day, revision]);
	return state;
}
