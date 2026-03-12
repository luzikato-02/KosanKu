import { Head, Link, router } from '@inertiajs/react';
import { Sofa, Plus, Eye, Edit, Trash2, MoreHorizontal, ArrowLeftRight } from 'lucide-react';

import DashboardLayout from '@/Layouts/DashboardLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/Components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/Components/ui/alert-dialog';
import { PaginatedData, PageProps, Property, Room, Furniture } from '@/types';

interface Props extends PageProps {
    furniture: PaginatedData<Furniture>;
    properties: Property[];
    rooms: Room[];
    selectedPropertyId: string | null;
    selectedRoomId: string | null;
    selectedStatus: string | null;
}

const conditionVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
    new: 'success',
    good: 'default',
    fair: 'secondary',
    poor: 'warning',
    damaged: 'destructive',
};

export default function FurnitureIndex({ furniture, properties, rooms, selectedPropertyId, selectedRoomId, selectedStatus }: Props) {
    const handlePropertyChange = (value: string) => {
        router.get(value === 'all' ? '/furniture' : `/furniture?property_id=${value}`);
    };

    const handleDelete = (id: number) => {
        router.delete(`/furniture/${id}`);
    };

    return (
        <DashboardLayout>
            <Head title="Furniture" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Furniture</h1>
                        <p className="text-muted-foreground">Manage furniture inventory across properties</p>
                    </div>
                    <Button asChild>
                        <Link href={`/furniture/create${selectedPropertyId ? `?property_id=${selectedPropertyId}` : ''}`}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Furniture
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>All Furniture</CardTitle>
                                <CardDescription>Filter and manage furniture inventory</CardDescription>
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
                        {furniture.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Sofa className="h-12 w-12 text-muted-foreground/50" />
                                <h3 className="mt-4 text-lg font-semibold">No furniture yet</h3>
                                <p className="mt-2 text-sm text-muted-foreground">Start tracking your furniture inventory</p>
                                <Button className="mt-4" asChild>
                                    <Link href="/furniture/create">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Furniture
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Condition</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {furniture.data.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>
                                                <Link href={`/furniture/${item.id}`} className="font-medium hover:underline">
                                                    {item.name}
                                                </Link>
                                                {item.code && <p className="text-xs text-muted-foreground">{item.code}</p>}
                                            </TableCell>
                                            <TableCell className="capitalize">{item.category}</TableCell>
                                            <TableCell>
                                                <Link href={`/properties/${item.property?.id}`} className="hover:underline">
                                                    {item.property?.name}
                                                </Link>
                                                {item.room && <p className="text-xs text-muted-foreground">Room {item.room.room_number}</p>}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={conditionVariants[item.condition]}>{item.condition}</Badge>
                                            </TableCell>
                                            <TableCell className="capitalize">{item.status.replace('_', ' ')}</TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/furniture/${item.id}`}>
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                View
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/furniture/${item.id}/edit`}>
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/furniture/${item.id}/transfer`}>
                                                                <ArrowLeftRight className="mr-2 h-4 w-4" />
                                                                Transfer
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
                                                                    <AlertDialogTitle>Delete Furniture</AlertDialogTitle>
                                                                    <AlertDialogDescription>
                                                                        Are you sure you want to delete "{item.name}"? This action cannot be undone.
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
