export default function JobListSkeleton() {
  return (
    <>
      <div className="card card-body shadow-sm mb-4 placeholder-glow">
        <span className="placeholder col-12 py-3 rounded" />
      </div>
      {[1, 2, 3].map((i) => (
        <div key={i} className="card mb-3 shadow-sm">
          <div className="card-body placeholder-glow">
            <span className="placeholder col-6 mb-2" /><br />
            <span className="placeholder col-4 mb-2" /><br />
            <span className="placeholder col-3" />
          </div>
        </div>
      ))}
    </>
  );
}