import { useState, useRef, useEffect } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  Users, BookOpen, FileText, ClipboardList,
  LogOut, MessageSquare, BarChart2, UserCheck, Bell, Headset, ShieldCheck,
  ChevronLeft, ChevronRight, ChevronUp, LayoutDashboard, Upload,
} from 'lucide-react'
import Flag from 'react-world-flags'
import { LANGUAGES, getSavedLang, changeLanguage } from '../../lib/googleTranslate'

const navSections = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Users',
    items: [
      { to: '/users',     label: 'Users',       icon: Users },
      { to: '/provision', label: 'Provision',   icon: Upload },
    ],
  },
  {
    label: 'Academic',
    items: [
      { to: '/courses',     label: 'Courses',     icon: BookOpen },
      { to: '/enrollments', label: 'Enrollments', icon: UserCheck },
      { to: '/grades',      label: 'Grades',      icon: BarChart2 },
    ],
  },
  {
    label: 'Content',
    items: [
      { to: '/posts',    label: 'Posts',    icon: FileText },
      { to: '/comments', label: 'Comments', icon: MessageSquare },
      { to: '/forms',    label: 'Forms',    icon: ClipboardList },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/notifications', label: 'Notifications', icon: Bell },
      { to: '/support',       label: 'Support',       icon: Headset },
      { to: '/sessions',      label: 'Sessions',      icon: ShieldCheck },
    ],
  },
]

