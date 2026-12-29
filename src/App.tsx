import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

const paths = {
  logo: 'M3 9l9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 18l9 5 9-5',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  room: 'M4 21h16M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16m-4-8h.01',
  plus: 'M12 5v14M5 12h14',
  calendar: 'M8 3v4m8-4v4M3 10h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  bookmark: 'M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1Z',
  history: 'M3 12a9 9 0 1 1 3 7m-3-2v-5h5m4-5v5l3 2',
  settings: 'M10 3h4l.5 3 2 .9 2.6-1.3 2 3.5-2.2 1.9v2l2.2 1.9-2 3.5-2.6-1.3-2 .9-.5 3h-4l-.5-3-2-.9L5 18.4l-2-3.5L5.2 13v-2L3 9.1l2-3.5 2.5 1.3 2-.9L10 3Zm5 9a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  logout: 'M10 17l5-5-5-5m5 5H3m10-8h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6',
  check: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM8 12l3 3 5-6',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-10-5v5l3 2',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm4-4a4 4 0 0 1 0 8',
  search: 'M21 21l-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  edit: 'M4 20l4-.8L20 7l-4-4L4 15l-1 6Zm10-14 4 4',
  trash: 'M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7',
  panel: 'M3 5h18v14H3zM9 5v14',
} as const
type IconName = keyof typeof paths
function Icon({ name, size = 19 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0"><path d={paths[name]} /></svg>
}

type Room = { id: string; name: string; capacity: number; facilities: string; location: string }
type Booking = { id: string; title: string; name: string; roomId: string; date: string; start: string; end: string; participants: number; description: string; cancelled: boolean }
type Profile = { name: string; workspace: string }
type Page = 'Dashboard' | 'Meeting Rooms' | 'Book a Room' | 'Daily Schedule' | 'My Bookings' | 'Booking History' | 'Settings'
const nav: [Page, IconName][] = [['Dashboard', 'grid'], ['Meeting Rooms', 'room'], ['Book a Room', 'plus'], ['Daily Schedule', 'calendar'], ['My Bookings', 'bookmark'], ['Booking History', 'history']]
const seedRooms: Room[] = [
  { id: 'atlas', name: 'Atlas Boardroom', location: 'Floor 2', capacity: 16, facilities: 'Video conferencing, Whiteboard, Wi-Fi' },
  { id: 'studio', name: 'Studio A', location: 'Floor 1', capacity: 8, facilities: 'Display, Whiteboard, Wi-Fi' },
  { id: 'huddle', name: 'The Huddle', location: 'Floor 1', capacity: 6, facilities: 'Wi-Fi, Whiteboard' },
  { id: 'summit', name: 'Summit Room', location: 'Floor 3', capacity: 20, facilities: 'Projector, Video conferencing, Wi-Fi' },
  { id: 'focus', name: 'Focus Pod', location: 'Floor 2', capacity: 4, facilities: 'Display, Wi-Fi' },
  { id: 'terrace', name: 'Terrace Room', location: 'Floor 3', capacity: 12, facilities: 'Display, Whiteboard, Wi-Fi' },
  { id: 'forum', name: 'The Forum', location: 'Floor 1', capacity: 24, facilities: 'Projector, Sound system, Wi-Fi' },
  { id: 'orbit', name: 'Orbit Room', location: 'Floor 2', capacity: 10, facilities: 'Video conferencing, Wi-Fi' },
]
function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function moveDay(key: string, offset: number) {
  const date = new Date(`${key}T12:00:00`)
  date.setDate(date.getDate() + offset)
  return dayKey(date)
}
function dateText(key: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) {
  return key ? new Date(`${key}T12:00:00`).toLocaleDateString('en-US', options) : ''
}
function timeText(value: string) {
  const [h, m] = value.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
const minute = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
const at = (b: Booking, key: 'start' | 'end') => new Date(`${b.date}T${b[key]}:00`).getTime()
const overlaps = (a: Booking, b: Booking) => !b.cancelled && a.roomId === b.roomId && a.date === b.date && a.start < b.end && b.start < a.end
const bookingStatus = (b: Booking, now: number) => b.cancelled ? 'Cancelled' : at(b, 'end') <= now ? 'Completed' : at(b, 'start') <= now ? 'In progress' : 'Confirmed'
const order = (a: Booking, b: Booking) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`)
function demoBookings(): Booking[] {
  const today = dayKey(new Date())
  const templates = [
    ['Design Team Sync', 'atlas', '09:00', '10:00', 'Alex Morgan'],
    ['Product Roadmap Review', 'studio', '10:30', '11:30', 'Jamie Chen'],
    ['Sprint Planning', 'huddle', '13:00', '14:00', 'Sam Taylor'],
    ['Client Presentation', 'summit', '14:30', '15:30', 'Riley Park'],
    ['Research Check-in', 'focus', '16:00', '16:30', 'Alex Morgan'],
    ['Operations Stand-up', 'terrace', '16:30', '17:00', 'Alex Morgan'],
    ['Faculty Working Group', 'forum', '11:00', '12:00', 'Jordan Lee'],
    ['Project Retrospective', 'orbit', '15:00', '16:00', 'Alex Morgan'],
  ]
  let count = 1000
  return [3, 5, 4, 7, 5, 8, 6, 4, 3, 5, 2, 1, 2, 3].flatMap((total, i) => templates.slice(0, total).map(([title, roomId, start, end, name]) => ({
    id: String(++count), title, roomId, start, end, name, date: moveDay(today, i - 5), participants: 4, description: '', cancelled: false,
  })))
}
function useStored<T,>(key: string, fallback: () => T) {
  const [value, setValue] = useState<T>(() => { try { const stored = localStorage.getItem(`roomly-${key}`); if (stored) return JSON.parse(stored) as T } catch { /* use defaults */ } return fallback() })
  useEffect(() => { try { localStorage.setItem(`roomly-${key}`, JSON.stringify(value)) } catch { /* storage may be unavailable */ } }, [key, value])
  return [value, setValue] as const
}

const card = 'rounded-2xl border border-[#e4e9f1] bg-white shadow-[0_2px_4px_#1c365306]'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#2858ed] px-4 text-sm font-semibold text-white shadow-[0_2px_4px_#1743d52b] transition-colors hover:bg-[#1d44c8]'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#e1e7f0] bg-white px-3.5 text-sm font-semibold text-[#34435c] transition-colors hover:bg-[#f4f7fc]'
const iconButton = 'inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-[#52617a] transition-colors hover:bg-[#edf2fc] hover:text-[#2451d6]'
const link = 'inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-semibold whitespace-nowrap text-[#244dcc] hover:text-[#1738a3]'
const field = 'min-h-11 w-full rounded-lg border border-[#dbe2ee] bg-white px-3 py-2 text-sm text-[#18253f] placeholder:text-[#596880]'
const muted = 'text-[#53627b]'

function Illustration() {
  return <svg aria-hidden="true" viewBox="0 0 430 210" className="pointer-events-none absolute -right-1 bottom-0 hidden h-full w-[43%] max-w-[480px] sm:block" fill="none">
    <defs>
      <pattern id="blueprint" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0v18" stroke="#c0d2ff" strokeWidth=".65"/></pattern>
      <linearGradient id="mask-fade"><stop stopColor="white" stopOpacity="0"/><stop offset=".36" stopColor="white" /></linearGradient>
      <mask id="blueprint-fade"><rect width="430" height="210" fill="url(#mask-fade)"/></mask>
    </defs>
    <rect width="430" height="210" fill="url(#blueprint)" mask="url(#blueprint-fade)"/>
    <path d="M47 143 227 43l166 84-177 80L47 143Z" fill="#c4d5ff" opacity=".55"/>
    <path d="M62 132 225 43l145 72-162 80-146-63Z" fill="#f7faff" stroke="#7294f4" strokeWidth="1.4"/>
    <path d="M62 132v10l146 65v-12L62 132Z" fill="#d5e2ff" stroke="#7294f4" strokeWidth="1.4"/>
    <path d="M208 195l162-80v11l-162 81v-12Z" fill="#a6bffc" stroke="#7294f4" strokeWidth="1.4"/>
    <path d="M62 132V79l163-65v29L62 132Z" fill="#dae5ff" stroke="#7294f4" strokeWidth="1.4"/>
    <path d="M225 14 370 84v31L225 43V14Z" fill="#e3edff" stroke="#7294f4" strokeWidth="1.4"/>
    <path d="m78 82 126-53v20L78 115V82Z" fill="#f2f7ff" stroke="#95aff8"/>
    <path d="m120 64 0 29m43-47v24m76-43 111 54m-111-43 111 54" stroke="#95aff8"/>
    <g stroke="#6b8be8" strokeWidth="1.3" strokeLinejoin="round">
      <path d="m152 100 15-8 17 8v8l-15 8-17-8v-8Zm42-22 15-8 17 8v8l-15 8-17-8v-8Zm54 71 15-8 17 8v8l-15 8-17-8v-8Zm40-20 15-8 17 8v8l-15 8-17-8v-8Zm-148-3 15-8 17 8v8l-15 8-17-8v-8Zm86 40 15-8 17 8v8l-15 8-17-8v-8Z" fill="#a8bffc"/>
      <path d="m163 122 75-39 60 28v8l-75 41-60-30v-8Z" fill="#90aef9"/>
      <path d="m163 122 75-39 60 28-75 41-60-30Z" fill="#edf3ff"/>
      <path d="m210 113 24-12 17 8-24 13-17-9Z" fill="#99b3ff"/>
      <path d="m210 113 1-12 23-12v12l-24 12Z" fill="#3d68e8"/>
      <path d="m111 133 13-7 13 7-13 7-13-7Z" fill="#f3f7ff"/>
    </g>
  </svg>
}

function PanelHead({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1"><div><h2 className="text-[18px] font-bold tracking-[-.025em] text-[#18253f]">{title}</h2>{subtitle && <p className={`mt-1 text-sm ${muted}`}>{subtitle}</p>}</div>{action}</div>
}
function Badge({ status }: { status: string }) {
  const color = status === 'Available' || status === 'Confirmed' ? 'bg-[#e8f7ef] text-[#16603e]' : status === 'In progress' || status === 'Booked' ? 'bg-[#fff2dd] text-[#855312]' : status === 'Cancelled' ? 'bg-[#fceaea] text-[#a23239]' : 'bg-[#edf1f8] text-[#4b5970]'
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}><span className="size-1.5 rounded-full bg-current" />{status}</span>
}
function Chart({ bookings, today }: { bookings: Booking[]; today: string }) {
  const [offset, setOffset] = useState(0)
  const weekday = new Date(`${today}T12:00:00`).getDay()
  const monday = moveDay(today, -((weekday + 6) % 7) + offset * 7)
  const days = Array.from({ length: 7 }, (_, i) => moveDay(monday, i))
  const counts = days.map(day => bookings.filter(b => !b.cancelled && b.date === day).length)
  const step = Math.max(2, Math.ceil(Math.max(...counts) / 4))
  return <section className={`${card} min-w-0 p-5 sm:p-6`} aria-label="Weekly booking statistics">
    <PanelHead title="Booking activity" subtitle="Room reservations by day" action={<label className="relative"><span className="sr-only">Booking activity range</span><select className={`${secondary} appearance-none pr-8`} value={offset} onChange={e => setOffset(+e.target.value)}><option value="0">This week</option><option value="-1">Last week</option><option value="1">Next week</option></select><span className="pointer-events-none absolute right-2.5 top-3.5"><Icon name="down" size={16}/></span></label>} />
    <div className="mt-6 flex gap-2 sm:gap-3">
      <div className="relative h-[151px] w-6 shrink-0 text-right text-xs tabular-nums text-[#53627b]" aria-hidden="true">{[4, 3, 2, 1, 0].map(n => <span key={n} className="absolute right-0 -translate-y-1/2" style={{ top: `${(4 - n) * 25}%` }}>{step * n}</span>)}</div>
      <div className="relative min-w-0 flex-1">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[151px]" aria-hidden="true">{[0, 1, 2, 3, 4].map(n => <div key={n} className="absolute w-full border-t border-[#e8edf5]" style={{ top: `${n * 25}%` }}/>)}</div>
        <div className="relative grid grid-cols-7 gap-1 sm:gap-2">{days.map((day, i) => <div key={day} className="min-w-0 text-center" aria-label={`${dateText(day, { weekday: 'long', month: 'long', day: 'numeric' })}: ${counts[i]} bookings`}>
          <div className="flex h-[151px] items-end justify-center"><div title={`${counts[i]} bookings`} className={`w-[65%] max-w-11 rounded-t-[5px] ${day === today ? 'bg-[#3262f5]' : 'bg-[#c7d7ff]'}`} style={{ height: counts[i] ? `${counts[i] / (step * 4) * 100}%` : 0 }} /></div>
          <div className={`mt-2 text-xs ${day === today ? 'font-bold text-[#234dcc]' : muted}`}>{dateText(day, { weekday: 'short' })}</div>
        </div>)}</div>
      </div>
    </div>
    <div className={`mt-4 flex items-center justify-center gap-2 text-sm ${muted}`}><span className="size-2.5 rounded-[3px] bg-[#3262f5]" /> Room bookings</div>
  </section>
}

const accents = ['border-[#3665f3] bg-[#eef3ff]', 'border-[#8355d9] bg-[#f3edff]', 'border-[#0c896c] bg-[#eaf7f3]', 'border-[#ce812b] bg-[#fff5e8]']
function BookingRows({ bookings, rooms, now, edit, cancel }: { bookings: Booking[]; rooms: Room[]; now: number; edit?: (b: Booking) => void; cancel?: (b: Booking) => void }) {
  return <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Booking table"><table className="w-full min-w-[650px] text-left text-sm">
    <thead className="border-y border-[#ebeff5] bg-[#f7f9fc] text-[#50607a]"><tr>{['Booking ID', 'Meeting title', 'Room', 'Date', 'Time', 'Status', ...(edit ? ['Actions'] : [])].map(label => <th key={label} className="whitespace-nowrap px-3 py-3 font-semibold first:pl-5 last:pr-5">{label}</th>)}</tr></thead>
    <tbody className="divide-y divide-[#edf0f5]">{bookings.map(b => {
      const status = bookingStatus(b, now)
      return <tr key={b.id} className="hover:bg-[#fafbff]">
        <td className={`whitespace-nowrap py-3.5 pl-5 pr-3 ${muted}`}>#{b.id}</td><td className="min-w-28 px-3 py-3.5 font-semibold">{b.title}</td><td className={`px-3 py-3.5 ${muted}`}>{rooms.find(r => r.id === b.roomId)?.name ?? 'Removed room'}</td><td className={`whitespace-nowrap px-3 py-3.5 ${muted}`}>{dateText(b.date)}</td><td className={`whitespace-nowrap px-3 py-3.5 ${muted}`}>{timeText(b.start)} – {timeText(b.end)}</td><td className="px-3 py-3.5"><Badge status={status}/></td>
        {edit && <td className="pr-3">{status === 'Confirmed' || status === 'In progress' ? <div className="flex"><button className={iconButton} type="button" aria-label={`Edit ${b.title}`} onClick={() => edit(b)}><Icon name="edit" size={17}/></button><button className={iconButton} type="button" aria-label={`Cancel ${b.title}`} onClick={() => cancel?.(b)}><Icon name="close" size={17}/></button></div> : '—'}</td>}
      </tr>
    })}</tbody>
  </table>{bookings.length === 0 && <p className={`p-8 text-center text-sm ${muted}`}>No bookings match this view.</p>}</div>
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal(); return () => { ref.current?.close() } }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={e => { e.preventDefault(); onClose() }} className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-[#e4e9f1] bg-white p-5 text-[#18253f] shadow-xl backdrop:bg-[#162440]/40 sm:p-6">
    <div className="mb-3 flex items-center justify-between gap-4"><h2 id="dialog-title" className="text-xl font-bold">{title}</h2><button className={iconButton} aria-label="Close dialog" onClick={onClose}><Icon name="close"/></button></div>{children}
  </dialog>
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0 text-sm font-semibold text-[#34435c]"><span className="mb-1.5 block">{label}</span>{children}</label>
}

function DailySchedule({ rooms, bookings, date, today, setDate }: { rooms: Room[]; bookings: Booking[]; date: string; today: string; setDate: (d: string) => void }) {
  const current = bookings.filter(b => b.date === date && !b.cancelled).sort(order)
  const start = Math.min(8, ...current.map(b => Math.floor(minute(b.start) / 60)))
  const end = Math.max(18, ...current.map(b => Math.ceil(minute(b.end) / 60)))
  const span = (end - start) * 60
  return <section className={`${card} p-5 sm:p-6`}>
    <PanelHead title={dateText(date, { weekday: 'long', month: 'long', day: 'numeric' })} subtitle={`${current.length} ${current.length === 1 ? 'booking' : 'bookings'} across ${rooms.length} rooms`} action={<div className="flex flex-wrap items-center gap-1"><button className={iconButton} aria-label="Previous day" onClick={() => setDate(moveDay(date, -1))}><Icon name="left"/></button><label><span className="sr-only">Schedule date</span><input className={`${field} w-auto`} type="date" value={date} onChange={e => { if (e.target.value) setDate(e.target.value) }}/></label><button className={iconButton} aria-label="Next day" onClick={() => setDate(moveDay(date, 1))}><Icon name="right"/></button><button className={secondary} onClick={() => setDate(today)}>Today</button></div>}/>
    <div className={`my-5 flex gap-5 text-sm ${muted}`}><span className="flex items-center gap-2"><span className="size-3 rounded bg-[#dfe7f6]"/>Available</span><span className="flex items-center gap-2"><span className="size-3 rounded bg-[#3262f5]"/>Booked</span></div>
    <div role="region" aria-label="Room timeline" tabIndex={0} className="overflow-x-auto"><div className="min-w-[640px]">
      <div className="ml-40 flex justify-between pr-1 text-xs text-[#53627b]">{Array.from({ length: end - start + 1 }, (_, i) => i + start).filter((hour, i) => i % Math.ceil((end - start) / 5) === 0 || hour === end).map(hour => <span key={hour} className="whitespace-nowrap">{hour % 12 || 12} {hour < 12 ? 'AM' : 'PM'}</span>)}</div>
      {rooms.map(r => {
        const list = current.filter(b => b.roomId === r.id)
        return <div key={r.id} className="flex items-start border-b border-[#e8edf5] py-3"><div className="w-40 shrink-0 pr-4 text-sm font-semibold">{r.name}<p className={`mt-1 font-normal ${muted}`}>{r.location}</p></div><div className="min-w-0 flex-1"><div className="relative h-8 rounded-md bg-[#edf2fa]" aria-hidden="true">{list.map(b => <span key={b.id} title={`${b.title}: ${timeText(b.start)} – ${timeText(b.end)}`} className="absolute inset-y-0 rounded-md border border-white bg-[#3262f5]" style={{ left: `${(minute(b.start) - start * 60) / span * 100}%`, width: `${(minute(b.end) - minute(b.start)) / span * 100}%` }}/>)}</div>{list.length > 0 && <ul className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm ${muted}`}>{list.map(b => <li key={b.id}><strong className="text-[#23324c]">{b.title}</strong> · {timeText(b.start)} – {timeText(b.end)}</li>)}</ul>}</div></div>
      })}
    </div></div>
  </section>
}

