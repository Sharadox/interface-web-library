"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { ActionMenu } from "@sharadox/interface-web-library/action-menu";
import { Tabs } from "@sharadox/interface-web-library/tabs";
import { classNames } from "@sharadox/web-library/class-name";
import { ButtonGroup } from "@sharadox/interface-web-library/button-group";
import styles from "./index.module.scss";
import type { DetailPanelProperties } from "@sharadox/interface-web-library/detail-panel/type";

/**
 * The detail of one thing (a job, a client): a link back to its list, its kind and name, what it is, its state and a
 * line about it, the actions used most always in sight and every other in a More menu, then its parts as tabs. Deep
 * detail is one click away and hidden until wanted; every tab stays drawn (only the chosen one shows), so what is
 * typed or open in one stays. The chosen tab is in the address (`#tasks`): a link or a reload opens it.
 *
 * @example
 * <DetailPanel eyebrow="Job" title="2026/1" status={<StatusBadge tone="accent">In Progress</StatusBadge>}
 *   actions={<Button>Send Quotation</Button>} more={{ label: "More for Job 2026/1", items }}
 *   tabsLabel="Job 2026/1" tabs={[{ value: "overview", label: "Overview", panel: <Overview /> }]} />
 */
export function DetailPanel({
  eyebrow,
  title,
  description,
  status,
  meta,
  back,
  actions,
  more,
  tabsLabel,
  tabs,
  defaultValue,
  onChange,
  hash = true,
  className,
}: DetailPanelProperties) {
  const [chosen, setChosen] = useState(defaultValue ?? tabs[0]?.value);
  useEffect(() => {
    if (!hash) return;
    const follow = () => {
      const named = window.location.hash.slice(1);
      if (tabs.some((tab) => tab.value === named)) setChosen(named);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [hash, tabs]);
  const choose = (value: string) => {
    setChosen(value);
    if (hash) window.history.replaceState(window.history.state, "", `#${value}`);
    onChange?.(value);
  };
  return (
    <article className={classNames(styles.panel, className)}>
      <header className={styles.header}>
        {back && (
          <Link href={back.href} className={styles.back}>
            <Icon name="chevron-start" />
            {back.label}
          </Link>
        )}
        <div className={styles.top}>
          <div className={styles.heading}>
            <h1 className={styles.title}>
              {eyebrow && <span className={styles.eyebrow}>{eyebrow} </span>}
              {title}
            </h1>
            {(status || meta) && (
              <div className={styles.meta}>
                {status}
                {meta}
              </div>
            )}
            {description && <p className={styles.description}>{description}</p>}
          </div>
          {(actions || more) && (
            <ButtonGroup wrap className={styles.actions}>
              {actions}
              {more && <ActionMenu label={more.label} items={more.items} />}
            </ButtonGroup>
          )}
        </div>
      </header>
      <Tabs label={tabsLabel} tabs={tabs} value={chosen} onChange={choose} keepMounted />
    </article>
  );
}
