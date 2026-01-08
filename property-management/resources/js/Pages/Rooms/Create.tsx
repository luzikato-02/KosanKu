import { Head, Link, useForm, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';

import DashboardLayout from '@/Layouts/DashboardLayout';
import { Button } from '@/Components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Textarea } from '@/Components/ui/textarea';
import { PageProps, Property } from '@/types';

interface Props extends PageProps {
    properties: Property[];
    selectedPropertyId: string | null;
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

export default function RoomsCreate({ properties, selectedPropertyId }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        property_id: selectedPropertyId || '',
        room_number: '',
        name: '',
        type: 'single',
        floor: '1',
        area: '',
        monthly_rent: '',
        description: '',
        status: 'available',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/rooms');
    };

    return (
        <DashboardLayout>
            <Head title="Add Room" />

            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/rooms">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Add Room</h1>
                        <p className="text-muted-foreground">
                            Add a new room to your property
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Room Information</CardTitle>
                            <CardDescription>Enter the details for the new room</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="property_id">Property *</Label>
                                    <Select
                                        value={data.property_id}
                                        onValueChange={(value) => setData('property_id', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select property" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {properties.map((property) => (
                                                <SelectItem key={property.id} value={property.id.toString()}>
                                                    {property.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.property_id && (
                                        <p className="text-sm text-red-500">{errors.property_id}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="room_number">Room Number *</Label>
                                    <Input
                                        id="room_number"
                                        value={data.room_number}
                                        onChange={(e) => setData('room_number', e.target.value)}
                                        placeholder="e.g., 101"
                                    />
                                    {errors.room_number && (
                                        <p className="text-sm text-red-500">{errors.room_number}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="name">Room Name</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g., Deluxe Room"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="type">Room Type *</Label>
                                    <Select
                                        value={data.type}
                                        onValueChange={(value) => setData('type', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {roomTypes.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>
                                                    {type.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="floor">Floor *</Label>
                                    <Input
                                        id="floor"
                                        type="number"
                                        value={data.floor}
                                        onChange={(e) => setData('floor', e.target.value)}
                                    />
                                    {errors.floor && (
                                        <p className="text-sm text-red-500">{errors.floor}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="area">Area (m²)</Label>
                                    <Input
                                        id="area"
                                        type="number"
                                        step="0.01"
                                        value={data.area}
                                        onChange={(e) => setData('area', e.target.value)}
                                        placeholder="e.g., 20"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="monthly_rent">Monthly Rent (Rp) *</Label>
                                    <Input
                                        id="monthly_rent"
                                        type="number"
                                        value={data.monthly_rent}
                                        onChange={(e) => setData('monthly_rent', e.target.value)}
                                        placeholder="e.g., 1500000"
                                    />
                                    {errors.monthly_rent && (
                                        <p className="text-sm text-red-500">{errors.monthly_rent}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status *</Label>
                                    <Select
                                        value={data.status}
                                        onValueChange={(value) => setData('status', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {statusOptions.map((status) => (
                                                <SelectItem key={status.value} value={status.value}>
                                                    {status.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Describe the room..."
                                    rows={3}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="mt-6 flex justify-end gap-4">
                        <Button variant="outline" asChild>
                            <Link href="/rooms">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Creating...' : 'Create Room'}
                        </Button>
                    </div>
                </form>
            </div>
        </DashboardLayout>
    );
}
