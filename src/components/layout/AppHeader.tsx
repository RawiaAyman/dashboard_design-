import ButtonBase from '@mui/material/ButtonBase';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'react-router';
import { LOGO_SRC } from '../../data/config/branding';
import { useCurrentUser } from '../../hooks/queries';
import { Icon } from '../common/Icon';
import { useToast } from '../common/Toast';

export function AppHeader() {
  const { data: user } = useCurrentUser();
  const { pathname } = useLocation();
  const client = useQueryClient();
  const toast = useToast();

  const refresh = () => {
    void client.invalidateQueries();
    toast(pathname.startsWith('/quality-control') ? 'QC data is loaded from the Production Analysis workbook.' : 'Procurement data synchronized.');
  };

  return (
    <header className="app-header">
      <div className="brand">
        <img className="brand-logo" src={LOGO_SRC} alt="Company logo" />
        <span className="brand-divider" aria-hidden="true" />
        <p className="brand-name" aria-label="Reliance Hub">
          <span>Reliance</span>
          <span>Hub</span>
        </p>
      </div>
      <div className="header-actions">
        <ButtonBase className="icon-btn" aria-label="Refresh data" title="Refresh data" onClick={refresh}>
          <Icon name="refresh" />
        </ButtonBase>
        <ButtonBase className="icon-btn" aria-label="Settings" title="Settings">
          <Icon name="settings" />
        </ButtonBase>
        <span className="header-divider" aria-hidden="true" />
        <div className="user">
          <span className="user-welcome">
            Welcome, <strong>{user?.firstName}</strong>
          </span>
          <span className="user-avatar">{user?.firstName.charAt(0)}</span>
          <Icon name="chevronDown" className="user-caret" />
        </div>
      </div>
    </header>
  );
}
