/*
  Catalog data.

  type: "movie" or "series"
  url: direct video file for a movie (mp4 / webm / ogv)
  seasons[].episodes[].url: direct video file per episode
  intro: { start, end } in seconds - used by the Skip Intro button.
         Set real values per episode; nothing is guessed.

  Replace the sample URLs with your own direct links or Archive files.
*/

export const movies = [
  {
    id: 'night-of-the-living-dead',
    title: 'Night of the Living Dead',
    year: 1968,
    type: 'movie',
    genres: ['Horror', 'Classic'],
    rating: '7.8',
    duration: '1h 36m',
    description:
      'A group of strangers barricade themselves in a farmhouse as the recently dead rise and hunt the living. The film that defined the modern zombie.',
    url: 'https://archive.org/download/night_of_the_living_dead/night_of_the_living_dead_512kb.mp4'
  },
  {
    id: 'the-general',
    title: 'The General',
    year: 1926,
    type: 'movie',
    genres: ['Comedy', 'Classic'],
    rating: '8.1',
    duration: '1h 19m',
    description:
      'Buster Keaton plays a railroad engineer chasing his stolen locomotive, and the woman he loves, through the Civil War South.',
    url: 'https://archive.org/download/TheGeneral1926/The_General_1926.mp4'
  },
  {
    id: 'plan-9',
    title: 'Plan 9 from Outer Space',
    year: 1959,
    type: 'movie',
    genres: ['Sci-Fi', 'Classic'],
    rating: '4.0',
    duration: '1h 19m',
    description:
      'Aliens resurrect the dead to stop humanity from destroying the universe. Famously strange, endlessly watchable.',
    url: 'https://archive.org/download/Plan_9_from_Outer_Space_1959/Plan_9_from_Outer_Space_1959_512kb.mp4'
  },
  {
    id: 'carnival-of-souls',
    title: 'Carnival of Souls',
    year: 1962,
    type: 'movie',
    genres: ['Horror', 'Classic'],
    rating: '7.0',
    duration: '1h 18m',
    description:
      'After a car crash, a woman is drawn to an abandoned pavilion where the dead seem to be waiting for her.',
    url: 'https://archive.org/download/CarnivalOfSouls/CarnivalOfSouls_512kb.mp4'
  },
  {
    id: 'demo-series',
    title: 'The Silent Age',
    year: 2026,
    type: 'series',
    genres: ['Series', 'Mystery'],
    rating: '8.4',
    description:
      'A demonstration series showing season selection, episode start points and per-episode intro markers.',
    seasons: [
      {
        season: 1,
        episodes: [
          {
            season: 1,
            ep: 1,
            title: 'The Arrival',
            duration: '42m',
            intro: { start: 6, end: 38 },
            url: 'https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4'
          },
          {
            season: 1,
            ep: 2,
            title: 'Static',
            duration: '44m',
            intro: { start: 8, end: 41 },
            url: 'https://archive.org/download/ElephantsDream/ed_1024_512kb.mp4'
          },
          {
            season: 1,
            ep: 3,
            title: 'The Long Hall',
            duration: '39m',
            intro: { start: 5, end: 34 },
            url: 'https://archive.org/download/Sintel/sintel-2048-surround.mp4'
          }
        ]
      },
      {
        season: 2,
        episodes: [
          {
            season: 2,
            ep: 1,
            title: 'Return',
            duration: '45m',
            intro: { start: 7, end: 40 },
            url: 'https://archive.org/download/TearsOfSteel/tears_of_steel_720p.mp4'
          },
          {
            season: 2,
            ep: 2,
            title: 'Signal Lost',
            duration: '41m',
            intro: { start: 6, end: 36 },
            url: 'https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4'
          }
        ]
      }
    ]
  }
];

export function firstEpisode(item) {
  if (item.type !== 'series') return null;
  const season = item.seasons && item.seasons[0];
  return season && season.episodes[0] ? season.episodes[0] : null;
}

export function allGenres(items) {
  const set = new Set();
  items.forEach((item) => (item.genres || []).forEach((g) => set.add(g)));
  return [...set];
}
