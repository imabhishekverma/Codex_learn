function formatDownloads(downloads) {
  return new Intl.NumberFormat('en-US', { notation: 'compact' }).format(downloads);
}

export default function GameDetail({ game, busy, money, onAdd, onBack }) {
  const rankLabel = game.popularityRank ? `#${game.popularityRank} in ${game.genre}` : game.genre;
  const facts = [
    ['Genre', game.genre],
    ['Rank', rankLabel],
    ['Rating', `${game.rating.toFixed(1)} / 5`],
    ['Downloads', formatDownloads(game.downloads)],
    ['Platforms', game.platforms],
    ['Price', money(game.priceCents)]
  ];
  const requirements = [
    ['PC minimum', game.pcMinimum],
    ['PC recommended', game.pcRecommended],
    ['PlayStation', game.playstationRequirements]
  ];

  return (
    <section className="game-detail-page" id="game-detail" aria-label={`${game.title} details`}>
      <div className="detail-media">
        <img src={game.imageUrl} alt={`${game.title} game artwork`} />
      </div>

      <div className="detail-copy">
        <button className="text-link-button" onClick={onBack}>
          Back to {game.genre}
        </button>
        <p className="eyebrow">{rankLabel}</p>
        <h2>{game.title}</h2>
        <p className="studio">{game.studio}</p>
        <p className="detail-description">{game.description}</p>

        <div className="detail-actions">
          <button className="dark-button" disabled={busy} onClick={onAdd}>
            Add to cart
          </button>
          <strong>{money(game.priceCents)}</strong>
        </div>

        <dl className="detail-facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <div className="detail-requirements">
          {requirements.map(([label, value]) => (
            <section key={label}>
              <h3>{label}</h3>
              <p>{value}</p>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
