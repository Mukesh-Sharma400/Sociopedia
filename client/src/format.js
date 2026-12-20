const relative = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
  style: "narrow",
});
const UNITS = [
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];

/* "5 min. ago" for the last week, a date before that */
export const timeAgo = (value) => {
  const date = new Date(value);
  const seconds = (Date.now() - date) / 1000;
  if (seconds < 60) return "just now";
  if (seconds > 7 * 86400) {
    return date.toLocaleDateString("en", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
  const [unit, size] = UNITS.find(([, length]) => seconds >= length);
  return relative.format(-Math.floor(seconds / size), unit);
};

export const fullName = ({ firstName, lastName }) => `${firstName} ${lastName}`;

export const plural = (count, word) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;
