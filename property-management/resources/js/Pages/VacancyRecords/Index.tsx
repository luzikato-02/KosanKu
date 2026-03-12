import { Head, Link, router } from '@inertiajs/react';
import { ClipboardList, Plus, Eye } from 'lucide-react';

import DashboardLayout from '@/Layouts/DashboardLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { PaginatedData, PageProps, Property, Room, VacancyRecord } from '@/types';

interface Props extends PageProps {
    records: PaginatedData<VacancyRecord>;
    properties: Property[];
    rooms: Room[];
    selectedPropertyId: string | null;
    selectedRoomId: string | null;
}

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
    available: 'success',
    occupied: 'default',
    maintenance: 'warning',
    reserved: 'secondary',
};

const changeTypeLabels: Record<string, string> = {
    check_in: 'Check In',
    check_out: 'Check Out',
    status_change: 'Status Change',
};

export default function VacancyRecordsIndex({ records, properties, rooms, selectedPropertyId, selectedRoomId }: Props) {
    const handlePropertyChange = (value: string) => {
        router.get(value === 'all' ? '/vacancy-records' : `/vacancy-records?property_id=${value}`);
    };

    return (
        <DashboardLayout>
            <Head title="Vacancy Records" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Vacancy Records</h1>
                        <p className="text-muted-foreground">Track room occupancy changes</p>
                    </div>
                    <Button asChild>
                        <Link href={`/vacancy-records/create${selectedPropertyId ? `?property_id=${selectedPropertyId}` : ''}`}>
                            <Plus className="mr-2 h-4 w-4" />
                            Record Change
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>All Records</CardTitle>
                                <CardDescription>History of room vacancy changes</CardDescription>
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
                        {records.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <ClipboardList className="h-12 w-12 text-muted-foreground/50" />
                                <h3 className="mt-4 text-lg font-semibold">No records yet</h3>
                                <p className="mt-2 text-sm text-muted-foreground">Start recording vacancy changes</p>
                                <Button className="mt-4" asChild>
                                    <Link href="/vacancy-records/create">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Record Change
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Property</TableHead>
                                        <TableHead>Room</TableHead>
                                        <TableHead>Change Type</TableHead>
                                        <TableHead>New Status</TableHead>
                                        <TableHead>Tenant</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {records.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.created_at).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <Link href={`/properties/${record.room?.property?.id}`} className="hover:underline">
                                                    {record.room?.property?.name}
                                                </Link>
                                            </TableCell>
                                            <TableCell>
                                                <Link href={`/rooms/${record.room?.id}`} className="hover:underline">
                                                    {record.room?.room_number}
                                                </Link>
                                            </TableCell>
                                            <TableCell>{changeTypeLabels[record.change_type]}</TableCell>
                                            <TableCell>
                                                <Badge variant={statusVariants[record.new_status]}>{record.new_status}</Badge>
                                            </TableCell>
                                            <TableCell>{record.tenant_name || '-'}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={`/vacancy-records/${record.id}`}>
                                                        <Eye className="mr-2 h-4 w-4" />
                                                        View
                                                    </Link>
                                                </Button>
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
