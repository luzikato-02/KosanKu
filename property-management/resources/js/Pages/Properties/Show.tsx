import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Edit,
    Trash2,
    Plus,
    Building2,
    DoorOpen,
    Sofa,
    Wrench,
    MapPin,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { PageProps, Property } from '@/types';

interface Props extends PageProps {
    property: Property;
}

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
    active: 'success',
    inactive: 'secondary',
    under_maintenance: 'warning',
    available: 'success',
    occupied: 'default',
    maintenance: 'warning',
    reserved: 'secondary',
};

const typeLabels: Record<string, string> = {
    apartment: 'Apartment',
    house: 'House',
    commercial: 'Commercial',
    kost: 'Kost',
    villa: 'Villa',
    other: 'Other',
};

export default function PropertiesShow({ property }: Props) {
    const handleDelete = () => {
        router.delete(`/properties/${property.id}`);
    };

    return (
        <DashboardLayout>
            <Head title={property.name} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" asChild>
                            <Link href="/properties">
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-3xl font-bold tracking-tight">
                                    {property.name}
                                </h1>
                                <Badge variant={statusVariants[property.status]}>
                                    {property.status.replace('_', ' ')}
                                </Badge>
                            </div>
                            <p className="flex items-center gap-1 text-muted-foreground">
                                <MapPin className="h-4 w-4" />
                                {property.city}, {property.state || property.country}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={`/properties/${property.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                            </Link>
                        </Button>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Property</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Are you sure you want to delete "{property.name}"? This will
                                        also delete all associated rooms, furniture, and maintenance
                                        records. This action cannot be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={handleDelete}
                                        className="bg-red-600 hover:bg-red-700"
                                    >
                                        Delete
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
                            <DoorOpen className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{property.total_rooms}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Available</CardTitle>
                            <DoorOpen className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {property.rooms?.filter((r) => r.status === 'available').length || 0}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Furniture</CardTitle>
                            <Sofa className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {property.furniture?.length || 0}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending Maintenance</CardTitle>
                            <Wrench className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">
                                {property.maintenance_items?.filter((m) => m.status === 'pending').length || 0}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Content Tabs */}
                <Tabs defaultValue="details" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="details">Details</TabsTrigger>
                        <TabsTrigger value="rooms">Rooms</TabsTrigger>
                        <TabsTrigger value="furniture">Furniture</TabsTrigger>
                        <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
                    </TabsList>

                    <TabsContent value="details">
                        <Card>
                            <CardHeader>
                                <CardTitle>Property Details</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Type</h4>
                                        <p>{typeLabels[property.type]}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Total Area</h4>
                                        <p>{property.total_area ? `${property.total_area} m²` : '-'}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
                                        <p className="text-sm">{property.description || '-'}</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Full Address</h4>
                                        <p className="text-sm">{property.address}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">City</h4>
                                        <p>{property.city}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">State/Province</h4>
                                        <p>{property.state || '-'}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Postal Code</h4>
                                        <p>{property.postal_code || '-'}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Country</h4>
                                        <p>{property.country}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="rooms">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Rooms</CardTitle>
                                    <CardDescription>All rooms in this property</CardDescription>
                                </div>
                                <Button asChild>
                                    <Link href={`/rooms/create?property_id=${property.id}`}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Room
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {property.rooms && property.rooms.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Room Number</TableHead>
                                                <TableHead>Type</TableHead>
                                                <TableHead>Floor</TableHead>
                                                <TableHead>Monthly Rent</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {property.rooms.map((room) => (
                                                <TableRow key={room.id}>
                                                    <TableCell>
                                                        <Link
                                                            href={`/rooms/${room.id}`}
                                                            className="font-medium hover:underline"
                                                        >
                                                            {room.room_number}
                                                            {room.name && ` - ${room.name}`}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell className="capitalize">{room.type}</TableCell>
                                                    <TableCell>{room.floor}</TableCell>
                                                    <TableCell>
                                                        Rp {room.monthly_rent?.toLocaleString()}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant={statusVariants[room.status]}>
                                                            {room.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button variant="ghost" size="sm" asChild>
                                                            <Link href={`/rooms/${room.id}`}>View</Link>
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-8 text-center">
                                        <DoorOpen className="h-12 w-12 text-muted-foreground/50" />
                                        <p className="mt-2 text-sm text-muted-foreground">
                                            No rooms added yet
                                        </p>
                                        <Button className="mt-4" asChild>
                                            <Link href={`/rooms/create?property_id=${property.id}`}>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Add Room
                                            </Link>
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="furniture">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Furniture</CardTitle>
                                    <CardDescription>Furniture inventory in this property</CardDescription>
                                </div>
                                <Button asChild>
                                    <Link href={`/furniture/create?property_id=${property.id}`}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Furniture
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {property.furniture && property.furniture.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Category</TableHead>
                                                <TableHead>Location</TableHead>
                                                <TableHead>Condition</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {property.furniture.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        <Link
                                                            href={`/furniture/${item.id}`}
                                                            className="font-medium hover:underline"
                                                        >
                                                            {item.name}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell className="capitalize">{item.category}</TableCell>
                                                    <TableCell>
                                                        {item.room ? `Room ${item.room.room_number}` : 'Storage'}
                                                    </TableCell>
                                                    <TableCell className="capitalize">{item.condition}</TableCell>
                                                    <TableCell className="text-right">
                                                        <Button variant="ghost" size="sm" asChild>
                                                            <Link href={`/furniture/${item.id}`}>View</Link>
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-8 text-center">
                                        <Sofa className="h-12 w-12 text-muted-foreground/50" />
                                        <p className="mt-2 text-sm text-muted-foreground">
                                            No furniture added yet
                                        </p>
                                        <Button className="mt-4" asChild>
                                            <Link href={`/furniture/create?property_id=${property.id}`}>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Add Furniture
                                            </Link>
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="maintenance">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Maintenance</CardTitle>
                                    <CardDescription>Recent maintenance items</CardDescription>
                                </div>
                                <Button asChild>
                                    <Link href={`/maintenance/create?property_id=${property.id}`}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Maintenance
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {property.maintenance_items && property.maintenance_items.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Title</TableHead>
                                                <TableHead>Category</TableHead>
                                                <TableHead>Priority</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {property.maintenance_items.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        <Link
                                                            href={`/maintenance/${item.id}`}
                                                            className="font-medium hover:underline"
                                                        >
                                                            {item.title}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell className="capitalize">
                                                        {item.category.replace('_', ' ')}
                                                    </TableCell>
                                                    <TableCell className="capitalize">{item.priority}</TableCell>
                                                    <TableCell className="capitalize">{item.status}</TableCell>
                                                    <TableCell className="text-right">
                                                        <Button variant="ghost" size="sm" asChild>
                                                            <Link href={`/maintenance/${item.id}`}>View</Link>
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-8 text-center">
                                        <Wrench className="h-12 w-12 text-muted-foreground/50" />
                                        <p className="mt-2 text-sm text-muted-foreground">
                                            No maintenance items
                                        </p>
                                        <Button className="mt-4" asChild>
                                            <Link href={`/maintenance/create?property_id=${property.id}`}>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Add Maintenance
                                            </Link>
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
}
