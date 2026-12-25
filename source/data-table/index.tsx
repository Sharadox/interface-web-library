"use client";
import Link from "next/link";
import { useState, type MouseEvent, type ReactNode } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { Select } from "@sharadox/interface-web-library/select";
import { SkeletonValue } from "@sharadox/interface-web-library/skeleton-value";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { DataTableProperties, DataTableSort } from "@sharadox/interface-web-library/data-table/type";

/** What a click on a row's own controls is: it does that control's thing, never opens the row. */
const CONTROLS = "a, button, input, select, textarea, [role=menu]";

/**
 * A table of things: sortable headers (a click or Enter; `aria-sort` says how), on the client with each column's
 * `compare` or on the server through `onSortChange`; row actions; rows that open (`onRowSelect`) or link
 * (`rowHref`); skeleton rows while a page is on its way and the next page's mark at the end (with `usePagedList`);
 * and what to show when there is nothing. Wider than its place, it scrolls sideways on its own; narrower than
 * 720 px, it is a list of cards instead (the primary column as each card's heading, the others as lines, the
 * actions centered on the card's height), with a sort select. `density="compact"` makes the rows shorter. Only one of the two is ever shown, or read aloud.
 *
 * @example
 * const { items, loading, sentinel } = usePagedList(page, readJobPage, (job) => job.id);
 * <DataTable caption="Jobs" columns={columns} rows={items} identify={(job) => job.id} words={words} loading={loading} sentinel={sentinel} empty={<EmptyState title="No Jobs Yet" />} />
 */
