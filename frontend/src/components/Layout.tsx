import { Link, NavLink, Outlet } from 'react-router'
import caioLogo from '../assets/caio-logo.png'

export function Layout() {
  return (
    <>
      <header className="header">
        <div className="header__content">
          <Link to="/" className="brand">
            <span className="brand__logo">D+</span>
            <span>
              Ideias
              <small className="brand__subtitle">Gestão da Qualidade</small>
            </span>
          </Link>

          <nav className="nav">
            <NavLink to="/" end className="nav__link">
              Ideias
            </NavLink>
            <NavLink to="/ideas/new" className="button button--accent">
              + Nova ideia
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer__content">
          <img src={caioLogo} alt="Caio" className="footer__logo" />
          <p>D+Ideias · Programa de melhoria contínua · Gestão da Qualidade</p>
        </div>
      </footer>
    </>
  )
}
