import members from '../members.json';

export interface Member {
	id: string;
	name: string;
	url: string;
	year?: number;
	major?: string;
}

// ring order is the order of members.json: new members append to the end
export const ring: Member[] = members;

export function neighbours(id: string) {
	const i = ring.findIndex((m) => m.id === id);
	const n = ring.length;
	return {
		prev: ring[(i - 1 + n) % n],
		next: ring[(i + 1) % n],
	};
}
