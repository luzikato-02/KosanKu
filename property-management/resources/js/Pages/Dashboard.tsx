import { Head, Link } from '@inertiajs/react';
import {
    Building2,
    DoorOpen,
    DoorClosed,
    Wrench,
    Calendar,
    ArrowRight,
    Clock,
} from 'lucide-react';

import DashboardLayout from '@/Layouts/DashboardLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/Components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';
import {
    DashboardStats,
    MaintenanceItem,
    PageProps,
    PeriodicMaintenance,
    Property,
    VacancyRecord,
} from '@/types';

interface Props extends PageProps {
    stats: DashboardStats;
    properties: Property[];
    recentVacancies: VacancyRecord[];
    pendingMaintenance: MaintenanceItem[];
    upcomingMaintenance: PeriodicMaintenance[];
}

const statusColors: Record<string, string> = {
    available: 'bg-green-500',
    occupied: 'bg-blue-500',
    maintenance: 'bg-yellow-500',
    reserved: 'bg-purple-500',
};

const priorityVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
    low: 'secondary',
    medium: 'default',
    high: 'warning',
    urgent: 'destructive',
};

const changeTypeLabels: Record<string, string> = {
    check_in: 'Check In',
    check_out: 'Check Out',
    status_change: 'Status Change',
};

export default function Dashboard({
    stats,
    properties,
    recentVacancies,
    pendingMaintenance,
    upcomingMaintenance,
}: Props) {
    return (
        <DashboardLayout>
            <Head title="Dashboard" />

            <div className="space-y-6">
                {/* Page Header */}
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground">
                        Welcome to your property management dashboard
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Properties
                            </CardTitle>
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_properties}</div>
                            <p className="text-xs text-muted-foreground">
                                Across all locations
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Available Rooms
                            </CardTitle>
                            <DoorOpen className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {stats.available_rooms}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Out of {stats.total_rooms} total rooms
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Occupied Rooms
                            </CardTitle>
                            <DoorClosed className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">
                                {stats.occupied_rooms}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {stats.total_rooms > 0
                                    ? `${Math.round((stats.occupied_rooms / stats.total_rooms) * 100)}% occupancy rate`
                                    : 'No rooms yet'}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Pending Maintenance
                            </CardTitle>
                            <Wrench className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">
                                {stats.pending_maintenance}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {stats.upcoming_maintenance} upcoming scheduled
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content Grid */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Properties Overview */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Properties Overview</CardTitle>
                                <CardDescription>
                                    Your property portfolio at a glance
                                </CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/properties">
                                    View All
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {properties.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <Building2 className="h-12 w-12 text-muted-foreground/50" />
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        No properties yet
                                    </p>
                                    <Button className="mt-4" asChild>
                                        <Link href="/properties/create">Add Property</Link>
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {properties.slice(0, 4).map((property) => (
                                        <div
                                            key={property.id}
                                            className="flex items-center justify-between rounded-lg border p-3"
                                        >
                                            <div className="space-y-1">
                                                <Link
                                                    href={`/properties/${property.id}`}
                                                    className="font-medium hover:underline"
                                                >
                                                    {property.name}
                                                </Link>
                                                <p className="text-xs text-muted-foreground">
                                                    {property.city}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-right">
                                                    <div className="text-sm font-medium">
                                                        {property.available_rooms_count || 0} / {property.rooms_count || 0}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        Available
                                                    </p>
                                                </div>
                                                <Badge variant={property.status === 'active' ? 'success' : 'secondary'}>
                                                    {property.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Recent Vacancy Changes */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Recent Vacancy Changes</CardTitle>
                                <CardDescription>
                                    Latest room status updates
                                </CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/vacancy-records">
                                    View All
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {recentVacancies.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <Clock className="h-12 w-12 text-muted-foreground/50" />
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        No recent changes
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {recentVacancies.map((record) => (
                                        <div
                                            key={record.id}
                                            className="flex items-center justify-between rounded-lg border p-3"
                                        >
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium">
                                                    {record.room?.property?.name} - Room{' '}
                                                    {record.room?.room_number}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {changeTypeLabels[record.change_type]}
                                                    {record.tenant_name && ` • ${record.tenant_name}`}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className={`h-2 w-2 rounded-full ${statusColors[record.new_status]}`}
                                                />
                                                <span className="text-xs capitalize">
                                                    {record.new_status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Pending Maintenance */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Pending Maintenance</CardTitle>
                                <CardDescription>
                                    Items requiring attention
                                </CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/maintenance">
                                    View All
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {pendingMaintenance.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <Wrench className="h-12 w-12 text-muted-foreground/50" />
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        No pending maintenance
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {pendingMaintenance.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between rounded-lg border p-3"
                                        >
                                            <div className="space-y-1">
                                                <Link
                                                    href={`/maintenance/${item.id}`}
                                                    className="text-sm font-medium hover:underline"
                                                >
                                                    {item.title}
                                                </Link>
                                                <p className="text-xs text-muted-foreground">
                                                    {item.property?.name}
                                                    {item.room && ` - Room ${item.room.room_number}`}
                                                </p>
                                            </div>
                                            <Badge variant={priorityVariants[item.priority]}>
                                                {item.priority}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Upcoming Periodic Maintenance */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Upcoming Scheduled Maintenance</CardTitle>
                                <CardDescription>
                                    Periodic maintenance due soon
                                </CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/periodic-maintenance">
                                    View All
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {upcomingMaintenance.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <Calendar className="h-12 w-12 text-muted-foreground/50" />
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        No upcoming scheduled maintenance
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {upcomingMaintenance.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between rounded-lg border p-3"
                                        >
                                            <div className="space-y-1">
                                                <Link
                                                    href={`/periodic-maintenance/${item.id}`}
                                                    className="text-sm font-medium hover:underline"
                                                >
                                                    {item.title}
                                                </Link>
                                                <p className="text-xs text-muted-foreground">
                                                    {item.property?.name} • {item.frequency}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-medium">
                                                    {new Date(item.next_due_date).toLocaleDateString()}
                                                </p>
                                                <p className="text-xs text-muted-foreground">Due</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
}
