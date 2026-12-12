import {
    IndianRupee, Calendar, Users, UserCheck, Wallet, RotateCcw,
    Wand2, MessageSquare, DollarSign, CheckCircle, Clock,
    Users2, UserPlus, UserCog, Megaphone, Bell, ClipboardList,
    CreditCard, Ticket, Server, Database, Cloud, ShieldCheck
} from 'lucide-react'
import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts'

// ---------- Dummy Data ----------
const statCards = [
    { icon: IndianRupee, label: 'Total Revenue', value: '₹ 2,45,78,900', change: '+18.35%', color: 'bg-blue-600' },
    { icon: Calendar, label: 'Total Bookings', value: '18,745', change: '+16.27%', color: 'bg-green-500' },
    { icon: Users, label: 'Active Agents', value: '2,568', change: '+8.72%', color: 'bg-purple-600' },
    { icon: UserCheck, label: 'Active Customers', value: '56,342', change: '+12.45%', color: 'bg-orange-500' },
    { icon: Wallet, label: 'Wallet Balance', value: '₹ 98,75,420', change: 'View Details', color: 'bg-blue-500', link: true },
    { icon: RotateCcw, label: 'Pending Refunds', value: '₹ 12,45,600', change: 'View Details', color: 'bg-red-500', link: true },
]

const revenueData = [
    { date: '01 May', value: 1.2 },
    { date: '05 May', value: 3.1 },
    { date: '10 May', value: 2.1 },
    { date: '15 May', value: 4.3 },
    { date: '20 May', value: 3.0 },
    { date: '24 May', value: 4.6 },
]

const bookingsData = [
    { name: 'Flights', value: 45.2, count: '8,469', color: '#3b82f6' },
    { name: 'Hotels', value: 22.5, count: '4,217', color: '#22c55e' },
    { name: 'Bus', value: 12.3, count: '2,299', color: '#f59e0b' },
    { name: 'Train', value: 8.7, count: '1,634', color: '#8b5cf6' },
    { name: 'Holidays', value: 6.8, count: '1,275', color: '#06b6d4' },
    { name: 'Others', value: 4.5, count: '851', color: '#ef4444' },
]

const recentBookings = [
    { id: 'BGTR/240524/1001', service: 'Flight', customer: 'Rahul Sharma', amount: '₹ 12,450', status: 'Confirmed', time: '10:30 AM' },
    { id: 'BGTR/240524/1002', service: 'Hotel', customer: 'Amit Verma', amount: '₹ 8,750', status: 'Confirmed', time: '10:25 AM' },
    { id: 'BGTR/240524/1003', service: 'Bus', customer: 'Suresh Kumar', amount: '₹ 2,450', status: 'Confirmed', time: '10:20 AM' },
    { id: 'BGTR/240524/1004', service: 'Train', customer: 'Neha Singh', amount: '₹ 3,150', status: 'Ticketed', time: '10:15 AM' },
    { id: 'BGTR/240524/1005', service: 'Package', customer: 'Priya Patel', amount: '₹ 15,600', status: 'Confirmed', time: '10:10 AM' },
]

const agentApprovals = [
    { name: 'Trip India Travels', type: 'Travel Agent', location: 'Mumbai', date: '24 May 2024', status: 'Pending' },
    { name: 'Go World Holidays', type: 'Distributor', location: 'Delhi', date: '24 May 2024', status: 'Pending' },
    { name: 'Dream Holidays', type: 'Travel Agent', location: 'Bangalore', date: '24 May 2024', status: 'Pending' },
    { name: 'Skyline Tours', type: 'Sub Agent', location: 'Kolkata', date: '24 May 2024', status: 'Approved' },
    { name: 'Global Trip Makers', type: 'Distributor', location: 'Hyderabad', date: '24 May 2024', status: 'Approved' },
]

const apiStatus = [
    { name: 'Flight API (TBO)', status: 'Operational', response: '560 ms', uptime: '99.92%' },
    { name: 'Hotel API', status: 'Operational', response: '620 ms', uptime: '99.88%' },
    { name: 'Bus API', status: 'Operational', response: '480 ms', uptime: '99.91%' },
    { name: 'Train API (IRCTC)', status: 'Operational', response: '710 ms', uptime: '99.85%' },
    { name: 'Payment Gateway', status: 'Operational', response: '350 ms', uptime: '99.99%' },
]

