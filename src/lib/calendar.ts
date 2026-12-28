// Months are zero-based, as in Date. Weeks run from Monday to Sunday.
export function monthWeeks(year: number, month: number) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: Math.ceil((offset + days) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, column) => {
      const day = week * 7 + column + 1 - offset;
      return day >= 1 && day <= days ? day : null;
    }),
  );
}