export default function App() {
  const [rooms, setRooms] = useStored('rooms', () => seedRooms)
  const [bookings, setBookings] = useStored('bookings', demoBookings)
  const [profile, setProfile] = useStored<Profile>('profile', () => ({ name: 'Alex Morgan', workspace: 'Campus Workspace' }))
  const [signedOut, setSignedOut] = useStored('signed-out', () => false)
  const [now, setNow] = useState(Date.now)
  const today = dayKey(new Date(now))
  const [page, setPage] = useState<Page>('Dashboard')
  const [date, setDate] = useState(today)
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All statuses')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [draft, setDraft] = useState<Booking | null>(null)
  const [roomModal, setRoomModal] = useState<Room | null>(null)
  const [confirm, setConfirm] = useState<{ title: string; message: string; label: string; run: () => void } | null>(null)
  const mainRef = useRef<HTMLElement>(null)
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 15000); return () => window.clearInterval(id) }, [])
  const current = bookings.filter(b => !b.cancelled && at(b, 'start') <= now && at(b, 'end') > now)
  const occupied = new Set(current.map(b => b.roomId))
  const todays = bookings.filter(b => b.date === today && !b.cancelled).sort(order)
  const go = (next: Page) => { setPage(next); setMenu(false); setQuery(''); setFilter('All statuses'); setNotice(''); setError(''); window.scrollTo(0, 0); requestAnimationFrame(() => mainRef.current?.focus()) }
  const startBooking = (roomId = '', existing?: Booking) => {
    go('Book a Room')
    setDraft(existing ?? { id: '', name: profile.name, title: '', roomId, date: today, start: '', end: '', participants: 1, description: '', cancelled: false })
  }
  const roomName = (id: string) => rooms.find(r => r.id === id)?.name ?? 'Removed room'
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase()).join('') || 'R'
  const endAction = (message: string, destination?: Page) => { if (destination) go(destination); setNotice(message) }
  const saveBooking = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!draft) return
    const updated = { ...draft, name: draft.name.trim(), title: draft.title.trim(), description: draft.description.trim() }
    const room = rooms.find(r => r.id === updated.roomId)
    if (!updated.name || !updated.title || !room || !updated.date || !updated.start || !updated.end) return setError('Enter your name, meeting title, room, date and times.')
    if (updated.end <= updated.start) return setError('End time must be after start time.')
    if (at(updated, 'end') <= Date.now()) return setError('Choose a time that has not already ended.')
    if (!Number.isInteger(updated.participants) || updated.participants < 1 || updated.participants > room.capacity) return setError(`${room.name} can host up to ${room.capacity} participants.`)
    const clash = bookings.find(b => b.id !== updated.id && overlaps(updated, b))
    if (clash) return setError(`${room.name} is already booked from ${timeText(clash.start)} to ${timeText(clash.end)}. Choose another room or time.`)
    const id = updated.id || String(Math.max(1000, ...bookings.map(b => Number(b.id))) + 1)
    setBookings(list => updated.id ? list.map(b => b.id === id ? { ...updated, id } : b) : [...list, { ...updated, id }])
    endAction(updated.id ? 'Booking updated.' : 'Room booked successfully.', 'My Bookings')
  }
  const cancelBooking = (b: Booking) => setConfirm({ title: 'Cancel booking?', message: `“${b.title}” will be cancelled and its time slot will become available.`, label: 'Cancel booking', run: () => { setBookings(list => list.map(item => item.id === b.id ? { ...item, cancelled: true } : item)); endAction('Booking cancelled. You can find it in Booking History.') } })
  const deleteRoom = (r: Room) => {
    if (bookings.some(b => b.roomId === r.id && !b.cancelled && at(b, 'end') > Date.now())) { setError('Cancel or move this room’s active and upcoming bookings before deleting it.'); return }
    setConfirm({ title: 'Delete room?', message: `“${r.name}” will be removed. Its past bookings will remain in history.`, label: 'Delete room', run: () => { setRooms(list => list.filter(item => item.id !== r.id)); endAction('Room deleted.') } })
  }
  const saveRoom = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!roomModal) return
    const form = new FormData(e.currentTarget)
    const next = { id: roomModal.id || crypto.randomUUID(), name: String(form.get('name')).trim(), location: String(form.get('location')).trim(), capacity: Number(form.get('capacity')), facilities: String(form.get('facilities')).trim() }
    if (!next.name || !next.location || !Number.isInteger(next.capacity) || next.capacity < 1) return setError('Enter a room name, location, and a positive capacity.')
    if (rooms.some(r => r.id !== next.id && r.name.toLowerCase() === next.name.toLowerCase())) return setError('A room with this name already exists.')
    if (bookings.some(b => b.roomId === next.id && !b.cancelled && at(b, 'end') > Date.now() && b.participants > next.capacity)) return setError('Capacity cannot be lower than the attendance of an active or upcoming booking.')
    setRooms(list => roomModal.id ? list.map(r => r.id === next.id ? next : r) : [...list, next])
    setRoomModal(null); setError(''); endAction(roomModal.id ? 'Room updated.' : 'Room added.')
  }
  const filtered = bookings.filter(b => {
    const status = bookingStatus(b, now)
    const history = status === 'Cancelled' || status === 'Completed'
    return (page === 'Booking History' ? history : !history) && (filter === 'All statuses' || filter === status) && `${b.id} ${b.title} ${b.name} ${roomName(b.roomId)} ${b.date}`.toLowerCase().includes(query.trim().toLowerCase().replace(/^#/, ''))
  }).sort(page === 'Booking History' ? (a, b) => order(b, a) : order)
  const titles: Partial<Record<Page, [string, string]>> = {
    'Meeting Rooms': ['Meeting rooms', 'Browse spaces, check availability, and manage room details.'],
    'Book a Room': [draft?.id ? 'Edit booking' : 'Book a room', 'Choose a space and reserve a time for your next meeting.'],
    'Daily Schedule': ['Daily schedule', 'See what’s booked and where there’s room in the day.'],
    'My Bookings': ['My bookings', 'Search and manage active and upcoming bookings in this workspace.'],
    'Booking History': ['Booking history', 'Review completed and cancelled reservations.'],
    'Settings': ['Settings', 'Update the profile and workspace name on this device.'],
  }
  const navButton = (label: Page, icon: IconName) => <button key={label} aria-current={page === label ? 'page' : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold transition-colors ${page === label ? 'bg-[#eaf0ff] text-[#244dcc]' : 'text-[#4a5871] hover:bg-[#f2f5fb]'}`} onClick={() => label === 'Book a Room' ? startBooking() : go(label)}><Icon name={icon} size={18}/>{label}</button>
  const brand = <><span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#2858ed] text-white"><Icon name="logo" size={19}/></span><span className="text-[23px] font-extrabold tracking-[-.065em]">Roomly<span className="text-[#2858ed]">.</span></span></>
  if (signedOut) return <div className="grid min-h-dvh place-items-center bg-[#f6f8fc] p-4"><section className={`${card} w-full max-w-md p-7`}><div className="mb-5 flex items-center gap-2.5">{brand}</div><h1 className="text-2xl font-bold">You’re signed out</h1><p className={`my-3 text-sm ${muted}`}>Your bookings are still saved in this browser. This workspace does not use online accounts.</p><button className={primary} onClick={() => { setSignedOut(false); go('Dashboard') }}>Return to workspace <Icon name="arrow" size={17}/></button></section></div>
  return <div className="min-h-dvh bg-[#f6f8fc] text-[#18253f]">
    <aside className={`${menu ? 'flex' : 'hidden'} fixed inset-x-0 bottom-0 top-[64px] z-20 flex-col overflow-auto border-r border-[#e5eaf2] bg-white px-4 pb-4 lg:inset-y-0 lg:right-auto lg:flex lg:w-[226px]`}>
      <button className="mb-8 mt-6 hidden min-h-11 items-center gap-2.5 self-start rounded-lg px-2 lg:flex" onClick={() => go('Dashboard')} aria-label="Roomly dashboard">{brand}</button>
      <nav className="mt-5 lg:mt-0" aria-label="Main navigation">
        <p className="mb-2 px-3 text-xs font-bold tracking-[.11em] text-[#54627a]">WORKSPACE</p><div className="space-y-1">{nav.map(([label, icon]) => navButton(label, icon))}</div>
        <p className="mb-2 mt-8 px-3 text-xs font-bold tracking-[.11em] text-[#54627a]">PREFERENCES</p>
        {navButton('Settings', 'settings')}
        <button className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold text-[#4a5871] hover:bg-[#f2f5fb]" onClick={() => { setMenu(false); setSignedOut(true) }}><Icon name="logout" size={18}/>Logout</button>
      </nav>
      <div className="mt-auto pt-8"><div className="flex items-center gap-2.5 rounded-xl border border-[#e6ebf3] bg-[#f7f9fd] p-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#e7eeff] text-[#2853d0]"><Icon name="panel" size={17}/></span><div className="min-w-0"><p className="truncate text-sm font-bold">{profile.workspace}</p><p className={`text-sm ${muted}`}>Local workspace</p></div></div></div>
    </aside>
    <div className="lg:pl-[226px]">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#e5eaf2] bg-white px-4 sm:px-7 lg:static lg:px-8">
        <div className="flex min-w-0 items-center gap-2"><button className={`${iconButton} -ml-2 lg:hidden`} aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'}/></button><span className="hidden text-sm font-semibold text-[#53627b] lg:inline">Workspace</span><span className="hidden text-[#53627b] lg:inline"><Icon name="right" size={14}/></span><span className="truncate text-sm font-bold">{page}</span></div>
        <div className="flex shrink-0 items-center gap-3 sm:gap-4"><span className={`hidden items-center gap-2 text-sm font-medium sm:flex ${muted}`}><Icon name="calendar" size={16}/>{dateText(today, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span><span className="hidden h-7 w-px bg-[#e5eaf2] sm:block"/><button className="flex min-h-11 items-center gap-2.5 rounded-lg px-1 text-left hover:bg-[#f4f7fc]" aria-label="Open profile settings" onClick={() => go('Settings')}><span className="grid size-8 place-items-center rounded-full bg-[#e7eeff] text-xs font-bold text-[#244dcc]">{initials}</span><span className="hidden max-w-36 truncate text-sm font-semibold md:inline">{profile.name}</span><Icon name="down" size={14}/></button></div>
      </header>
      <main ref={mainRef} tabIndex={-1} className="mx-auto max-w-[1550px] px-4 py-6 outline-none sm:px-7 lg:px-8 lg:py-7">
        {page === 'Dashboard' ? <>
          <div className="mb-5"><h1 className="text-[29px] font-extrabold leading-tight tracking-[-.045em] sm:text-[32px]">Dashboard</h1><p className={`mt-1 text-sm ${muted}`}>Here’s what’s happening across your meeting spaces.</p></div>
          <section className="relative isolate overflow-hidden rounded-2xl border border-[#d9e4ff] bg-[linear-gradient(105deg,#eef4ff_0%,#e8efff_54%,#dce8ff_100%)] px-5 py-5 sm:px-7 sm:py-6">
            <Illustration/>
            <div className="relative sm:max-w-[60%]"><p className="mb-2 text-xs font-extrabold tracking-[.14em] text-[#2850c1]">YOUR WORKSPACE AT A GLANCE</p><h2 className="break-words text-[26px] font-extrabold leading-tight tracking-[-.045em] sm:text-[30px]">Welcome back, {profile.name.split(' ')[0]}!</h2><p className="mt-2 max-w-md text-sm leading-relaxed text-[#425578]">Find the right space, manage your reservations, and keep your day on track.</p><button className={`${primary} mt-4`} onClick={() => startBooking()}><Icon name="plus" size={17}/> Book a Room</button></div>
          </section>
          <div className="my-5 grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 xl:grid-cols-4 xl:gap-4">
            {([
              ['Total rooms', rooms.length, 'Across your workspace', 'room', 'bg-[#eaf0ff] text-[#2853d0]'],
              ['Available now', rooms.length - occupied.size, 'Ready to book', 'check', 'bg-[#e7f7ee] text-[#147450]'],
              ['Currently booked', occupied.size, 'Meetings in progress', 'clock', 'bg-[#fff2e2] text-[#9c5815]'],
              ['Today’s bookings', todays.length, 'Reservations today', 'calendar', 'bg-[#f0eaff] text-[#6639b6]'],
            ] as const).map(([label, value, desc, icon, tone]) => <div key={label} className={`${card} p-4 sm:p-5`}><div className="flex items-start justify-between gap-1"><div><p className={`text-sm font-semibold ${muted}`}>{label}</p><p className="mt-1 text-[31px] font-extrabold leading-none tracking-[-.055em] tabular-nums">{value}</p></div><span className={`grid size-10 shrink-0 place-items-center rounded-[10px] ${tone}`}><Icon name={icon} size={19}/></span></div><p className={`mt-2.5 text-sm ${muted}`}>{desc}</p></div>)}
          </div>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.52fr)_minmax(0,1fr)]">
            <Chart bookings={bookings} today={today}/>
            <section className={`${card} min-w-0 p-5 sm:p-6`}><PanelHead title="Today’s schedule" subtitle={dateText(today, { weekday: 'long', month: 'long', day: 'numeric' })} action={<button className={link} onClick={() => { setDate(today); go('Daily Schedule') }}>Full schedule <Icon name="arrow" size={15}/></button>}/>
              <div className="mt-4 space-y-2">{todays.slice(0, 3).map((b, i) => <div key={b.id} className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-r-lg border-l-[3px] px-3 py-2 ${accents[i % accents.length]}`}><div className="min-w-0"><p className="truncate text-sm font-bold">{b.title}</p><p className={`text-sm ${muted}`}>{roomName(b.roomId)}</p></div><span className={`whitespace-nowrap text-sm font-medium ${muted}`}>{timeText(b.start)} – {timeText(b.end)}</span></div>)}
                {!todays.length && <p className={`rounded-lg bg-[#f6f8fc] p-4 text-sm ${muted}`}>No meetings are scheduled today.</p>}
              </div>
            </section>
          </div>
          <section className={`${card} mt-5 overflow-hidden`}><div className="p-5 sm:px-6"><PanelHead title="Recent bookings" subtitle="The latest reservations across your workspace" action={<button className={link} onClick={() => go('My Bookings')}>View bookings <Icon name="arrow" size={15}/></button>}/></div><BookingRows bookings={[...bookings].sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 5)} rooms={rooms} now={now}/></section>
        </> : <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-[30px] font-extrabold leading-tight tracking-[-.045em] sm:text-[34px]">{titles[page]?.[0]}</h1><p className={`mt-1.5 text-sm ${muted}`}>{titles[page]?.[1]}</p></div>
            {page === 'Meeting Rooms' && <button className={primary} onClick={() => { setError(''); setRoomModal({ id: '', name: '', location: '', capacity: 6, facilities: '' }) }}><Icon name="plus" size={17}/> Add room</button>}
            {(page === 'My Bookings' || page === 'Daily Schedule') && <button className={primary} onClick={() => { startBooking(); if (page === 'Daily Schedule') setDraft(d => d ? { ...d, date } : d) }}><Icon name="plus" size={17}/> Book a Room</button>}
          </div>
          {notice && <p role="status" className="mb-5 rounded-lg border border-[#c9e8d7] bg-[#ebf8f0] px-4 py-3 text-sm font-semibold text-[#16603e]">{notice}</p>}
          {error && !roomModal && <p role="alert" className="mb-5 rounded-lg border border-[#f1cbd0] bg-[#fff0f1] px-4 py-3 text-sm font-semibold text-[#a23239]">{error}</p>}
          {page === 'Meeting Rooms' && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{rooms.map(room => <article key={room.id} className={`${card} flex min-w-0 flex-col p-5`}>
            <div className="flex items-start justify-between gap-2"><span className="grid size-11 place-items-center rounded-xl bg-[#eaf0ff] text-[#2853d0]"><Icon name="room"/></span><Badge status={occupied.has(room.id) ? 'Booked' : 'Available'}/></div>
            <h2 className="mt-4 break-words text-lg font-bold">{room.name}</h2><p className={`mt-1 flex items-center gap-2 text-sm ${muted}`}><Icon name="users" size={16}/> Up to {room.capacity} people · {room.location}</p>
            <div className="mb-5 mt-4 flex flex-wrap gap-1.5">{room.facilities.split(',').filter(f => f.trim()).map((f, i) => <span key={i} className={`break-all rounded-md bg-[#f0f4fb] px-2 py-1 text-sm ${muted}`}>{f.trim()}</span>)}</div>
            <div className="mt-auto flex items-center gap-1 border-t border-[#ebeff5] pt-3"><button className={`${secondary} mr-auto`} onClick={() => startBooking(room.id)}>Book room</button><button className={iconButton} aria-label={`Edit ${room.name}`} onClick={() => { setError(''); setRoomModal(room) }}><Icon name="edit" size={17}/></button><button className={iconButton} aria-label={`Delete ${room.name}`} onClick={() => { setError(''); deleteRoom(room) }}><Icon name="trash" size={17}/></button></div>
          </article>)}{!rooms.length && <p className={`text-sm ${muted}`}>There are no meeting rooms yet. Add a room to start booking.</p>}</div>}
          {page === 'Book a Room' && draft && <form onSubmit={saveBooking} className={`${card} max-w-3xl p-5 sm:p-7`}>
            <PanelHead title="Meeting details" subtitle="All fields are required except the description."/>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Your name"><input className={field} required maxLength={80} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })}/></Field>
              <Field label="Meeting title"><input className={field} required maxLength={120} placeholder="e.g. Weekly team sync" value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })}/></Field>
              <Field label="Meeting room"><select className={field} required value={draft.roomId} onChange={e => setDraft({ ...draft, roomId: e.target.value })}><option value="">Select a room</option>{rooms.map(r => <option key={r.id} value={r.id}>{r.name} · {r.capacity} seats</option>)}</select></Field>
              <Field label="Booking date"><input className={field} required type="date" min={today} value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })}/></Field>
              <Field label="Start time"><input className={field} required type="time" value={draft.start} onChange={e => setDraft({ ...draft, start: e.target.value })}/></Field>
              <Field label="End time"><input className={field} required type="time" value={draft.end} onChange={e => setDraft({ ...draft, end: e.target.value })}/></Field>
              <Field label="Number of participants"><input className={field} required min={1} type="number" value={draft.participants || ''} onChange={e => setDraft({ ...draft, participants: Number(e.target.value) })}/></Field>
              <div className="sm:col-span-2"><Field label="Meeting description (optional)"><textarea className={field} rows={4} maxLength={2000} placeholder="Add an agenda or any useful details." value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })}/></Field></div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2"><button type="submit" className={primary}><Icon name="calendar" size={17}/>{draft.id ? 'Save changes' : 'Book Now'}</button><button type="button" className={secondary} onClick={() => go(draft.id ? 'My Bookings' : 'Dashboard')}>Cancel</button></div>
          </form>}
          {page === 'Daily Schedule' && <DailySchedule rooms={rooms} bookings={bookings} date={date} today={today} setDate={setDate}/>}
          {(page === 'My Bookings' || page === 'Booking History') && <section className={`${card} overflow-hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-3 p-5"><p className={`text-sm font-semibold ${muted}`}>{filtered.length} {filtered.length === 1 ? 'booking' : 'bookings'}</p><div className="flex w-full flex-wrap gap-2 sm:w-auto"><label className="relative min-w-0 flex-1 sm:min-w-52"><span className="sr-only">Search bookings</span><span className="pointer-events-none absolute left-3 top-3 text-[#53627b]"><Icon name="search" size={17}/></span><input className={`${field} pl-9`} type="search" placeholder="Search bookings…" value={query} onChange={e => setQuery(e.target.value)}/></label><label><span className="sr-only">Filter by status</span><select className={field} value={filter} onChange={e => setFilter(e.target.value)}><option>All statuses</option>{(page === 'Booking History' ? ['Completed', 'Cancelled'] : ['Confirmed', 'In progress']).map(s => <option key={s}>{s}</option>)}</select></label></div></div>
            <BookingRows bookings={filtered} rooms={rooms} now={now} edit={page === 'My Bookings' ? b => startBooking(b.roomId, b) : undefined} cancel={cancelBooking}/>
          </section>}
          {page === 'Settings' && <form className={`${card} max-w-xl space-y-4 p-5 sm:p-7`} onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); const name = String(data.get('name')).trim(); const workspace = String(data.get('workspace')).trim(); if (!name || !workspace) { setError('Enter a name and workspace name.'); return } setProfile({ name, workspace }); setError(''); endAction('Settings saved on this device.') }}>
            <PanelHead title="Workspace profile" subtitle="Profile details and reservations are stored in this browser. They aren’t shared with other users or devices."/>
            <Field label="Display name"><input name="name" className={field} required maxLength={80} defaultValue={profile.name}/></Field><Field label="Workspace name"><input name="workspace" className={field} required maxLength={80} defaultValue={profile.workspace}/></Field><button className={primary} type="submit">Save settings</button>
          </form>}
        </>}
        <footer className={`mt-7 flex flex-wrap justify-between gap-2 border-t border-[#e5eaf2] py-4 text-sm ${muted}`}><span>Smart Meeting Room Booking System</span><span>Roomly · Local workspace</span></footer>
      </main>
    </div>
    {roomModal && <Modal title={roomModal.id ? 'Edit room' : 'Add meeting room'} onClose={() => { setRoomModal(null); setError('') }}><form className="space-y-4" onSubmit={saveRoom}>
      {error && <p role="alert" className="rounded-lg bg-[#fff0f1] px-3 py-2 text-sm font-semibold text-[#a23239]">{error}</p>}
      <Field label="Room name"><input className={field} name="name" required maxLength={80} defaultValue={roomModal.name}/></Field>
      <Field label="Location"><input className={field} name="location" required maxLength={80} placeholder="e.g. Floor 2" defaultValue={roomModal.location}/></Field>
      <Field label="Capacity"><input className={field} name="capacity" type="number" min={1} required defaultValue={roomModal.capacity}/></Field>
      <Field label="Facilities (separate with commas)"><input className={field} name="facilities" maxLength={250} placeholder="e.g. Whiteboard, Wi-Fi" defaultValue={roomModal.facilities}/></Field>
      <button className={primary} type="submit">{roomModal.id ? 'Save changes' : 'Add room'}</button>
    </form></Modal>}
    {confirm && <Modal title={confirm.title} onClose={() => setConfirm(null)}><p className={`mb-5 text-sm ${muted}`}>{confirm.message}</p><div className="flex flex-wrap justify-end gap-2"><button className={secondary} onClick={() => setConfirm(null)}>Go back</button><button className="min-h-11 rounded-lg bg-[#a23239] px-4 text-sm font-semibold text-white hover:bg-[#82252b]" onClick={() => { confirm.run(); setConfirm(null) }}>{confirm.label}</button></div></Modal>}
  </div>
}
