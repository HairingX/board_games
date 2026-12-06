/*
 * A person's birthday, kept on the phone as a day such as "2018-04-23". No game suggests a level
 * from it, as the owner decided ("Jeg synes ikke vi skal ligge for meget i alderen"): every new
 * player's level is chosen by hand, with each level's guidance as the only guide.
 */

/** Whether the value is a day of a birthday as the form gives it: "2018-04-23". */
export function isBirthday(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number) as [number, number, number];
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day;
}
