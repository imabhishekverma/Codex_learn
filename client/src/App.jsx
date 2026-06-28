import { useEffect, useMemo, useState } from 'react';
import { apiRequest, money, setToken } from './api.js';
import Header from './components/Header.jsx';
import AuthPanel from './components/AuthPanel.jsx';
import GameCard from './components/GameCard.jsx';
import GameDetail from './components/GameDetail.jsx';
import CartPanel from './components/CartPanel.jsx';
import OrdersPanel from './components/OrdersPanel.jsx';

function genreSlug(genre) {
  return genre.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function gameSlug(game) {
  return `${game.id}-${genreSlug(game.title)}`;
}

function viewFromHash() {
  if (typeof window === 'undefined') return { genreSlug: '', gameId: null };
  const hash = window.location.hash.replace('#', '');
  if (hash.startsWith('genre-')) return { genreSlug: hash.replace('genre-', ''), gameId: null };
  if (hash.startsWith('game-')) {
    const gameId = Number(hash.match(/^game-(\d+)/)?.[1]);
    return { genreSlug: '', gameId: Number.isInteger(gameId) ? gameId : null };
  }
  return { genreSlug: '', gameId: null };
}

function savedTheme() {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('gameshelf-theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const initialView = viewFromHash();
  const [games, setGames] = useState([]);
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState({ items: [], totalCents: 0, count: 0 });
  const [orders, setOrders] = useState([]);
  const [authMode, setAuthMode] = useState('login');
  const [showAuth, setShowAuth] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [activeGenreSlug, setActiveGenreSlug] = useState(initialView.genreSlug);
  const [activeGameId, setActiveGameId] = useState(initialView.gameId);
  const [theme, setTheme] = useState(savedTheme);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('gameshelf-theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleLocationChange = () => {
      const nextView = viewFromHash();
      setActiveGenreSlug(nextView.genreSlug);
      setActiveGameId(nextView.gameId);
    };
    window.addEventListener('hashchange', handleLocationChange);
    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('hashchange', handleLocationChange);
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  useEffect(() => {
    if (!activeGameId) return;
    window.setTimeout(() => {
      document.getElementById('game-detail')?.scrollIntoView({ block: 'start' });
    }, 0);
  }, [activeGameId]);

  useEffect(() => {
    if (activeGameId && games.length > 0 && !games.some((game) => game.id === activeGameId)) {
      setActiveGameId(null);
      window.history.replaceState(null, '', '#catalog');
      setNotice('Game details are no longer available.');
    }
  }, [activeGameId, games]);

  const featured = useMemo(() => games.slice(0, 3), [games]);
  const genres = useMemo(
    () => [...new Set(games.map((game) => game.genre))].sort((left, right) => left.localeCompare(right)),
    [games]
  );
  const activeGenre = useMemo(
    () => genres.find((genre) => genreSlug(genre) === activeGenreSlug) || '',
    [activeGenreSlug, genres]
  );
  const visibleGames = useMemo(
    () => activeGenre ? games.filter((game) => genreSlug(game.genre) === activeGenreSlug) : games,
    [activeGenre, activeGenreSlug, games]
  );
  const rankedVisibleCount = useMemo(
    () => visibleGames.filter((game) => game.popularityRank > 0).length,
    [visibleGames]
  );
  const selectedGame = useMemo(
    () => games.find((game) => game.id === activeGameId) || null,
    [activeGameId, games]
  );

  function selectGenre(genre) {
    const nextSlug = genre ? genreSlug(genre) : '';
    const nextHash = nextSlug ? `#genre-${nextSlug}` : '#catalog';
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    setActiveGenreSlug(nextSlug);
    setActiveGameId(null);
    window.setTimeout(() => {
      document.getElementById('catalog-view')?.scrollIntoView({ block: 'start' });
    }, 0);
  }

  function selectGame(game) {
    const nextHash = `#game-${gameSlug(game)}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    setActiveGenreSlug('');
    setActiveGameId(game.id);
  }

  async function loadInitialData() {
    const gameData = await apiRequest('/games');
    setGames(gameData.games);

    const me = await apiRequest('/me');
    setUser(me.user);
    if (me.user) await loadPrivateData();
  }

  async function loadPrivateData() {
    const [cartData, orderData] = await Promise.all([
      apiRequest('/cart'),
      apiRequest('/orders')
    ]);
    setCart(cartData);
    setOrders(orderData.orders);
  }

  async function handleAuth(values) {
    setBusy(true);
    try {
      const data = await apiRequest(`/auth/${authMode}`, {
        method: 'POST',
        body: JSON.stringify(values)
      });
      setToken(data.token);
      setUser(data.user);
      setShowAuth(false);
      setNotice(`Signed in as ${data.user.username}.`);
      await loadPrivateData();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Clearing local state is enough even if the session is already gone.
    }
    setToken('');
    setUser(null);
    setCart({ items: [], totalCents: 0, count: 0 });
    setOrders([]);
    setNotice('Signed out.');
  }

  async function addToCart(gameId) {
    if (!user) {
      setAuthMode('login');
      setShowAuth(true);
      setNotice('Log in or register to add games to your cart.');
      return;
    }

    setBusy(true);
    try {
      const data = await apiRequest('/cart', {
        method: 'POST',
        body: JSON.stringify({ gameId })
      });
      setCart(data);
      setNotice('Added to cart.');
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateQuantity(gameId, quantity) {
    setBusy(true);
    try {
      const data = await apiRequest(`/cart/${gameId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity })
      });
      setCart(data);
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeFromCart(gameId) {
    setBusy(true);
    try {
      const data = await apiRequest(`/cart/${gameId}`, { method: 'DELETE' });
      setCart(data);
      setNotice('Item removed.');
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function checkout() {
    setBusy(true);
    try {
      await apiRequest('/orders/checkout', { method: 'POST' });
      const [cartData, orderData] = await Promise.all([
        apiRequest('/cart'),
        apiRequest('/orders')
      ]);
      setCart(cartData);
      setOrders(orderData.orders);
      setNotice('Purchase complete.');
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <Header
        cartCount={cart.count}
        user={user}
        genres={genres}
        activeGenreSlug={activeGenreSlug}
        theme={theme}
        onGenreSelect={selectGenre}
        onThemeToggle={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
        onLogin={() => {
          setAuthMode('login');
          setShowAuth(true);
        }}
        onRegister={() => {
          setAuthMode('register');
          setShowAuth(true);
        }}
        onLogout={logout}
      />

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow">Starter Marketplace</p>
            <h1>GameShelf</h1>
            <p>
              Browse 2026 popular picks across action, racing, horror, RPG,
              shooter, sports, simulation, strategy, adventure, and fighting games.
            </p>
            <div className="hero-actions">
              <a href="#catalog" className="primary-link">Browse catalog</a>
              <span>{genres.length} genres / {games.length} games available</span>
            </div>
          </div>
          <div className="hero-strip" aria-label="Featured games">
            {featured.map((game) => (
              <img key={game.id} src={game.imageUrl} alt={`${game.title} cover`} />
            ))}
          </div>
        </section>

        {notice && (
          <button className="notice" onClick={() => setNotice('')}>
            {notice}
          </button>
        )}

        {selectedGame && (
          <GameDetail
            game={selectedGame}
            busy={busy}
            money={money}
            onAdd={() => addToCart(selectedGame.id)}
            onBack={() => selectGenre(selectedGame.genre)}
          />
        )}

        <section className="store-layout" id="catalog">
          <div className="catalog-area" id="catalog-view">
            <div className="genre-page">
              <p className="eyebrow">{activeGenre ? 'Genre page' : 'All genres'}</p>
              <h2>{activeGenre ? `${activeGenre} Games` : 'Browse Every Genre'}</h2>
              <p>
                {activeGenre
                  ? `Explore ${rankedVisibleCount} ranked ${activeGenre.toLowerCase()} release${rankedVisibleCount === 1 ? '' : 's'} with generated cover art, download totals, and platform requirements.`
                  : 'Choose a genre from the header or compare the full 2026 marketplace catalog.'}
              </p>
            </div>

            <div className="section-heading">
              <div>
                <p className="eyebrow">Catalog</p>
                <h2>{activeGenre ? `${activeGenre} Catalog` : 'Available Games'}</h2>
              </div>
              <span>{user ? `Buying as ${user.username}` : 'Guest browsing'}</span>
            </div>

            <div className="game-grid">
              {visibleGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  busy={busy}
                  detailHref={`#game-${gameSlug(game)}`}
                  onOpen={() => selectGame(game)}
                  onAdd={() => addToCart(game.id)}
                />
              ))}
            </div>
          </div>

          <aside className="side-stack">
            {showAuth && (
              <AuthPanel
                mode={authMode}
                busy={busy}
                onModeChange={setAuthMode}
                onSubmit={handleAuth}
                onClose={() => setShowAuth(false)}
              />
            )}

            <CartPanel
              cart={cart}
              busy={busy}
              money={money}
              onUpdate={updateQuantity}
              onRemove={removeFromCart}
              onCheckout={checkout}
              onRequireAuth={() => {
                setAuthMode('login');
                setShowAuth(true);
              }}
              user={user}
            />

            <OrdersPanel orders={orders} money={money} />
          </aside>
        </section>
      </main>
    </div>
  );
}
