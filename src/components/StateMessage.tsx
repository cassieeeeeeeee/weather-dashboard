import styles from './StateMessage.module.css';

interface StateMessageProps {
  title: string;
  detail?: string;
  icon?: string;
  spinner?: boolean;
  tone?: 'neutral' | 'error';
  actionLabel?: string;
  onAction?: () => void;
}

/** Shared presentation for loading / error / empty states. */
export function StateMessage({
  title,
  detail,
  icon,
  spinner = false,
  tone = 'neutral',
  actionLabel,
  onAction,
}: StateMessageProps) {
  return (
    <div
      className={`${styles.wrap} ${tone === 'error' ? styles.error : ''}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {spinner ? (
        <div className={styles.spinner} aria-hidden="true" />
      ) : icon ? (
        <div className={styles.icon} aria-hidden="true">
          {icon}
        </div>
      ) : null}

      <p className={styles.title}>{title}</p>
      {detail && <p className={styles.detail}>{detail}</p>}

      {actionLabel && onAction && (
        <button type="button" className={styles.action} onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
