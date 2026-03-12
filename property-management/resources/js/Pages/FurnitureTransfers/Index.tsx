import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeftRight, Eye } from 'lucide-react';

import DashboardLayout from '@/Layouts/DashboardLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { PaginatedData, PageProps, Property, FurnitureTransfer } from '@/types';

interface Props extends PageProps {
    transfers: PaginatedData<FurnitureTransfer>;
    properties: Property[];
    selectedPropertyId: string | null;
    selectedFurnitureId: string | null;
}

const transferTypeLabels: Record<string, string> = {
    room_to_room: 'Room to Room',
    property_to_property: 'Property to Property',
    to_storage: 'To Storage',
    from_storage: 'From Storage',
};

export default function FurnitureTransfersIndex({ transfers, properties, selectedPropertyId, selectedFurnitureId }: Props) {
    const handlePropertyChange = (value: string) => {
        router.get(value === 'all' ? '/furniture-transfers' : `/furniture-transfers?property_id=${value}`);
    };

    return (
        <DashboardLayout>
            <Head title="Furniture Transfers" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Furniture Transfers</h1>
                        <p className="text-muted-foreground">Track furniture movement history</p>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Transfer History</CardTitle>
                                <CardDescription>All furniture transfers across properties</CardDescription>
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
                        {transfers.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <ArrowLeftRight className="h-12 w-12 text-muted-foreground/50" />
                                <h3 className="mt-4 text-lg font-semibold">No transfers yet</h3>
                                <p className="mt-2 text-sm text-muted-foreground">Furniture transfers will appear here</p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Furniture</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>From</TableHead>
                                        <TableHead>To</TableHead>
                                        <TableHead>Transferred By</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transfers.data.map((transfer) => (
                                        <TableRow key={transfer.id}>
                                            <TableCell>{new Date(transfer.transfer_date).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <Link href={`/furniture/${transfer.furniture?.id}`} className="font-medium hover:underline">
                                                    {transfer.furniture?.name}
                                                </Link>
                                            </TableCell>
                                            <TableCell>{transferTypeLabels[transfer.transfer_type]}</TableCell>
                                            <TableCell>
                                                {transfer.from_property?.name}
                                                {transfer.from_room && ` - Room ${transfer.from_room.room_number}`}
                                            </TableCell>
                                            <TableCell>
                                                {transfer.to_property?.name}
                                                {transfer.to_room && ` - Room ${transfer.to_room.room_number}`}
                                            </TableCell>
                                            <TableCell>{transfer.transferred_by_user?.name || '-'}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={`/furniture-transfers/${transfer.id}`}>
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
