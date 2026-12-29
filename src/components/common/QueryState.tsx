/** Placeholder while a dataset is loading or after it failed. */
export function QueryState({ error }: { error: unknown }) {
  return (
    <div className="sp-card state-note" role={error ? 'alert' : 'status'}>
      {error ? 'The data could not be loaded. Please try again.' : 'Loading…'}
    </div>
  );
}
