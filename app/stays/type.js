const TYPES = ["Penthouse", "Studio", "Duplex", "Villa", "Apartment"];

// Uses stay.type if set in data.js, otherwise reads it from the name or tag
export const typeOf = (stay) =>
  stay.type ||
  TYPES.find((t) => `${stay.name} ${stay.tag || ""}`.toLowerCase().includes(t.toLowerCase())) ||
  "Apartment";
