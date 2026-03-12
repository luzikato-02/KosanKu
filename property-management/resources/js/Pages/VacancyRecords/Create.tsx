import { Head, Link, useForm, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';

import DashboardLayout from '@/Layouts/DashboardLayout';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { PageProps, Property, Room } from '@/types';

interface Props extends PageProps {
    properties: Property[];
    rooms: Room[];
    selectedPropertyId: string | null;
    selectedRoomId: string | null;
}

const changeTypes = [
    { value: 'check_in', label: 'Check In' },
    { value: 'check_out', label: 'Check Out' },
    { value: 'status_change', label: 'Status Change' },
];

const statusOptions = [
    { value: 'available', label: 'Available' },
    { value: 'occupied', label: 'Occupied' },
    { value: 'maintenance', label: 'Under Maintenance' },
    { value: 'reserved', label: 'Reserved' },
];

export default function VacancyRecordsCreate({ properties, rooms: initialRooms, selectedPropertyId, selectedRoomId }: Props) {
    const [rooms, setRooms] = useState<Room[]>(initialRooms);
    
    const { data, setData, post, processing, errors } = useForm({
        room_id: selectedRoomId || '',
        change_type: 'status_change',
        new_status: 'available',
        tenant_name: '',
        tenant_phone: '',
        tenant_email: '',
        check_in_date: '',
        check_out_date: '',
        rent_amount: '',
        notes: '',
    });

    const [propertyId, setPropertyId] = useState(selectedPropertyId || '');

    useEffect(() => {
        if (propertyId && propertyId !== selectedPropertyId) {
            fetch(`/api/properties/${propertyId}/rooms`)
                .then(res => res.json())
                .then(data => setRooms(data));
        }
    }, [propertyId]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/vacancy-records');
    };

    return (
        <DashboardLayout>
            <Head title="Record Vacancy Change" />

            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/vacancy-records">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Record Vacancy Change</h1>
                        <p className="text-muted-foreground">Record a check-in, check-out, or status change</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Room & Status</CardTitle>
                                <CardDescription>Select the room and new status</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Property *</Label>
                                    <Select value={propertyId} onValueChange={setPropertyId}>
                                        <SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger>
                                        <SelectContent>
                                            {properties.map((property) => (
                                                <SelectItem key={property.id} value={property.id.toString()}>{property.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Room *</Label>
                                    <Select value={data.room_id} onValueChange={(value) => setData('room_id', value)} disabled={!propertyId}>
                                        <SelectTrigger><SelectValue placeholder="Select room" /></SelectTrigger>
                                        <SelectContent>
                                            {rooms.map((room) => (
                                                <SelectItem key={room.id} value={room.id.toString()}>
                                                    {room.room_number} {room.name && `- ${room.name}`} ({room.status})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.room_id && <p className="text-sm text-red-500">{errors.room_id}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label>Change Type *</Label>
                                    <Select value={data.change_type} onValueChange={(value) => setData('change_type', value)}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {changeTypes.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>New Status *</Label>
                                    <Select value={data.new_status} onValueChange={(value) => setData('new_status', value)}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {statusOptions.map((status) => (
                                                <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Tenant Information</CardTitle>
                                <CardDescription>Optional tenant details</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="tenant_name">Tenant Name</Label>
                                    <Input id="tenant_name" value={data.tenant_name} onChange={(e) => setData('tenant_name', e.target.value)} />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="tenant_phone">Phone</Label>
                                        <Input id="tenant_phone" value={data.tenant_phone} onChange={(e) => setData('tenant_phone', e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="tenant_email">Email</Label>
                                        <Input id="tenant_email" type="email" value={data.tenant_email} onChange={(e) => setData('tenant_email', e.target.value)} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="check_in_date">Check-in Date</Label>
                                        <Input id="check_in_date" type="date" value={data.check_in_date} onChange={(e) => setData('check_in_date', e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="check_out_date">Check-out Date</Label>
                                        <Input id="check_out_date" type="date" value={data.check_out_date} onChange={(e) => setData('check_out_date', e.target.value)} />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="rent_amount">Rent Amount (Rp)</Label>
                                    <Input id="rent_amount" type="number" value={data.rent_amount} onChange={(e) => setData('rent_amount', e.target.value)} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <Textarea id="notes" value={data.notes} onChange={(e) => setData('notes', e.target.value)} rows={3} />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="mt-6 flex justify-end gap-4">
                        <Button variant="outline" asChild>
                            <Link href="/vacancy-records">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Recording...' : 'Record Change'}
                        </Button>
                    </div>
                </form>
            </div>
        </DashboardLayout>
    );
}
