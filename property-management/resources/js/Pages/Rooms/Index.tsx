import { Head, Link, router } from '@inertiajs/react';
import { DoorOpen, Plus, Eye, Edit, Trash2, MoreHorizontal } from 'lucide-react';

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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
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
import { PaginatedData, PageProps, Property, Room } from '@/types';

interface Props extends PageProps {
    rooms: PaginatedData<Room>;
    properties: Property[];
    selectedPropertyId: string | null;
}

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
    available: 'success',
    occupied: 'default',
    maintenance: 'warning',
    reserved: 'secondary',
};

export default function RoomsIndex({ rooms, properties, selectedPropertyId }: Props) {
    const handlePropertyChange = (value: string) => {
        const url = value === 'all' ? '/rooms' : `/rooms?property_id=${value}`;
        router.get(url);
    };

    const handleDelete = (id: number) => {
        router.delete(`/rooms/${id}`);
    };

    return (
        <DashboardLayout>
            <Head title="Rooms" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Rooms</h1>
                        <p className="text-muted-foreground">
                            Manage rooms across all properties
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={`/rooms/create${selectedPropertyId ? `?property_id=${selectedPropertyId}` : ''}`}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Room
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>All Rooms</CardTitle>
                                <CardDescription>
                                    Filter and manage rooms
                                </CardDescription>
                            </div>
                            <Select
                                value={selectedPropertyId || 'all'}
                                onValueChange={handlePropertyChange}
                            >
                                <SelectTrigger className="w-[200px]">
                                    <SelectValue placeholder="Select property" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Properties</SelectItem>
                                    {properties.map((property) => (
                                        <SelectItem key={property.id} value={property.id.toString()}>
                                            {property.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {rooms.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <DoorOpen className="h-12 w-12 text-muted-foreground/50" />
                                <h3 className="mt-4 text-lg font-semibold">No rooms yet</h3>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Get started by adding your first room
                                </p>
                                <Button className="mt-4" asChild>
                                    <Link href="/rooms/create">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Room
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Room</TableHead>
                                        <TableHead>Property</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Floor</TableHead>
                                        <TableHead>Monthly Rent</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {rooms.data.map((room) => (
                                        <TableRow key={room.id}>
                                            <TableCell>
                                                <Link
                                                    href={`/rooms/${room.id}`}
                                                    className="font-medium hover:underline"
                                                >
                                                    {room.room_number}
                                                    {room.name && <span className="text-muted-foreground"> - {room.name}</span>}
                                                </Link>
                                            </TableCell>
                                            <TableCell>
                                                <Link href={`/properties/${room.property?.id}`} className="hover:underline">
                                                    {room.property?.name}
                                                </Link>
                                            </TableCell>
                                            <TableCell className="capitalize">{room.type}</TableCell>
                                            <TableCell>{room.floor}</TableCell>
                                            <TableCell>Rp {room.monthly_rent?.toLocaleString()}</TableCell>
                                            <TableCell>
                                                <Badge variant={statusVariants[room.status]}>
                                                    {room.status}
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
                                                            <Link href={`/rooms/${room.id}`}>
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                View
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/rooms/${room.id}/edit`}>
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
                                                                    <AlertDialogTitle>Delete Room</AlertDialogTitle>
                                                                    <AlertDialogDescription>
                                                                        Are you sure you want to delete this room? This action cannot be undone.
                                                                    </AlertDialogDescription>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter>
                                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                    <AlertDialogAction
                                                                        onClick={() => handleDelete(room.id)}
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

                        {rooms.meta.last_page > 1 && (
                            <div className="flex items-center justify-between px-2 py-4">
                                <p className="text-sm text-muted-foreground">
                                    Showing {rooms.meta.from} to {rooms.meta.to} of {rooms.meta.total} results
                                </p>
                                <div className="flex gap-2">
                                    {rooms.links.prev && (
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={rooms.links.prev}>Previous</Link>
                                        </Button>
                                    )}
                                    {rooms.links.next && (
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={rooms.links.next}>Next</Link>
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
