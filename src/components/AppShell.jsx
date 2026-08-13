'use client';

import Header from './Header';
import ChatPanel from './ChatPanel';
import { ViewProjectModal, EditProjectModal, SettingsModal } from './ProjectModals';
import styles from './AppShell.module.scss';

export default function AppShell({ children, pageTitle, showChat = false }) {
  return (
    <div className={styles.shell}>
      <Header pageTitle={pageTitle} />

      <div className={styles.body}>
        <main className={styles.main}>{children}</main>
        {showChat && <ChatPanel />}
      </div>

      <ViewProjectModal />
      <EditProjectModal />
      <SettingsModal />
    </div>
  );
}
