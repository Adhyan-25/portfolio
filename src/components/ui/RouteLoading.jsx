export default function RouteLoading() {
  return (
    <div className="container project-page__loading">
      <div className="route-loading" role="status">
        <span className="route-loading__track" aria-hidden="true"><span /></span>
        Loading project…
      </div>
    </div>
  );
}
