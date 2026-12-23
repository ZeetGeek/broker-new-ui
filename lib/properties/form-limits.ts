export const MAX_PROPERTY_FLOORS = 200;
export const MAX_PROPERTY_AGE_YEARS = 100;
export const MAX_DEPOSIT_MONTHS = 12;
export const MAX_PROPERTY_ADDRESS_LENGTH = 500;
export const MIN_PROPERTY_DESCRIPTION_LENGTH = 50;
export const MAX_PROPERTY_DESCRIPTION_LENGTH = 3000;
/** Description length that earns the "detailed description" listing-score task. */
export const DETAILED_PROPERTY_DESCRIPTION_LENGTH = 150;
/** Areas are stored as whole sq ft in a 32-bit column; keep well under its 2.1 billion limit. */
export const MAX_PROPERTY_AREA_SQFT = 1_000_000_000;
