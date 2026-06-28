import { money } from '../api.js';

function formatDownloads(downloads) {
  return new Intl.NumberFormat('en-US', { notation: 'compact' }).format(downloads);
}

export default function GameCard({ game, busy, detailHref, onOpen, onAdd }) {
  const rankLabel = game.popularityRank ? `#${game.popularityRank} ${game.genre}` : game.genre;

  return (
    <article className="game-card">
      <a
        className="game-cover-link"
        href={detailHref}
        onClick={(event) => {
          event.preventDefault();
          onOpen();
        }}
      >
        <img src={game.imageUrl} alt={`${game.title} cover`} />
      </a>
      <div className="game-content">
        <div className="game-meta">
          <span>{rankLabel}</span>
          <span>{game.rating.toFixed(1)} / 5</span>
        </div>
        <h3>
          <a
            href={detailHref}
            onClick={(event) => {
              event.preventDefault();
              onOpen();
            }}
          >
            {game.title}
          </a>
        </h3>
        <p className="studio">{game.studio}</p>
        <p>{game.description}</p>
        <div className="game-details" aria-label={`${game.title} platform details`}>
          <div className="download-stat">
            <span>Downloads</span>
            <strong>{formatDownloads(game.downloads)}</strong>
          </div>
          <div>
            <span>Platforms</span>
            <p>{game.platforms}</p>
          </div>
          <div>
            <span>PC minimum</span>
            <p>{game.pcMinimum}</p>
          </div>
          <div>
            <span>PC recommended</span>
            <p>{game.pcRecommended}</p>
          </div>
          <div>
            <span>PlayStation</span>
            <p>{game.playstationRequirements}</p>
          </div>
        </div>
      </div>
      <div className="game-footer">
        <strong>{money(game.priceCents)}</strong>
        <a
          className="details-link"
          href={detailHref}
          onClick={(event) => {
            event.preventDefault();
            onOpen();
          }}
        >
          Details
        </a>
        <button disabled={busy} onClick={onAdd}>Add to cart</button>
      </div>
    </article>
  );
}