const topServices = [
    { name: 'Flights', bookings: '8,469', revenue: '₹ 1,25,45,600', percent: 85, color: 'bg-blue-500' },
    { name: 'Hotels', bookings: '4,217', revenue: '₹ 68,45,300', percent: 55, color: 'bg-green-500' },
    { name: 'Bus', bookings: '2,299', revenue: '₹ 22,45,600', percent: 30, color: 'bg-orange-400' },
    { name: 'Train', bookings: '1,634', revenue: '₹ 15,24,600', percent: 20, color: 'bg-purple-400' },
    { name: 'Holidays', bookings: '1,275', revenue: '₹ 10,75,800', percent: 15, color: 'bg-cyan-400' },
]

const walletSummary = [
    { icon: Users2, label: 'Customer Wallet', value: '₹ 35,45,200' },
    { icon: UserPlus, label: 'Agent Wallet', value: '₹ 42,15,600' },
    { icon: UserCog, label: 'Distributor Wallet', value: '₹ 15,25,300' },
    { icon: ShieldCheck, label: 'Master Distributor Wallet', value: '₹ 6,89,320' },
]

const commissionSummary = [
    { icon: DollarSign, label: 'Total Commission', value: '₹ 18,75,600' },
    { icon: CheckCircle, label: 'Paid Commission', value: '₹ 12,45,300' },
    { icon: Clock, label: 'Pending Commission', value: '₹ 6,30,300' },
    { icon: Users, label: 'Total Partners', value: '2,568' },
]

const quickActions = [
    { icon: UserPlus, label: 'Add Agent', color: 'bg-green-50 text-green-600' },
    { icon: Users, label: 'Add Customer', color: 'bg-blue-50 text-blue-600' },
    { icon: Wand2, label: 'Create Package', color: 'bg-purple-50 text-purple-600' },
    { icon: Bell, label: 'Send Notification', color: 'bg-orange-50 text-orange-600' },
    { icon: ClipboardList, label: 'Manual Booking', color: 'bg-red-50 text-red-600' },
    { icon: CreditCard, label: 'Add Balance', color: 'bg-blue-50 text-blue-600' },
    { icon: Megaphone, label: 'Manage Offers', color: 'bg-yellow-50 text-yellow-600' },
    { icon: Ticket, label: 'Support Tickets', color: 'bg-pink-50 text-pink-600' },
]

const supportTickets = [
    { icon: Ticket, label: 'Open Tickets', value: '32', color: 'text-red-500 bg-red-50' },
    { icon: Clock, label: 'In Progress', value: '18', color: 'text-blue-500 bg-blue-50' },
    { icon: Clock, label: 'Pending', value: '07', color: 'text-orange-500 bg-orange-50' },
    { icon: CheckCircle, label: 'Resolved Today', value: '25', color: 'text-green-500 bg-green-50' },
]

const serverStatus = [
    { icon: Server, label: 'Server Status', value: 'Healthy', color: 'text-green-600' },
    { icon: Database, label: 'Database', value: 'Healthy', color: 'text-green-600' },
    { icon: Cloud, label: 'API Services', value: 'Operational', color: 'text-green-600' },
    { icon: ShieldCheck, label: 'Backup Status', value: 'Success', color: 'text-green-600' },
]

const statusBadge = (status) => {
    const map = {
        Confirmed: 'bg-green-100 text-green-600',
        Ticketed: 'bg-blue-100 text-blue-600',
        Pending: 'bg-orange-100 text-orange-600',
        Approved: 'bg-green-100 text-green-600',
        Operational: 'bg-green-100 text-green-600',
    }
    return map[status] || 'bg-gray-100 text-gray-600'
}

// ---------- Small Card Wrapper ----------
function Card({ children, className = '' }) {
    return (
        <div className={`bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5 ${className}`}>
            {children}
        </div>
    )
}

function CardHeader({ title, action }) {
    return (
        <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 text-xs sm:text-sm">{title}</h3>
            {action || <span className="text-xs text-blue-600 cursor-pointer hover:underline">View All</span>}
        </div>
    )
}

