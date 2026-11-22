export function BackgroundArt() {
  return (
    <div className="background-art" aria-hidden="true">
      <div className="art-grid" />
      <div className="art-composition">
        <span className="art-outline-six">6</span>
        <div className="art-ribbons">
          {Array.from({ length: 6 }, (_, i) => <i key={i} />)}
        </div>
        <div className="art-frame art-frame-one" />
        <div className="art-frame art-frame-two" />
        <div className="art-cross art-cross-one" />
        <div className="art-cross art-cross-two" />
      </div>
    </div>
  );
}