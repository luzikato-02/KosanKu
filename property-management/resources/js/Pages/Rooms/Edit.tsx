import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import DashboardLayout from '@/Layouts/DashboardLayout';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { PageProps, Property, Room } from '@/types';

interface Props extends PageProps {
    room: Room;
    properties: Property[];
}

const roomTypes = [
    { value: 'single', label: 'Single' },
    { value: 'double', label: 'Double' },
    { value: 'suite', label: 'Suite' },
    { value: 'studio', label: 'Studio' },
    { value: 'master', label: 'Master' },
    { value: 'other', label: 'Other' },
];

const statusOptions = [
    { value: 'available', label: 'Available' },
    { value: 'occupied', label: 'Occupied' },
    { value: 'maintenance', label: 'Under Maintenance' },
    { value: 'reserved', label: 'Reserved' },
];

export default function RoomsEdit({ room, properties }: Props) {
    const { data, setData, put, processing, errors } = useForm<{
        room_number: string;
        name: string;
        type: string;
        floor: string;
        area: string;
        monthly_rent: string;
        description: string;
        status: string;
    }>({
        room_number: room.room_number,
        name: room.name || '',
        type: room.type,
        floor: room.floor.toString(),
        area: room.area?.toString() || '',
        monthly_rent: room.monthly_rent?.toString() || '',
        description: room.description || '',
        status: room.status,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/rooms/${room.id}`);
    };

    return (
        <DashboardLayout>
            <Head title={`Edit Room ${room.room_number}`} />

            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href={`/rooms/${room.id}`}>
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Edit Room</h1>
                        <p className="text-muted-foreground">Update room {room.room_number} details</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Room Information</CardTitle>
                            <CardDescription>Update the room details</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="room_number">Room Number *</Label>
                                    <Input id="room_number" value={data.room_number} onChange={(e) => setData('room_number', e.target.value)} />
                                    {errors.room_number && <p className="text-sm text-red-500">{errors.room_number}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="name">Room Name</Label>
                                    <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="type">Room Type *</Label>
                                    <Select value={data.type} onValueChange={(value) => setData('type', value)}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {roomTypes.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="floor">Floor *</Label>
                                    <Input id="floor" type="number" value={data.floor} onChange={(e) => setData('floor', e.target.value)} />
                                    {errors.floor && <p className="text-sm text-red-500">{errors.floor}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="area">Area (m²)</Label>
                                    <Input id="area" type="number" step="0.01" value={data.area} onChange={(e) => setData('area', e.target.value)} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="monthly_rent">Monthly Rent (Rp) *</Label>
                                    <Input id="monthly_rent" type="number" value={data.monthly_rent} onChange={(e) => setData('monthly_rent', e.target.value)} />
                                    {errors.monthly_rent && <p className="text-sm text-red-500">{errors.monthly_rent}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status *</Label>
                                    <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {statusOptions.map((status) => (
                                                <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea id="description" value={data.description} onChange={(e) => setData('description', e.target.value)} rows={3} />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="mt-6 flex justify-end gap-4">
                        <Button variant="outline" asChild>
                            <Link href={`/rooms/${room.id}`}>Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </div>
        </DashboardLayout>
    );
}
