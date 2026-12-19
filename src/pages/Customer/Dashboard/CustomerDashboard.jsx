import { Link } from 'react-router-dom'
import {
    Calendar, Plane, Wallet, IndianRupee, FileText, Ticket, Building2, Bus,
    Train, Package, Globe, Car, ShieldCheck, Megaphone, MapPin
} from 'lucide-react'
import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts'

// ---------- Dummy Data ----------
const statCards = [
    { icon: Calendar, label: 'Total Bookings', value: '24', color: 'bg-blue-600' },
    { icon: Plane, label: 'Upcoming Trips', value: '3', color: 'bg-green-500' },
    { icon: IndianRupee, label: 'Total Spent', value: '₹ 2,45,000', color: 'bg-purple-600' },
    { icon: FileText, label: 'Open Applications', value: '2', color: 'bg-orange-500' },
    { icon: Wallet, label: 'Wallet Balance', value: '₹ 12,450', color: 'bg-blue-500', to: '/customer/wallet' },
    { icon: Ticket, label: 'Support Tickets', value: '1', color: 'bg-red-500', to: '/customer/support' },
]

const spendingData = [
    { month: 'Jul', value: 12 },
    { month: 'Aug', value: 28 },
    { month: 'Sep', value: 18 },
    { month: 'Oct', value: 45 },
    { month: 'Nov', value: 32 },
    { month: 'Dec', value: 60 },
]

const bookingsData = [
    { name: 'Flights', value: 9, color: '#3b82f6' },
    { name: 'Hotels', value: 7, color: '#22c55e' },
    { name: 'Bus', value: 4, color: '#f59e0b' },
    { name: 'Train', value: 2, color: '#8b5cf6' },
    { name: 'Holidays', value: 2, color: '#06b6d4' },
]

const upcomingTrips = [
    { id: 'BGTR/261220/2001', title: 'Delhi → Goa', type: 'Flight', date: '24 Dec 2026', status: 'Confirmed' },
    { id: 'BGTR/261224/2002', title: 'Taj Beach Resort, Goa', type: 'Hotel', date: '24 Dec 2026', status: 'Confirmed' },
    { id: 'BGTR/270105/2003', title: 'Delhi → Manali', type: 'Bus', date: '05 Jan 2027', status: 'Pending' },
]

const recentBookings = [
    { id: 'BGTR/261201/1998', service: 'Hotel', amount: '₹ 8,750', status: 'Completed' },
    { id: 'BGTR/261128/1991', service: 'Train', amount: '₹ 3,150', status: 'Completed' },
    { id: 'BGTR/261115/1980', service: 'Flight', amount: '₹ 12,450', status: 'Completed' },
    { id: 'BGTR/261102/1972', service: 'Package', amount: '₹ 15,600', status: 'Cancelled' },
]

const applications = [
    { name: 'Dubai Tourist Visa', ref: 'VSA-3021', status: 'In Review', percent: 60 },
    { name: 'Passport Renewal', ref: 'PSP-1187', status: 'Documents Pending', percent: 30 },
]

const quickActions = [
    { icon: Plane, label: 'Flights', to: '/customer/flights/search', color: 'bg-blue-50 text-blue-600' },
    { icon: Building2, label: 'Hotels', to: '/customer/hotels/search', color: 'bg-green-50 text-green-600' },
    { icon: Bus, label: 'Bus', to: '/customer/bus/search', color: 'bg-orange-50 text-orange-600' },
    { icon: Train, label: 'Train', to: '/customer/train/search', color: 'bg-purple-50 text-purple-600' },
    { icon: Package, label: 'Holidays', to: '/customer/holiday-packages/browse', color: 'bg-cyan-50 text-cyan-600' },
    { icon: Car, label: 'Cab', to: '/customer/cab-transfers/book', color: 'bg-yellow-50 text-yellow-600' },
    { icon: Globe, label: 'Visa', to: '/customer/visa/apply', color: 'bg-pink-50 text-pink-600' },
    { icon: ShieldCheck, label: 'Insurance', to: '/customer/travel-insurance/plans', color: 'bg-red-50 text-red-600' },
]

const offers = [
    { code: 'FLY500', text: '₹500 off on flights' },
    { code: 'STAY15', text: '15% off on hotels' },
    { code: 'TRIP2000', text: '₹2,000 off on holidays' },
]

const statusBadge = (status) => ({
    Confirmed: 'bg-green-100 text-green-600',
    Completed: 'bg-blue-100 text-blue-600',
    Pending: 'bg-orange-100 text-orange-600',
    Cancelled: 'bg-red-100 text-red-600',
}[status] || 'bg-gray-100 text-gray-600')

// ---------- Small Card Wrapper ----------
function Card({ children, className = '' }) {
    return (
        <div className={`bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5 ${className}`}>
            {children}
        </div>
    )
}

function CardHeader({ title, to }) {
    return (
        <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 text-xs sm:text-sm">{title}</h3>
            {to ? <Link to={to} className="text-xs text-blue-600 hover:underline">View All</Link> : <span />}
        </div>
    )
}

