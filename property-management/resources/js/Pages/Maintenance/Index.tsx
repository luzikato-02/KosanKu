import { Head, Link, router } from '@inertiajs/react';
import { Wrench, Plus, Eye, Edit, Trash2, MoreHorizontal } from 'lucide-react';

import DashboardLayout from '@/Layouts/DashboardLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/Components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/Components/ui/alert-dialog';
import { PaginatedData, PageProps, Property, MaintenanceItem } from '@/types';

interface Props extends PageProps {
    maintenanceItems: PaginatedData<MaintenanceItem>;
    properties: Property[];
    selectedPropertyId: string | null;
    selectedStatus: string | null;
    selectedPriority: string | null;
}

const priorityVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
    low: 'secondary',
    medium: 'default',
    high: 'warning',
    urgent: 'destructive',
};

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
    pending: 'secondary',
    in_progress: 'default',
    completed: 'success',
    cancelled: 'destructive',
    on_hold: 'warning',
};

export default function MaintenanceIndex({ maintenanceItems, properties, selectedPropertyId, selectedStatus, selectedPriority }: Props) {
    const handlePropertyChange = (value: string) => {
        router.get(value === 'all' ? '/maintenance' : `/maintenance?property_id=${value}`);
    };

    const handleDelete = (id: number) => {
        router.delete(`/maintenance/${id}`);
    };

    return (
        <DashboardLayout>
            <Head title="Maintenance" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Maintenance Items</h1>
                        <p className="text-muted-foreground">Track and manage maintenance requests</p>
                    </div>
                    <Button asChild>
                        <Link href={`/maintenance/create${selectedPropertyId ? `?property_id=${selectedPropertyId}` : ''}`}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Maintenance
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>All Maintenance Items</CardTitle>
                                <CardDescription>Filter and manage maintenance requests</CardDescription>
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
                        {maintenanceItems.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Wrench className="h-12 w-12 text-muted-foreground/50" />
                                <h3 className="mt-4 text-lg font-semibold">No maintenance items yet</h3>
                                <p className="mt-2 text-sm text-muted-foreground">Start tracking maintenance requests</p>
                                <Button className="mt-4" asChild>
                                    <Link href="/maintenance/create">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Maintenance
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
                                        <TableHead>Priority</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Requested</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {maintenanceItems.data.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>
                                                <Link href={`/maintenance/${item.id}`} className="font-medium hover:underline">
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
                                            <TableCell>
                                                <Badge variant={priorityVariants[item.priority]}>{item.priority}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={statusVariants[item.status]}>{item.status.replace('_', ' ')}</Badge>
                                            </TableCell>
                                            <TableCell>{new Date(item.requested_date).toLocaleDateString()}</TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/maintenance/${item.id}`}>
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                View
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/maintenance/${item.id}/edit`}>
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-600">
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                <AlertDialogHeader>
                                                                    <AlertDialogTitle>Delete Maintenance Item</AlertDialogTitle>
                                                                    <AlertDialogDescription>
                                                                        Are you sure you want to delete this maintenance item? This action cannot be undone.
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
