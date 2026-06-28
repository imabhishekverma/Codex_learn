function genreSlug(genre) {
  return genre.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function Header({
  cartCount,
  user,
  genres,
  activeGenreSlug,
  theme,
  onGenreSelect,
  onThemeToggle,
  onLogin,
  onRegister,
  onLogout
}) {
  return (
    <header className="site-header">
      <a href="#" className="brand">
        <span className="brand-mark">GS</span>
        <span>GameShelf</span>
      </a>

      <nav className="genre-nav" aria-label="Game genres">
        <a
          href="#catalog"
          className={!activeGenreSlug ? 'active' : ''}
          onClick={(event) => {
            event.preventDefault();
            onGenreSelect('');
          }}
        >
          All
        </a>
        {genres.map((genre) => {
          const slug = genreSlug(genre);
          return (
            <a
              key={genre}
              href={`#genre-${slug}`}
              className={activeGenreSlug === slug ? 'active' : ''}
              onClick={(event) => {
                event.preventDefault();
                onGenreSelect(genre);
              }}
            >
              {genre}
            </a>
          );
        })}
      </nav>

      <nav className="header-actions" aria-label="Account actions">
        <a href="#catalog">Catalog</a>
        <button className="theme-toggle" onClick={onThemeToggle}>
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
        <span className="cart-pill">Cart {cartCount}</span>
        {user ? (
          <>
            <span className="user-pill">{user.username}</span>
            <button onClick={onLogout}>Logout</button>
          </>
        ) : (
          <>
            <button onClick={onLogin}>Login</button>
            <button className="dark-button" onClick={onRegister}>Register</button>
          </>
        )}
      </nav>
    </header>
  );
}
