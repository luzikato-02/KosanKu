import { Head, Link, router } from '@inertiajs/react';
import { Calendar, Plus, Eye, Edit, Trash2, MoreHorizontal, CheckCircle } from 'lucide-react';

import DashboardLayout from '@/Layouts/DashboardLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/Components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/Components/ui/alert-dialog';
import { PaginatedData, PageProps, Property, PeriodicMaintenance } from '@/types';

interface Props extends PageProps {
    periodicMaintenances: PaginatedData<PeriodicMaintenance>;
    properties: Property[];
    selectedPropertyId: string | null;
    selectedIsActive: string | null;
}

const frequencyLabels: Record<string, string> = {
    daily: 'Daily',
    weekly: 'Weekly',
    biweekly: 'Bi-weekly',
    monthly: 'Monthly',
    quarterly: 'Quarterly',
    semi_annual: 'Semi-Annual',
    annual: 'Annual',
};

export default function PeriodicMaintenanceIndex({ periodicMaintenances, properties, selectedPropertyId, selectedIsActive }: Props) {
    const handlePropertyChange = (value: string) => {
        router.get(value === 'all' ? '/periodic-maintenance' : `/periodic-maintenance?property_id=${value}`);
    };

    const handleDelete = (id: number) => {
        router.delete(`/periodic-maintenance/${id}`);
    };

    const handleMarkCompleted = (id: number) => {
        router.post(`/periodic-maintenance/${id}/mark-completed`);
    };

    const isDue = (nextDueDate: string) => new Date(nextDueDate) <= new Date();
    const isUpcoming = (nextDueDate: string, reminderDays: number) => {
        const dueDate = new Date(nextDueDate);
        const today = new Date();
        const reminderDate = new Date(today);
        reminderDate.setDate(reminderDate.getDate() + reminderDays);
        return dueDate > today && dueDate <= reminderDate;
    };

    return (
        <DashboardLayout>
            <Head title="Periodic Maintenance" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Periodic Maintenance</h1>
                        <p className="text-muted-foreground">Schedule and track recurring maintenance</p>
                    </div>
                    <Button asChild>
                        <Link href={`/periodic-maintenance/create${selectedPropertyId ? `?property_id=${selectedPropertyId}` : ''}`}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Schedule
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>All Schedules</CardTitle>
                                <CardDescription>Manage periodic maintenance schedules</CardDescription>
                            </div>
                            <Select value={selectedPropertyId || 'all'} onValueChange={handlePropertyChange}>
                                <SelectTrigger className="w-[200px]">
                                    <SelectValue placeholder="Select property" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Properties</SelectItem>
                                    {properties.map((property) => (
                                        <SelectItem key={property.id} value={property.id.toString()}>{property.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {periodicMaintenances.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Calendar className="h-12 w-12 text-muted-foreground/50" />
                                <h3 className="mt-4 text-lg font-semibold">No schedules yet</h3>
                                <p className="mt-2 text-sm text-muted-foreground">Start scheduling periodic maintenance</p>
                                <Button className="mt-4" asChild>
                                    <Link href="/periodic-maintenance/create">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Schedule
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Title</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Frequency</TableHead>
                                        <TableHead>Next Due</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {periodicMaintenances.data.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>
                                                <Link href={`/periodic-maintenance/${item.id}`} className="font-medium hover:underline">
                                                    {item.title}
                                                </Link>
                                            </TableCell>
                                            <TableCell className="capitalize">{item.category.replace('_', ' ')}</TableCell>
                                            <TableCell>
                                                <Link href={`/properties/${item.property?.id}`} className="hover:underline">
                                                    {item.property?.name}
                                                </Link>
                                                {item.room && <p className="text-xs text-muted-foreground">Room {item.room.room_number}</p>}
                                            </TableCell>
                                            <TableCell>{frequencyLabels[item.frequency]}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    {new Date(item.next_due_date).toLocaleDateString()}
                                                    {isDue(item.next_due_date) && (
                                                        <Badge variant="destructive">Due</Badge>
                                                    )}
                                                    {!isDue(item.next_due_date) && isUpcoming(item.next_due_date, item.reminder_days_before) && (
                                                        <Badge variant="warning">Upcoming</Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={item.is_active ? 'success' : 'secondary'}>
                                                    {item.is_active ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/periodic-maintenance/${item.id}`}>
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                View
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/periodic-maintenance/${item.id}/edit`}>
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        {item.is_active && (
                                                            <DropdownMenuItem onClick={() => handleMarkCompleted(item.id)}>
                                                                <CheckCircle className="mr-2 h-4 w-4" />
                                                                Mark Completed
                                                            </DropdownMenuItem>
                                                        )}
                                                        <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-600">
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                <AlertDialogHeader>
                                                                    <AlertDialogTitle>Delete Schedule</AlertDialogTitle>
                                                                    <AlertDialogDescription>
                                                                        Are you sure you want to delete this periodic maintenance schedule? This action cannot be undone.
                                                                    </AlertDialogDescription>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter>
                                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                    <AlertDialogAction onClick={() => handleDelete(item.id)} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
                                                                </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                        </AlertDialog>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