export function DataTable<Row>({
  caption,
  columns,
  rows,
  identify,
  words,
  primary = columns[0]!.key,
  sort,
  onSortChange,
  actions,
  onRowSelect,
  rowHref,
  loading,
  loadingRows = 3,
  sentinel,
  empty,
  density = "comfortable",
  className,
}: DataTableProperties<Row>) {
  const [own, setOwn] = useState<DataTableSort | null>(null);
  const controlled = sort !== undefined;
  const order = controlled ? sort : own;
  const setOrder = (next: DataTableSort) => {
    setOwn(next);
    onSortChange?.(next);
  };
  const sortColumn = order && columns.find((column) => column.key === order.key);
  const shown =
    !controlled && rows && sortColumn?.compare
      ? rows.toSorted(
          (first, second) => sortColumn.compare!(first, second) * (order!.direction === "ascending" ? 1 : -1),
        )
      : rows;
  const skeletons = rows === undefined || loading ? loadingRows : 0;
  const primaryColumn = columns.find((column) => column.key === primary)!;
  const others = columns.filter((column) => column !== primaryColumn);
  const sortable = columns.filter((column) => column.sortable);

  if (shown?.length === 0 && !loading)
    return (
      <div className={classNames(styles.table, className)} data-density={density}>
        {empty}
      </div>
    );

  /** The primary cell: a link, a button that opens the row, or the cell as it is. */
  const primaryCell = (row: Row): ReactNode => {
    const content = primaryColumn.cell(row);
    if (rowHref) {
      const href = rowHref(row);
      return (
        // A stored file (`/file/…`, file-web-library's convention) answers with a redirect to storage that a prefetch
        // can't follow (CORS): its row never prefetches it. (This library sits below file-web-library, so it can't
        // import `isFileAddress`.)
        <Link href={href} className={styles.open} {...(href.startsWith("/file/") ? { prefetch: false } : {})}>
          {content}
        </Link>
      );
    }
    if (onRowSelect)
      return (
        <button type="button" className={styles.open} onClick={() => onRowSelect(row)}>
          {content}
        </button>
      );
    return content;
  };
  const rowClick = (row: Row) => (event: MouseEvent) => {
    if (!(event.target as Element).closest(CONTROLS)) onRowSelect!(row);
  };
  const status = skeletons > 0 && <span role="status" aria-label={words.loading} className={styles.hidden} />;
  const range = Array.from({ length: skeletons }, (_, index) => index);

  return (
    <div className={classNames(styles.table, className)} data-density={density}>
      <div className={styles.wide}>
        <div className={styles.scroll}>
          <table className={styles.grid} aria-busy={skeletons > 0 || undefined}>
            <caption className={styles.hidden}>{caption}</caption>
            <thead>
              <tr>
                {columns.map((column) => {
                  const direction = order?.key === column.key ? order.direction : undefined;
                  return (
                    <th
                      key={column.key}
                      scope="col"
                      data-align={column.align ?? "start"}
                      data-wrap={column.wrap || undefined}
                      style={column.width ? { width: column.width } : undefined}
                      aria-sort={column.sortable ? (direction ?? "none") : undefined}
                    >
                      {column.sortable ? (
                        <button
                          type="button"
                          className={styles.sort}
                          onClick={() =>
                            setOrder({
                              key: column.key,
                              direction: direction === "ascending" ? "descending" : "ascending",
                            })
                          }
                        >
                          {column.label}
                          <Icon
                            name={
                              direction === "ascending"
                                ? "arrow-up"
                                : direction === "descending"
                                  ? "arrow-down"
                                  : "sort"
                            }
                            className={classNames(styles.sortIcon, direction && styles.sorted)}
                          />
                        </button>
                      ) : (
                        column.label
                      )}
                    </th>
                  );
                })}
                {actions && (
                  <th scope="col" data-align="end">
                    {words.actions}
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {shown?.map((row) => (
                <tr
                  key={identify(row)}
                  className={onRowSelect ? styles.selectable : undefined}
                  onClick={onRowSelect ? rowClick(row) : undefined}
                >
                  {columns.map((column) => (
                    <td key={column.key} data-align={column.align ?? "start"} data-wrap={column.wrap || undefined}>
                      {column === primaryColumn ? primaryCell(row) : column.cell(row)}
                    </td>
                  ))}
                  {actions && (
                    <td data-align="end">
                      <span className={styles.actions}>{actions(row)}</span>
                    </td>
                  )}
                </tr>
              ))}
              {range.map((index) => (
                <tr key={`skeleton-${index}`} aria-hidden="true">
                  {columns.map((column) => (
                    <td key={column.key} data-align={column.align ?? "start"}>
                      <SkeletonValue width={column === primaryColumn ? "10ch" : "7ch"} />
                    </td>
                  ))}
                  {actions && <td />}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {status}
      </div>
      <div className={styles.narrow}>
        {sortable.length > 0 && (
          <Select
            className={styles.sortSelect}
            label={words.sortBy}
            placeholder={words.sortBy}
            value={order ? `${order.key}:${order.direction}` : ""}
            onChange={(value) => {
              const [key, direction] = value.split(":") as [string, DataTableSort["direction"]];
              setOrder({ key, direction });
            }}
            options={sortable.flatMap((column) =>
              (["ascending", "descending"] as const).map((direction) => ({
                value: `${column.key}:${direction}`,
                label: `${column.label}, ${words[direction]}`,
              })),
            )}
          />
        )}
        <ul aria-label={caption} className={styles.cards}>
          {shown?.map((row) => (
            <li key={identify(row)} className={styles.card}>
              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{primaryCell(row)}</h3>
                <dl className={styles.lines}>
                  {others.map((column) => (
                    <div key={column.key} className={styles.line}>
                      <dt>{column.label}</dt>
                      <dd>{column.cell(row)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              {actions && <div className={styles.actions}>{actions(row)}</div>}
            </li>
          ))}
          {range.map((index) => (
            <li key={`skeleton-${index}`} className={styles.card} aria-hidden="true">
              <div className={styles.cardBody}>
                <SkeletonValue width="12ch" />
                <SkeletonValue width="20ch" />
              </div>
            </li>
          ))}
        </ul>
        {status}
      </div>
      {sentinel}
    </div>
  );
}
