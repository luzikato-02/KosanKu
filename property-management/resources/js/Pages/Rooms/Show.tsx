import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Edit, Trash2, Plus, DoorOpen, Sofa, ClipboardList, Wrench } from 'lucide-react';

import DashboardLayout from '@/Layouts/DashboardLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/Components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { PageProps, Room } from '@/types';

interface Props extends PageProps {
    room: Room;
}

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
    available: 'success',
    occupied: 'default',
    maintenance: 'warning',
    reserved: 'secondary',
};

export default function RoomsShow({ room }: Props) {
    const handleDelete = () => {
        router.delete(`/rooms/${room.id}`);
    };

    return (
        <DashboardLayout>
            <Head title={`Room ${room.room_number}`} />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" asChild>
                            <Link href="/rooms">
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-3xl font-bold tracking-tight">
                                    Room {room.room_number}
                                    {room.name && ` - ${room.name}`}
                                </h1>
                                <Badge variant={statusVariants[room.status]}>{room.status}</Badge>
                            </div>
                            <p className="text-muted-foreground">
                                <Link href={`/properties/${room.property?.id}`} className="hover:underline">
                                    {room.property?.name}
                                </Link>
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={`/rooms/${room.id}/edit`}>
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
                                    <AlertDialogTitle>Delete Room</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Are you sure you want to delete this room? This action cannot be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                                        Delete
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Type</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold capitalize">{room.type}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Floor</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{room.floor}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Area</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{room.area ? `${room.area} m²` : '-'}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Monthly Rent</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">Rp {room.monthly_rent?.toLocaleString()}</div>
                        </CardContent>
                    </Card>
                </div>

                <Tabs defaultValue="details" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="details">Details</TabsTrigger>
                        <TabsTrigger value="vacancy">Vacancy History</TabsTrigger>
                        <TabsTrigger value="furniture">Furniture</TabsTrigger>
                        <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
                    </TabsList>

                    <TabsContent value="details">
                        <Card>
                            <CardHeader>
                                <CardTitle>Room Details</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
                                        <p className="mt-1">{room.description || '-'}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Amenities</h4>
                                        <div className="mt-1 flex flex-wrap gap-2">
                                            {room.amenities && room.amenities.length > 0 ? (
                                                room.amenities.map((amenity, index) => (
                                                    <Badge key={index} variant="outline">{amenity}</Badge>
                                                ))
                                            ) : (
                                                <span className="text-muted-foreground">-</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="vacancy">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Vacancy History</CardTitle>
                                    <CardDescription>Record of all vacancy changes</CardDescription>
                                </div>
                                <Button asChild>
                                    <Link href={`/vacancy-records/create?room_id=${room.id}&property_id=${room.property_id}`}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Record Change
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {room.vacancy_records && room.vacancy_records.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Type</TableHead>
                                                <TableHead>New Status</TableHead>
                                                <TableHead>Tenant</TableHead>
                                                <TableHead>Recorded By</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {room.vacancy_records.map((record) => (
                                                <TableRow key={record.id}>
                                                    <TableCell>{new Date(record.created_at).toLocaleDateString()}</TableCell>
                                                    <TableCell className="capitalize">{record.change_type.replace('_', ' ')}</TableCell>
                                                    <TableCell>
                                                        <Badge variant={statusVariants[record.new_status]}>{record.new_status}</Badge>
                                                    </TableCell>
                                                    <TableCell>{record.tenant_name || '-'}</TableCell>
                                                    <TableCell>{record.recorded_by_user?.name || '-'}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-8 text-center">
                                        <ClipboardList className="h-12 w-12 text-muted-foreground/50" />
                                        <p className="mt-2 text-sm text-muted-foreground">No vacancy records yet</p>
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
                                    <CardDescription>Furniture in this room</CardDescription>
                                </div>
                                <Button asChild>
                                    <Link href={`/furniture/create?room_id=${room.id}&property_id=${room.property_id}`}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Furniture
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {room.furniture && room.furniture.length > 0 ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Category</TableHead>
                                                <TableHead>Condition</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {room.furniture.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        <Link href={`/furniture/${item.id}`} className="font-medium hover:underline">
                                                            {item.name}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell className="capitalize">{item.category}</TableCell>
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
                                        <p className="mt-2 text-sm text-muted-foreground">No furniture in this room</p>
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
                                    <CardDescription>Maintenance items for this room</CardDescription>
                                </div>
                                <Button asChild>
                                    <Link href={`/maintenance/create?room_id=${room.id}&property_id=${room.property_id}`}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Maintenance
                                    </Link>
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {room.maintenance_items && room.maintenance_items.length > 0 ? (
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
                                            {room.maintenance_items.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        <Link href={`/maintenance/${item.id}`} className="font-medium hover:underline">
                                                            {item.title}
                                                        </Link>
                                                    </TableCell>
                                                    <TableCell className="capitalize">{item.category.replace('_', ' ')}</TableCell>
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
                                        <p className="mt-2 text-sm text-muted-foreground">No maintenance items</p>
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
