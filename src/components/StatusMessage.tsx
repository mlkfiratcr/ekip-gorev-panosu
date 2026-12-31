import type { ReactNode } from 'react';
import styles from './StatusMessage.module.css';

interface Props {
  title: string;
  children: ReactNode;
  action?: { label: string; onClick: () => void };
}

/** Panonun yerine geçen tam alan mesajı: hata ve boş sonuç. */
export function StatusMessage({ title, children, action }: Props) {
  return (
    <div className={styles.message} role="alert">
      <h2>{title}</h2>
      <p>{children}</p>
      {action && (
        <button type="button" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
