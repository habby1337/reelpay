import { Entitlement, Film } from "./interfaces"

export const users = [
  { id: 'user', username: 'user', roles: ['user']  },
  { id: 'admin', username: 'admin', roles: ['admin']  },
]

export const FILMS: Film[] = [
  {
    id: "019effb2-fb28-75de-ad03-383c18262d45",
    title: 'The Silent Orbit',
    shortDescription: 'A lone engineer fights to keep a failing space station alive.',
    description:
      'Stranded aboard a decommissioned research station, engineer Mara Vance has 72 hours of oxygen and a station that is slowly tearing itself apart. As systems fail one by one, she must decide what is worth saving — and what she is willing to leave behind.',
    year: 2024,
    durationMinutes: 118,
    tags: ['Sci-Fi', 'Thriller', 'Drama'],
    priceUsd: 4.99,
    posterUrl: '/posters/the-silent-orbit.png',
  },
  {
    id: "019effb5-2e21-7388-baa2-25a3240015fa",
    title: 'Paper Lanterns',
    shortDescription: 'Two strangers cross paths during a festival that changes everything.',
    description:
      'During a sweltering summer festival, a grieving musician and a runaway artist spend one night wandering a city lit by thousands of paper lanterns. A tender, slow-burning story about second chances and the people who find us when we least expect it.',
    year: 2023,
    durationMinutes: 102,
    tags: ['Romance', 'Drama', 'Indie'],
    priceUsd: 3.99,
    posterUrl: '/posters/paper-lanterns.png',
  },
  {
    id: "019effb5-518d-7789-9447-84044d4a12a8",
    title: 'Ridgeline',
    shortDescription: 'A backcountry rescue turns into a fight for survival.',
    description:
      'When a routine search-and-rescue mission goes wrong high in the Cascades, a veteran ranger and a green recruit are caught in an early winter storm. With no radio and night closing in, every decision could be their last.',
    year: 2025,
    durationMinutes: 96,
    tags: ['Adventure', 'Survival'],
    priceUsd: 5.49,
    posterUrl: '/posters/ridgeline.png',
  },
  {
    id: "019effb5-6641-7789-9447-84044d4a12a8",
    title: 'The Last Pressing',
    shortDescription: 'Inside the final days of a legendary vinyl record plant.',
    description:
      'A bittersweet documentary following the workers of a 60-year-old vinyl pressing plant as it prepares to shut its doors forever. A love letter to craft, sound, and the people who refuse to let analog die.',
    year: 2022,
    durationMinutes: 84,
    tags: ['Documentary', 'Music'],
    priceUsd: 2.99,
    posterUrl: '/posters/the-last-pressing.png',
  },
  {
    id: "019effb5-6641-7789-9447-84044d4a12a7",
    title: 'Glasshouse',
    shortDescription: 'A detective unravels a murder inside a sealed smart home.',
    description:
      'Detective Imani Cole is locked inside a luxury smart home with five suspects and an AI that may be lying. As the house turns against them, she has until dawn to find the killer — or become the next victim.',
    year: 2024,
    durationMinutes: 109,
    tags: ['Mystery', 'Thriller', 'Sci-Fi'],
    priceUsd: 4.49,
    posterUrl: '/posters/glasshouse.png',
  },
  {
    id: "019effb5-6641-7789-9447-84044d4a12a9",
    title: 'Harvest Moon Diner',
    shortDescription: 'A small-town diner becomes the heart of a community in crisis.',
    description:
      'When the highway reroutes around their town, the regulars of the Harvest Moon Diner band together to keep the lights on. A warm, funny ensemble story about belonging and the places that hold us together.',
    year: 2023,
    durationMinutes: 91,
    tags: ['Comedy', 'Drama'],
    priceUsd: 3.49,
    posterUrl: '/posters/harvest-moon-diner.png',
  },
]

export const entitlements: Entitlement[] = []