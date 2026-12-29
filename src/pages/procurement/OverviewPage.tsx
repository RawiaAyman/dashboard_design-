import { useNavigate } from 'react-router';
import { SpButton } from '../../components/common/Button';

export default function OverviewPage() {
  const navigate = useNavigate();
  return (
    <section className="stack-4" aria-label="Spare Parts Overview">
      <div className="sp-card overview-card">
        <div className="overview-row">
          <div>
            <h2 className="overview-title">Executive Procurement Overview</h2>
            <p className="overview-text">High-level summary of Spare Parts requisitions, fulfillment rates, and vendor spend distribution.</p>
          </div>
          <div className="gap-row">
            <SpButton onClick={() => navigate('/procurement/details')}>Open Details Table</SpButton>
            <SpButton primary onClick={() => navigate('/procurement/vendor-material')}>Explore Vendor &amp; Material</SpButton>
          </div>
        </div>
      </div>
    </section>
  );
}
