export interface MenuItem {
	id: string;
	name: string;
	description: string;
	price: number;
	diet?: string;
}

export interface MenuSection {
	name: string;
	items: MenuItem[];
}

export interface RestaurantContent {
	name: string;
	area: string;
	cuisine: string;
	strapline: string;
	address: string;
	hours: string;
	images: Array<{ src: string; alt: string }>;
	menu: MenuSection[];
}

export const restaurantContent: Record<string, RestaurantContent> = {
	fig: {
		name: 'Fig & Field',
		area: 'Uplands',
		cuisine: 'Italian',
		strapline: 'Fresh pasta, generous plates and a neighbourhood welcome.',
		address: '42 Brynymor Road, Uplands, Swansea',
		hours: 'Collection 17:00–21:00',
		images: [
			{ src: '/images/italian.jpg', alt: 'Fresh pasta dish at Fig & Field' },
			{ src: '/images/fig-interior.jpg', alt: 'Warm dining room and open pasta kitchen at Fig & Field' }
		],
		menu: [
			{ name: 'Small plates', items: [
				{ id: 'fig-arancini', name: 'Wild mushroom arancini', description: 'Taleggio, sage and roast garlic.', price: 7.5, diet: 'Vegetarian' },
				{ id: 'fig-burrata', name: 'Burrata & heritage tomatoes', description: 'Basil oil, capers and grilled focaccia.', price: 9.5, diet: 'Vegetarian' }
			] },
			{ name: 'Pasta', items: [
				{ id: 'fig-ragu', name: 'Tagliatelle al ragù', description: 'Slow-cooked Welsh beef, tomato and parmesan.', price: 16.5 },
				{ id: 'fig-pappardelle', name: 'Truffle pappardelle', description: 'Woodland mushrooms, pecorino and parsley.', price: 15.5, diet: 'Vegetarian' }
			] },
			{ name: 'Sides & sweets', items: [
				{ id: 'fig-focaccia', name: 'Rosemary focaccia', description: 'Whipped brown butter.', price: 4.5, diet: 'Vegetarian' },
				{ id: 'fig-tiramisu', name: 'House tiramisu', description: 'Espresso, mascarpone and cocoa.', price: 7, diet: 'Vegetarian' }
			] }
		]
	},
	tide: {
		name: 'The Tide Room',
		area: 'Marina',
		cuisine: 'Seafood',
		strapline: 'Welsh seafood, bright coastal cooking and marina views.',
		address: '8 Maritime Quarter, Swansea Marina',
		hours: 'Collection 17:00–21:00',
		images: [
			{ src: '/images/coast.jpg', alt: 'Welsh seafood dish at The Tide Room' },
			{ src: '/images/tide-interior.jpg', alt: 'Waterside dining room overlooking Swansea Marina at The Tide Room' }
		],
		menu: [
			{ name: 'From the coast', items: [
				{ id: 'tide-crab', name: 'Gower crab cakes', description: 'Lemon aioli, pickled cucumber and dill.', price: 10 },
				{ id: 'tide-mussels', name: 'Welsh mussels', description: 'Cider, leeks, cream and grilled sourdough.', price: 11.5 }
			] },
			{ name: 'Mains', items: [
				{ id: 'tide-hake', name: 'Roast hake', description: 'Crushed potatoes, greens and laverbread butter.', price: 19 },
				{ id: 'tide-fish', name: 'Harbour fish & chips', description: 'Beer batter, triple-cooked chips and tartare sauce.', price: 17.5 }
			] },
			{ name: 'Sides & sweets', items: [
				{ id: 'tide-chowder', name: 'Smoked haddock chowder', description: 'Sweetcorn, chive and warm bread.', price: 7.5 },
				{ id: 'tide-pudding', name: 'Sticky toffee pudding', description: 'Sea-salt caramel and clotted cream.', price: 7 }
			] }
		]
	},
	ember: {
		name: 'Ember House',
		area: 'City Centre',
		cuisine: 'Steakhouse',
		strapline: 'Fire-cooked steaks and bold flavours made for sharing.',
		address: '17 Wind Street, Swansea City Centre',
		hours: 'Collection 17:00–21:00',
		images: [
			{ src: '/images/steak.jpg', alt: 'Fire-cooked steak at Ember House' },
			{ src: '/images/ember-interior.jpg', alt: 'Open-fire dining room at Ember House' }
		],
		menu: [
			{ name: 'To start', items: [
				{ id: 'ember-wings', name: 'Smoked chicken wings', description: 'Hot honey, lime and charred spring onion.', price: 8.5 },
				{ id: 'ember-beetroot', name: 'Coal-roast beetroot', description: 'Whipped goat’s cheese, walnut and sorrel.', price: 8, diet: 'Vegetarian' }
			] },
			{ name: 'From the fire', items: [
				{ id: 'ember-steak', name: 'Steak sandwich', description: 'Welsh rump, onions, mustard and beef-dripping roll.', price: 16.5 },
				{ id: 'ember-burger', name: 'Ember cheeseburger', description: 'Dry-aged beef, smoked cheddar and house pickles.', price: 15.5 }
			] },
			{ name: 'Sides & sweets', items: [
				{ id: 'ember-mac', name: 'Smoked mac & cheese', description: 'Crisp shallots and chive.', price: 6.5, diet: 'Vegetarian' },
				{ id: 'ember-brownie', name: 'Dark chocolate brownie', description: 'Miso caramel and toasted hazelnut.', price: 7, diet: 'Vegetarian' }
			] }
		]
	}
};

export const allMenuItems = (content: RestaurantContent) => content.menu.flatMap(section => section.items);
