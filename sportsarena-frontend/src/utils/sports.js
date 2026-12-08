// Normalises a free-text sportType from the backend to an art/icon key.
export function sportKey(sportType = '') {
  const s = sportType.toLowerCase();
  if (s.includes('foot') || s.includes('soccer') || s.includes('turf')) return 'football';
  if (s.includes('cricket')) return 'cricket';
  if (s.includes('badminton')) return 'badminton';
  if (s.includes('basket')) return 'basketball';
  if (s.includes('tennis')) return 'tennis';
  if (s.includes('volley')) return 'volleyball';
  return 'default';
}

// Unique, sorted sportType values from a list of arenas or tournaments.
export function uniqueSports(items = []) {
  return [...new Set(items.map((i) => (i.sportType || '').trim()).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  );
}
