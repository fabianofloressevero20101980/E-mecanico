import { useState, type ReactNode } from 'react'
import {
  LayoutDashboard,
  Truck as TruckIcon,
  Box,
  Activity,
  History,
  FlaskConical,
  ClipboardCheck,
  Wrench,
  Boxes,
  BookOpen,
  Search,
  Sun,
  Moon,
  ChevronDown,
  HardDrive,
  Ellipsis,
  X,
  CircleHelp,
  Globe2,
} from 'lucide-react'
import type { Truck } from '../catalog'
import { asset } from '../catalog'
import { useLocal, type Page } from '../store'
import { useText, locales, type Language } from './locale'
const menu = {
  home: LayoutDashboard,
  garage: TruckIcon,
  check: ClipboardCheck,
  orders: Wrench,
  explore: Box,
  diagnosis: Activity,
  records: History,
  bench: FlaskConical,
  trial: BookOpen,
  models: Boxes,
}
const groups = {
  group: ['home', 'garage', 'check', 'orders'],
  tools: ['explore', 'diagnosis', 'records'],
  training: ['bench', 'trial', 'models'],
} as const
export function Shell({
  page,
  to,
  truck,
  look,
  help,
  language,
  children,
}: {
  page: Page
  to: (p: Page) => void
  truck: Truck
  look: () => void
  help: () => void
  language: (v: Language) => void
  children: ReactNode
}) {
  const { t, lang } = useText()
  const [dark, toggle] = useLocal('dark', true)
  const [more, setMore] = useState(false)
  const go = (dest: Page) => {
    setMore(false)
    to(dest)
  }
  function link(p: Page) {
    const Icon = menu[p]
    return (
      <button key={p} aria-current={page === p ? 'page' : undefined} onClick={() => go(p)}>
        <Icon />
        {t(p)}
      </button>
    )
  }
  const brand = (
    <button className="brand" onClick={() => go('home')}>
      <img src={asset('/marca.svg')} alt="" />
      Eixo<span>3D</span>
      <em>PRO</em>
    </button>
  )
  return (
    <div className={'pro ' + (dark ? 'dark' : 'day')} lang={lang}>
      {more && <button className="veil" aria-label={t('close')} onClick={() => setMore(false)} />}
      <aside className={'rail ' + (more ? 'expanded' : '')}>
        <div className="spread">
          {brand}
          <button className="mobileClose" aria-label={t('close')} onClick={() => setMore(false)}>
            <X />
          </button>
        </div>
        {Object.entries(groups).map(([group, items]) => (
          <div className="menuGroup" key={group}>
            <small>{t(group as keyof typeof groups)}</small>
            {items.map(link)}
          </div>
        ))}
        <div className="railEnd">
          <label className="language">
            <Globe2 />
            <select
              aria-label={t('lang')}
              value={lang}
              onChange={(e) => language(e.target.value as Language)}
            >
              {locales.map((l, i) => (
                <option value={l} key={l}>
                  {['Português', 'Español', 'English'][i]}
                </option>
              ))}
            </select>
          </label>
          <button
            onClick={() => {
              setMore(false)
              help()
            }}
          >
            <CircleHelp />
            {t('install')}
          </button>
        </div>
      </aside>
      <div className="desk">
        <header className="bar">
          <div className="compactBrand">{brand}</div>
          <button className="quickSearch" onClick={look} aria-label={t('search')}>
            <Search />
            <span>{t('search')}</span>
            <kbd>Ctrl K</kbd>
          </button>
          <small className="localFlag">
            <HardDrive />
            {t('local')}
          </small>
          <button className="theme" onClick={() => toggle(!dark)} aria-label={t('theme')}>
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            className="truckSwitch"
            onClick={() => go('garage')}
            aria-label={'Trocar veículo, ' + truck.model}
          >
            <TruckIcon />
            <span>
              <b>{truck.model}</b>
              <small>{truck.origin === 'demo' ? t('demo') : truck.tag || t('real')}</small>
            </span>
            <ChevronDown />
          </button>
        </header>
        {children}
      </div>
      <div className="dock">
        {link('home')}
        {link('explore')}
        {link('check')}
        {link('orders')}
        <button onClick={() => setMore(true)}>
          <Ellipsis />
          {t('menu')}
        </button>
      </div>
    </div>
  )
}
