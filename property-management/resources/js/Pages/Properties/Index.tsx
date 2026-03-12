import { Head, Link, router } from '@inertiajs/react';
import { Building2, Plus, Eye, Edit, Trash2, MoreHorizontal } from 'lucide-react';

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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/Components/ui/alert-dialog';
import { PaginatedData, PageProps, Property } from '@/types';

interface Props extends PageProps {
    properties: PaginatedData<Property>;
}

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
    active: 'success',
    inactive: 'secondary',
    under_maintenance: 'warning',
};

const typeLabels: Record<string, string> = {
    apartment: 'Apartment',
    house: 'House',
    commercial: 'Commercial',
    kost: 'Kost',
    villa: 'Villa',
    other: 'Other',
};

export default function PropertiesIndex({ properties }: Props) {
    const handleDelete = (id: number) => {
        router.delete(`/properties/${id}`);
    };

    return (
        <DashboardLayout>
            <Head title="Properties" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Properties</h1>
                        <p className="text-muted-foreground">
                            Manage your property portfolio
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/properties/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Property
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>All Properties</CardTitle>
                        <CardDescription>
                            A list of all properties you own and manage
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {properties.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Building2 className="h-12 w-12 text-muted-foreground/50" />
                                <h3 className="mt-4 text-lg font-semibold">No properties yet</h3>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Get started by adding your first property
                                </p>
                                <Button className="mt-4" asChild>
                                    <Link href="/properties/create">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Property
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead className="text-center">Rooms</TableHead>
                                        <TableHead className="text-center">Available</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {properties.data.map((property) => (
                                        <TableRow key={property.id}>
                                            <TableCell>
                                                <Link
                                                    href={`/properties/${property.id}`}
                                                    className="font-medium hover:underline"
                                                >
                                                    {property.name}
                                                </Link>
                                            </TableCell>
                                            <TableCell>{typeLabels[property.type]}</TableCell>
                                            <TableCell>
                                                <div>
                                                    <p className="text-sm">{property.city}</p>
                                                    {property.state && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {property.state}
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                {property.rooms_count || 0}
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <span className="text-green-600 font-medium">
                                                    {property.available_rooms_count || 0}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={statusVariants[property.status]}>
                                                    {property.status.replace('_', ' ')}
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
                                                            <Link href={`/properties/${property.id}`}>
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                View
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/properties/${property.id}/edit`}>
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                <DropdownMenuItem
                                                                    onSelect={(e) => e.preventDefault()}
                                                                    className="text-red-600"
                                                                >
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                <AlertDialogHeader>
                                                                    <AlertDialogTitle>
                                                                        Delete Property
                                                                    </AlertDialogTitle>
                                                                    <AlertDialogDescription>
                                                                        Are you sure you want to delete "{property.name}"?
                                                                        This will also delete all associated rooms, furniture,
                                                                        and maintenance records. This action cannot be undone.
                                                                    </AlertDialogDescription>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter>
                                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                    <AlertDialogAction
                                                                        onClick={() => handleDelete(property.id)}
                                                                        className="bg-red-600 hover:bg-red-700"
                                                                    >
                                                                        Delete
                                                                    </AlertDialogAction>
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

                        {/* Pagination */}
                        {properties.meta.last_page > 1 && (
                            <div className="flex items-center justify-between px-2 py-4">
                                <p className="text-sm text-muted-foreground">
                                    Showing {properties.meta.from} to {properties.meta.to} of{' '}
                                    {properties.meta.total} results
                                </p>
                                <div className="flex gap-2">
                                    {properties.links.prev && (
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={properties.links.prev}>Previous</Link>
                                        </Button>
                                    )}
                                    {properties.links.next && (
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={properties.links.next}>Next</Link>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