function getInitials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')
}

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(() =>
    localStorage.getItem('admin-sidebar-collapsed') === 'true'
  )
  const [langOpen, setLangOpen]     = useState(false)
  const [currentLang, setCurrentLang] = useState(getSavedLang)
  const langRef = useRef<HTMLDivElement>(null)

  const activeLang = LANGUAGES.find(l => l.code === currentLang) ?? LANGUAGES[0]

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node))
        setLangOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function handleLangChange(code: string) {
    setCurrentLang(code)
    setLangOpen(false)
    changeLanguage(code)
  }

  function handleLogout() { logout(); navigate('/login') }
  function toggleCollapse() {
    setCollapsed(v => {
      localStorage.setItem('admin-sidebar-collapsed', String(!v))
      return !v
    })
  }
  const initials = getInitials(user?.name || 'A')

  return (
    <div className="flex h-screen overflow-hidden">

      {/* ── Sidebar ───────────────────────────────────────────── */}
      <aside
        className="flex-shrink-0 flex flex-col overflow-hidden"
        style={{
          width: collapsed ? '52px' : '220px',
          transition: 'width 0.18s ease',
          background: '#19191a',
          borderRight: '1px solid #243447',
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center shrink-0"
          style={{
            borderBottom: '1px solid #243447',
            padding: collapsed ? '12px 0' : '12px 16px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: collapsed ? 0 : '10px',
            height: '52px',
          }}
        >
          <div
            className="w-[28px] h-[28px] flex items-center justify-center text-white font-black text-[11px] shrink-0"
            style={{ background: '#0068FF', borderRadius: '6px' }}
          >
            IU
          </div>
          {!collapsed && (
            <div className="overflow-hidden whitespace-nowrap">
              <p className="text-white text-[13px] font-extrabold leading-none tracking-tight">
                {import.meta.env.VITE_APP_NAME}
              </p>
              <p className="text-[9px] mt-0.5 tracking-[0.15em] uppercase font-semibold" style={{ color: '#4d6070' }}>
                Portal
              </p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden" style={{ scrollbarWidth: 'none' }}>
          {navSections.map((section, i) => (
            <div key={section.label} className={i > 0 ? 'mt-3' : ''}>
              {!collapsed && (
                <p
                  className="mb-1 text-[9px] font-bold tracking-[0.16em] uppercase select-none"
                  style={{ color: '#4d6070', padding: '0 12px' }}
                >
                  {section.label}
                </p>
              )}
              {collapsed && i > 0 && (
                <div style={{ height: '1px', background: '#243447', margin: '6px 8px' }} />
              )}
              {section.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={collapsed ? item.label : undefined}
                  className="relative flex items-center transition-all duration-100"
                  style={({ isActive }) => ({
                    padding: collapsed ? '7px 0' : '7px 12px',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    gap: collapsed ? 0 : '10px',
                    background: isActive ? 'rgba(0,104,255,0.12)' : 'transparent',
                  })}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && !collapsed && (
                        <span
                          className="absolute left-0 top-1/2 -translate-y-1/2"
                          style={{ width: '3px', height: '18px', background: '#0068FF' }}
                        />
                      )}
                      {isActive && collapsed && (
                        <span
                          className="absolute left-0 top-0 bottom-0"
                          style={{ width: '3px', background: '#0068FF' }}
                        />
                      )}
                      <item.icon
                        size={14}
                        className="shrink-0"
                        style={{ color: isActive ? '#0068FF' : '#4d6070' }}
                      />
                      {!collapsed && (
                        <span
                          className="text-[12.5px] font-medium leading-none whitespace-nowrap"
                          style={{ color: isActive ? '#0068FF' : '#bfc6cc' }}
                        >
                          {item.label}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={toggleCollapse}
          className="flex items-center justify-center shrink-0 transition-colors"
          style={{ height: '36px', borderTop: '1px solid #243447', color: '#4d6070' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#bfc6cc')}
          onMouseLeave={e => (e.currentTarget.style.color = '#4d6070')}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* User footer */}
        <div
          ref={langRef}
          className="shrink-0 relative"
          style={{
            borderTop: '1px solid #243447',
            padding: collapsed ? '8px 0' : '8px 10px',
          }}
        >
          {/* Language dropdown — opens upward */}
          {langOpen && (
            <div style={{
              position: 'absolute',
              bottom: 'calc(100% + 4px)',
              left: collapsed ? 'calc(100% + 4px)' : '8px',
              zIndex: 100,
              background: '#1e2028',
              border: '1px solid #33485c',
              borderRadius: '8px',
              boxShadow: '0 -4px 20px rgba(0,0,0,0.4)',
              minWidth: '168px',
              maxHeight: '260px',
              overflowY: 'auto',
              padding: '4px',
            }}>
              {LANGUAGES.map(opt => (
                <button
                  key={opt.code}
                  onClick={() => handleLangChange(opt.code)}
                  className="flex items-center gap-2.5 w-full px-3 py-2 rounded-md text-left transition-colors"
                  style={{
                    background: opt.code === currentLang ? 'rgba(0,104,255,0.15)' : 'transparent',
                    color: opt.code === currentLang ? '#0068FF' : '#bfc6cc',
                    fontSize: '12.5px',
                    fontWeight: opt.code === currentLang ? 600 : 400,
                  }}
                  onMouseEnter={e => { if (opt.code !== currentLang) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)' }}
                  onMouseLeave={e => { if (opt.code !== currentLang) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                >
                  <Flag code={opt.flagCode} style={{ height: '13px', width: '19px', objectFit: 'cover', borderRadius: '2px', flexShrink: 0 }} />
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* ── Expanded ── */}
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div
                className="w-[26px] h-[26px] flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                style={{ background: '#0068FF', borderRadius: '6px' }}
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1 overflow-hidden">
                <p className="text-[11.5px] font-semibold truncate leading-none" style={{ color: '#ffffff' }}>{user?.name}</p>
                <p className="text-[10px] truncate mt-0.5" style={{ color: '#4d6070' }}>{user?.email}</p>
              </div>
              <button
                onClick={() => setLangOpen(v => !v)}
                title="Change language"
                className="shrink-0 flex items-center gap-1 px-1.5 py-1 rounded transition-colors"
                style={{ color: '#4d6070' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#bfc6cc')}
                onMouseLeave={e => (e.currentTarget.style.color = '#4d6070')}
              >
                <Flag code={activeLang.flagCode} style={{ height: '11px', width: '16px', objectFit: 'cover', borderRadius: '2px' }} />
                <ChevronUp size={10} style={{ transition: 'transform 0.15s', transform: langOpen ? 'rotate(180deg)' : 'none' }} />
              </button>
              <button
                onClick={handleLogout}
                className="p-1.5 shrink-0 transition-colors"
                style={{ color: '#4d6070' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
                onMouseLeave={e => (e.currentTarget.style.color = '#4d6070')}
                title="Sign out"
              >
                <LogOut size={13} />
              </button>
            </div>
          )}

          {/* ── Collapsed ── */}
          {collapsed && (
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-[26px] h-[26px] flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                style={{ background: '#0068FF', borderRadius: '6px' }}
              >
                {initials}
              </div>
              <button
                onClick={() => setLangOpen(v => !v)}
                title={`Language: ${activeLang.label}`}
                className="flex items-center justify-center p-1 rounded transition-colors"
                style={{ color: '#4d6070' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#bfc6cc')}
                onMouseLeave={e => (e.currentTarget.style.color = '#4d6070')}
              >
                <Flag code={activeLang.flagCode} style={{ height: '12px', width: '18px', objectFit: 'cover', borderRadius: '2px' }} />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ── Main content ──────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto" style={{ background: '#F4F6F8' }}>
        <Outlet />
      </main>
    </div>
  )
}