// ---------- Dashboard ----------
function Dashboard() {
    return (
        <div className="space-y-4 ">
            {/* Stat Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {statCards.map((stat, i) => {
                    const Icon = stat.icon
                    return (
                        <div key={i} className="bg-white rounded-lg border border-gray-100 shadow-sm p-3 flex flex-col justify-between">
                            <div className="flex items-center gap-2">
                                <div className={`${stat.color} text-white p-1.5 rounded-md flex-shrink-0`}>
                                    <Icon size={14} />
                                </div>
                                <p className="text-[11px] text-gray-500 leading-tight truncate">{stat.label}</p>
                            </div>
                            <div className="mt-2">
                                <p className="font-bold text-gray-800 text-xs sm:text-sm leading-snug">{stat.value}</p>
                                <p className={`text-[10px] mt-0.5 ${stat.link ? 'text-blue-600' : 'text-green-500'}`}>
                                    {stat.change} {!stat.link && <span className="text-gray-400 hidden xs:inline">vs last month</span>}
                                </p>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Revenue chart */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-800 text-xs sm:text-sm">Revenue Overview</h3>
                        <span className="text-[10px] sm:text-[11px] text-gray-400 border rounded px-2 py-0.5">This Month</span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-gray-800 mb-1">
                        ₹ 2,45,78,900 <span className="text-green-500 text-xs font-normal">↑ 18.35%</span>
                    </p>
                    <ResponsiveContainer width="100%" height={140}>
                        <AreaChart data={revenueData}>
                            <defs>
                                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="date" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
                            <YAxis hide />
                            <Tooltip />
                            <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="url(#rev)" strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Bookings donut */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-800 text-xs sm:text-sm">Bookings Overview</h3>
                        <span className="text-[10px] sm:text-[11px] text-gray-400 border rounded px-2 py-0.5">This Month</span>
                    </div>
                    <div className="flex flex-row items-center justify-around sm:justify-start gap-2 sm:gap-4">
                        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={bookingsData}
                                        dataKey="value"
                                        innerRadius={30}
                                        outerRadius={45}
                                        paddingAngle={2}
                                    >
                                        {bookingsData.map((entry, i) => (
                                            <Cell key={i} fill={entry.color} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <p className="font-bold text-gray-800 text-xs sm:text-sm">18.7k</p>
                                <p className="text-[8px] sm:text-[9px] text-gray-400">Total</p>
                            </div>
                        </div>
                        <div className="space-y-1 text-[10px] sm:text-[11px]">
                            {bookingsData.map((item, i) => (
                                <div key={i} className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></span>
                                    <span className="text-gray-500 w-12 sm:w-14 truncate">{item.name}</span>
                                    <span className="font-medium">{item.value}%</span>
                                    <span className="text-gray-400 hidden xs:inline">({item.count})</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right side panel */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-gray-800 text-xs sm:text-sm">Wallet Summary</h3>
                            <span className="text-[10px] sm:text-[11px] text-blue-600 cursor-pointer">View All</span>
                        </div>
                        <div className="space-y-2">
                            {walletSummary.map((item, i) => {
                                const Icon = item.icon
                                return (
                                    <div key={i} className="flex items-center justify-between text-[11px] sm:text-[12px]">
                                        <div className="flex items-center gap-1.5 text-gray-600 truncate mr-2">
                                            <Icon size={13} className="text-gray-400 shrink-0" />
                                            <span className="truncate">{item.label}</span>
                                        </div>
                                        <span className="font-semibold shrink-0">{item.value}</span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-gray-800 text-xs sm:text-sm">Commission Summary</h3>
                            <span className="text-[10px] sm:text-[11px] text-gray-400 border rounded px-2 py-0.5">This Month</span>
                        </div>
                        <div className="space-y-2">
                            {commissionSummary.map((item, i) => {
                                const Icon = item.icon
                                return (
                                    <div key={i} className="flex items-center justify-between text-[11px] sm:text-[12px]">
                                        <div className="flex items-center gap-1.5 text-gray-600 truncate mr-2">
                                            <Icon size={13} className="text-gray-400 shrink-0" />
                                            <span className="truncate">{item.label}</span>
                                        </div>
                                        <span className="font-semibold shrink-0">{item.value}</span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Tables Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="overflow-hidden">
                    <CardHeader title="Recent Bookings" />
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
                                {recentBookings.map((b, i) => (
                                    <tr key={i} className="border-t">
                                        <td className="py-2 text-blue-600 truncate max-w-[100px]">{b.id}</td>
                                        <td className="py-2">{b.service}</td>
                                        <td className="py-2">{b.amount}</td>
                                        <td className="py-2">
                                            <span className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] ${statusBadge(b.status)}`}>
                                                {b.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <Card className="overflow-hidden">
                    <CardHeader title="Agent Approvals" />
                    <div className="overflow-x-auto scrollbar-hide">
                        <table className="w-full text-xs min-w-[280px]">
                            <thead>
                                <tr className="text-gray-400 text-left">
                                    <th className="pb-2 font-normal">Agent Name</th>
                                    <th className="pb-2 font-normal">Type</th>
                                    <th className="pb-2 font-normal">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {agentApprovals.map((a, i) => (
                                    <tr key={i} className="border-t">
                                        <td className="py-2 font-medium truncate max-w-[110px]">{a.name}</td>
                                        <td className="py-2 text-gray-500">{a.type}</td>
                                        <td className="py-2">
                                            <span className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] ${statusBadge(a.status)}`}>
                                                {a.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <Card className="md:col-span-2 lg:col-span-1">
                    <CardHeader title="Quick Actions" action={<span />} />
                    <div className="grid grid-cols-2 xs:grid-cols-4 gap-2.5">
                        {quickActions.map((qa, i) => {
                            const Icon = qa.icon
                            return (
                                <div key={i} className={`flex flex-col items-center justify-center gap-1.5 rounded-lg p-2.5 text-[10px] text-center cursor-pointer transition hover:opacity-80 ${qa.color}`}>
                                    <Icon size={18} />
                                    <span className="leading-tight">{qa.label}</span>
                                </div>
                            )
                        })}
                    </div>
                </Card>
            </div>

            {/* Tables Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="overflow-hidden">
                    <CardHeader title="API Status" />
                    <div className="overflow-x-auto scrollbar-hide">
                        <table className="w-full text-xs min-w-[280px]">
                            <thead>
                                <tr className="text-gray-400 text-left">
                                    <th className="pb-2 font-normal">API Name</th>
                                    <th className="pb-2 font-normal">Status</th>
                                    <th className="pb-2 font-normal">Uptime</th>
                                </tr>
                            </thead>
                            <tbody>
                                {apiStatus.map((a, i) => (
                                    <tr key={i} className="border-t">
                                        <td className="py-2 font-medium truncate max-w-[120px]">{a.name}</td>
                                        <td className="py-2 text-green-600 font-medium">{a.status}</td>
                                        <td className="py-2">{a.uptime}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <Card>
                    <CardHeader title="Top Selling Services" />
                    <div className="space-y-3">
                        {topServices.map((s, i) => (
                            <div key={i} className="text-xs">
                                <div className="flex justify-between mb-1">
                                    <span className="font-medium">{s.name}</span>
                                    <span className="text-gray-400 text-[11px]">{s.bookings} · {s.revenue}</span>
                                </div>
                                <div className="w-full h-1.5 bg-gray-100 rounded-full">
                                    <div className={`h-1.5 rounded-full ${s.color}`} style={{ width: `${s.percent}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-4 md:col-span-2 lg:col-span-1">
                    <Card>
                        <CardHeader title="Support Tickets" action={<span />} />
                        <div className="grid grid-cols-2 gap-2.5">
                            {supportTickets.map((t, i) => {
                                const Icon = t.icon
                                return (
                                    <div key={i} className="flex items-center gap-2 text-xs">
                                        <span className={`p-2 rounded-lg shrink-0 ${t.color}`}>
                                            <Icon size={14} />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="font-bold text-gray-800 leading-none">{t.value}</p>
                                            <p className="text-gray-400 text-[10px] truncate mt-0.5">{t.label}</p>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </Card>

                    <Card>
                        <CardHeader title="Server Status" />
                        <div className="space-y-2">
                            {serverStatus.map((s, i) => {
                                const Icon = s.icon
                                return (
                                    <div key={i} className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2 text-gray-600 truncate mr-2">
                                            <Icon size={14} className="text-gray-400 shrink-0" />
                                            <span className="truncate">{s.label}</span>
                                        </div>
                                        <span className={`font-medium shrink-0 ${s.color}`}>{s.value}</span>
                                    </div>
                                )
                            })}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}

export default Dashboard