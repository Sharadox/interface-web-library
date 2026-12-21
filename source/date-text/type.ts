/** How a language writes a date in numbers: the order of its parts and what separates them. */
export interface DateTextPattern {
  order: ("day" | "month" | "year")[];
  separator: string;
}
