'use client';

import { FormEvent, useEffect, useState } from 'react';

type Drink = {
  idDrink: string; strDrink: string; strCategory: string; strAlcoholic: string;
  strGlass: string; strInstructions: string; strDrinkThumb: string;
  [key: string]: string | null;
};

const API = 'https://www.thecocktaildb.com/api/json/v1/1';
const starters = ['margarita', 'mojito', 'negroni', 'old fashioned', 'espresso martini', 'daiquiri'];

function ingredients(drink: Drink) {
  return Array.from({ length: 15 }, (_, i) => {
    const name = drink[`strIngredient${i + 1}`];
    const measure = drink[`strMeasure${i + 1}`];
    return name ? `${measure ? `${measure.trim()} ` : ''}${name}` : null;
  }).filter(Boolean) as string[];
}

export default function Home() {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [group, setGroup] = useState<Drink[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searched, setSearched] = useState(false);
  const [modal, setModal] = useState<Drink | null>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    Promise.all(starters.map(async (name) => {
      const response = await fetch(`${API}/search.php?s=${encodeURIComponent(name)}`);
      const data = await response.json();
      return (data.drinks ?? []) as Drink[];
    })).then((results) => {
      const unique = new Map<string, Drink>();
      results.flat().forEach((drink) => unique.set(drink.idDrink, drink));
      setDrinks(Array.from(unique.values()));
    }).catch(() => setNotice('The menu could not load. Please try again in a moment.'))
      .finally(() => setLoading(false));
  }, []);

  async function search(event: FormEvent) {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    setLoading(true); setSearched(true); setNotice('');
    try {
      const response = await fetch(`${API}/search.php?s=${encodeURIComponent(term)}`);
      const data = await response.json();
      setDrinks(data.drinks ?? []);
    } catch { setDrinks([]); setNotice('Search is unavailable right now. Please try again.'); }
    finally { setLoading(false); }
  }

  async function showDetails(drink: Drink) {
    setModal(drink);
    try {
      const response = await fetch(`${API}/lookup.php?i=${drink.idDrink}`);
      const data = await response.json();
      if (data.drinks?.[0]) setModal(data.drinks[0]);
    } catch { /* Card information remains available if lookup fails. */ }
  }

  function addToGroup(drink: Drink) {
    if (group.some((item) => item.idDrink === drink.idDrink)) {
      setNotice(`${drink.strDrink} is already in your tasting flight.`); return;
    }
    if (group.length >= 7) {
      window.alert('Your tasting flight is full. You can add up to 7 drinks.'); return;
    }
    setGroup((items) => [...items, drink]);
    setNotice(`${drink.strDrink} added to your tasting flight.`);
  }

  return <>
    <header className="nav-wrap">
      <nav className="nav shell" aria-label="Main navigation">
        <a className="brand" href="#home" aria-label="Juniper and Rye home"><span className="brand-mark">J<span>·</span>R</span><span className="brand-name">JUNIPER <i>&</i> RYE<small>COCKTAIL HOUSE</small></span></a>
        <div className="nav-links"><a href="#menu">The menu</a><a href="#story">Our story</a><a href="#footer">Visit us</a></div>
        <a className="nav-cta" href="#menu">Explore the menu <span>↗</span></a>
        <a className="mobile-cta" href="#menu">Menu ↗</a>
      </nav>
    </header>

    <main id="home">
      <section className="hero shell" id="story">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> A LITTLE MORE SPIRIT, A LOT MORE SOUL</div>
          <h1>Good things<br/>come <em>stirred.</em></h1>
          <p>Gather round for the classics, the curious, and the cocktails you’ll remember tomorrow.</p>
          <a href="#menu" className="hero-link">Find your next favourite <span>↓</span></a>
          <div className="hero-note"><span className="note-star">✳</span><span>HAND-CRAFTED<br/>WITH INTENTION</span></div>
        </div>
        <div className="hero-art" role="img" aria-label="Illustration of a fresh cocktail with citrus and herbs"><div className="sun-disc"/><div className="art-caption">THE HOUSE<br/>POUR <b>№ 01</b></div><div className="cocktail-glass"><div className="glass-top"><span className="ice ice-one"/><span className="ice ice-two"/><span className="lime"/></div><div className="glass-stem"/><div className="glass-foot"/></div><div className="herb herb-one">✳</div><div className="herb herb-two">✧</div><div className="art-tag">SLOW DOWN.<br/>SIP SOMETHING GOOD.</div><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/></div>
      </section>

      <section className="menu-section" id="menu"><div className="shell">
        <div className="section-head"><div><div className="eyebrow dark-eyebrow"><span className="eyebrow-line"/> FROM OUR BAR, WITH LOVE</div><h2>A drink for <em>every mood.</em></h2><p className="section-sub">A few house favourites and old friends, all in good company.</p></div><div className="menu-stamp"><span>✳</span> MIXED<br/>WITH CARE</div></div>
        <form className="search-row" onSubmit={search}><label className="search-box"><span className="search-icon">⌕</span><input aria-label="Search cocktails" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a cocktail, spirit, or mood…"/><span className="search-hint">PRESS ENTER ↵</span></label><button className="search-button">Search <span>↗</span></button></form>
        {notice && <p className="notice" role="status">{notice}</p>}
        <div className="content-grid"><section className="drink-column" aria-label="Cocktail menu"><div className="list-heading"><span>{searched ? 'SEARCH RESULTS' : 'THE HOUSE FAVOURITES'}</span><span>{loading ? '…' : `${drinks.length.toString().padStart(2, '0')} DRINKS`}</span></div>
          {loading ? <div className="loading-state"><span className="loader"/> Pouring something lovely…</div> : drinks.length ? <div className="drink-grid">{drinks.map((drink, index) => <article className="drink-card" key={drink.idDrink}><div className="drink-image-wrap"><img src={drink.strDrinkThumb} alt={drink.strDrink} className="drink-image"/><span className="card-number">{String(index + 1).padStart(2, '0')}</span><span className="category-pill">{drink.strCategory || drink.strAlcoholic || 'HOUSE POUR'}</span></div><div className="drink-info"><div className="drink-title-row"><h3>{drink.strDrink}</h3><span className="drink-spark">✳</span></div><p>{(drink.strInstructions || 'A beautifully balanced classic, made with care.').slice(0, 115)}{(drink.strInstructions || '').length > 115 ? '…' : ''}</p><div className="card-actions"><button className="detail-button" onClick={() => showDetails(drink)}>Details <span>↗</span></button><button className="add-button" onClick={() => addToGroup(drink)}><span>＋</span> Add to flight</button></div></div></article>)}</div> : <div className="empty-results"><span className="empty-icon">⌕</span><h3>No drinks found.</h3><p>We couldn’t find that one on the menu. Try another cocktail name.</p></div>}
        </section>
        <aside className="flight-panel"><div className="flight-top"><div><div className="eyebrow flight-eyebrow"><span className="eyebrow-line"/> YOUR TASTING FLIGHT</div><h3>Make it a <em>round.</em></h3></div><span className="flight-count">{String(group.length).padStart(2, '0')} <small>/ 07</small></span></div><p className="flight-intro">Pick up to seven drinks and build a little something of your own.</p>{group.length ? <ol className="flight-list">{group.map((drink, index) => <li key={drink.idDrink}><span className="flight-index">{String(index + 1).padStart(2, '0')}</span><img src={drink.strDrinkThumb} alt=""/><span className="flight-name">{drink.strDrink}<small>{drink.strCategory || drink.strAlcoholic}</small></span><button aria-label={`Remove ${drink.strDrink}`} onClick={() => setGroup((items) => items.filter((item) => item.idDrink !== drink.idDrink))}>×</button></li>)}</ol> : <div className="flight-empty"><span className="empty-glass">◯</span><span>Your first pour goes here.</span><small>Tap “Add to flight” on any drink.</small></div>}<div className="flight-bottom"><span>CURATED BY YOU</span><span>✳</span></div></aside></div>
      </div></section>
    </main>
    <footer className="footer" id="footer"><div className="shell footer-main"><a className="brand footer-brand" href="#home"><span className="brand-mark">J<span>·</span>R</span><span className="brand-name">JUNIPER <i>&</i> RYE<small>COCKTAIL HOUSE</small></span></a><p>For the love of a good pour<br/>and even better company.</p><div className="footer-address"><span>COME ON IN</span><b>42 Orchard Lane, Old Town</b><small>Every day · 4pm till late</small></div><a className="back-top" href="#home">BACK TO TOP ↑</a></div><div className="shell footer-legal"><span>© 2024 JUNIPER & RYE</span><span>MADE FOR SLOW EVENINGS & GOOD COMPANY</span><span>DRINK THOUGHTFULLY. ALWAYS.</span></div></footer>
    {modal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={() => setModal(null)} aria-label="Close details">×</button><div className="modal-image"><img src={modal.strDrinkThumb} alt={modal.strDrink}/></div><div className="modal-content"><div className="eyebrow dark-eyebrow"><span className="eyebrow-line"/> THE GOOD STUFF</div><h2 id="modal-title">{modal.strDrink}</h2><p className="modal-kicker">{modal.strCategory || 'Cocktail'} · {modal.strAlcoholic || 'House pour'} · {modal.strGlass || 'Your favourite glass'}</p><h3>What goes in</h3><ul className="ingredient-list">{ingredients(modal).map((item) => <li key={item}>{item}</li>)}</ul><h3>How to make it</h3><p className="modal-instructions">{modal.strInstructions || 'Mix with care, serve with a smile.'}</p><button className="search-button modal-add" onClick={() => { addToGroup(modal); setModal(null); }}>Add to your flight <span>↗</span></button></div></section></div>}
  </>;
}