// ---------- Customer Dashboard ----------
function CustomerDashboard() {
    return (
        <div className="space-y-4">
            <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-800">My Dashboard</h1>
                <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">Your trips, bookings and applications in one place</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {statCards.map((stat) => {
                    const Icon = stat.icon
                    const body = (
                        <>
                            <div className="flex items-center gap-2">
                                <div className={`${stat.color} text-white p-1.5 rounded-md shrink-0`}><Icon size={14} /></div>
                                <p className="text-[11px] text-gray-500 leading-tight truncate">{stat.label}</p>
                            </div>
                            <p className="font-bold text-gray-800 text-xs sm:text-sm mt-2">{stat.value}</p>
                        </>
                    )
                    const cls = 'bg-white rounded-lg border border-gray-100 shadow-sm p-3'
                    return stat.to
                        ? <Link key={stat.label} to={stat.to} className={`${cls} hover:shadow-md transition`}>{body}</Link>
                        : <div key={stat.label} className={cls}>{body}</div>
                })}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Card>
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-800 text-xs sm:text-sm">Spending Overview</h3>
                        <span className="text-[10px] sm:text-[11px] text-gray-400 border rounded px-2 py-0.5">Last 6 months</span>
                    </div>
                    <ResponsiveContainer width="100%" height={150}>
                        <AreaChart data={spendingData}>
                            <defs>
                                <linearGradient id="spend" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="month" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
                            <YAxis hide />
                            <Tooltip formatter={(v) => [`₹ ${v}k`, 'Spent']} />
                            <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="url(#spend)" strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                </Card>

                <Card>
                    <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-2">My Bookings by Service</h3>
                    <div className="flex flex-row items-center justify-around sm:justify-start gap-2 sm:gap-4">
                        <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={bookingsData} dataKey="value" innerRadius={30} outerRadius={45} paddingAngle={2}>
                                        {bookingsData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <p className="font-bold text-gray-800 text-xs sm:text-sm">24</p>
                                <p className="text-[8px] sm:text-[9px] text-gray-400">Total</p>
                            </div>
                        </div>
                        <div className="space-y-1 text-[10px] sm:text-[11px]">
                            {bookingsData.map((item) => (
                                <div key={item.name} className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                                    <span className="text-gray-500 w-14 truncate">{item.name}</span>
                                    <span className="font-medium">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>

                <Card>
                    <CardHeader title="Offers for You" to="/customer/offers" />
                    <div className="space-y-2">
                        {offers.map((o) => (
                            <div key={o.code} className="flex items-center justify-between text-[11px] sm:text-xs gap-2">
                                <span className="flex items-center gap-1.5 text-gray-600 truncate">
                                    <Megaphone size={13} className="text-gray-400 shrink-0" /> <span className="truncate">{o.text}</span>
                                </span>
                                <span className="border border-dashed border-blue-300 text-blue-600 rounded px-2 py-0.5 font-semibold shrink-0">{o.code}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="overflow-hidden">
                    <CardHeader title="Upcoming Trips" to="/customer/my-bookings" />
                    <div className="space-y-3">
                        {upcomingTrips.map((t) => (
                            <div key={t.id} className="flex items-start justify-between gap-2 text-xs">
                                <div className="min-w-0">
                                    <p className="font-medium text-gray-800 truncate">{t.title}</p>
                                    <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                                        <MapPin size={10} className="shrink-0" /> {t.type} · {t.date}
                                    </p>
                                </div>
                                <span className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] shrink-0 ${statusBadge(t.status)}`}>{t.status}</span>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card className="overflow-hidden">
                    <CardHeader title="Recent Bookings" to="/customer/my-bookings" />
                    <div className="overflow-x-auto scrollbar-hide">
                        <table className="w-full text-xs min-w-[280px]">
                            <thead>
                                <tr className="text-gray-400 text-left">
                                    <th className="pb-2 font-normal">Booking ID</th>
                                    <th className="pb-2 font-normal">Service</th>
                                    <th className="pb-2 font-normal">Amount</th>
                                    <th className="pb-2 font-normal">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentBookings.map((b) => (
                                    <tr key={b.id} className="border-t">
                                        <td className="py-2 text-blue-600 truncate max-w-[100px]">{b.id}</td>
                                        <td className="py-2">{b.service}</td>
                                        <td className="py-2">{b.amount}</td>
                                        <td className="py-2">
                                            <span className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] ${statusBadge(b.status)}`}>{b.status}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <Card className="md:col-span-2 lg:col-span-1">
                    <CardHeader title="Quick Book" />
                    <div className="grid grid-cols-4 gap-2.5">
                        {quickActions.map(({ icon: Icon, label, to, color }) => (
                            <Link key={label} to={to} className={`flex flex-col items-center justify-center gap-1.5 rounded-lg p-2.5 text-[10px] text-center transition hover:opacity-80 ${color}`}>
                                <Icon size={18} />
                                <span className="leading-tight">{label}</span>
                            </Link>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <CardHeader title="My Applications" to="/customer/visa/status" />
                    <div className="space-y-4">
                        {applications.map((a) => (
                            <div key={a.ref} className="text-xs">
                                <div className="flex justify-between mb-1 gap-2">
                                    <span className="font-medium truncate">{a.name} <span className="text-gray-400 font-normal">({a.ref})</span></span>
                                    <span className="text-gray-500 text-[11px] shrink-0">{a.status}</span>
                                </div>
                                <div className="w-full h-1.5 bg-gray-100 rounded-full">
                                    <div className="h-1.5 rounded-full bg-blue-500" style={{ width: `${a.percent}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card>
                    <CardHeader title="Wallet" to="/customer/wallet" />
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-[11px] text-gray-500">Available Balance</p>
                            <p className="font-bold text-gray-800 text-lg">₹ 12,450</p>
                        </div>
                        <Link to="/customer/wallet" className="bg-blue-600 text-white text-xs px-4 py-2 rounded-lg hover:bg-blue-700 font-medium">Add Money</Link>
                    </div>
                </Card>
            </div>
        </div>
    )
}

export default CustomerDashboard