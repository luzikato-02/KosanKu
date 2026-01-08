import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import DashboardLayout from '@/Layouts/DashboardLayout';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { PageProps, VacancyRecord } from '@/types';

interface Props extends PageProps {
    record: VacancyRecord;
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

export default function VacancyRecordsShow({ record }: Props) {
    return (
        <DashboardLayout>
            <Head title="Vacancy Record Details" />

            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/vacancy-records">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Vacancy Record</h1>
                        <p className="text-muted-foreground">
                            {record.room?.property?.name} - Room {record.room?.room_number}
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Change Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Change Type</h4>
                                <p className="mt-1">{changeTypeLabels[record.change_type]}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Previous Status</h4>
                                <Badge variant={statusVariants[record.previous_status || 'available']} className="mt-1">
                                    {record.previous_status || '-'}
                                </Badge>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">New Status</h4>
                                <Badge variant={statusVariants[record.new_status]} className="mt-1">
                                    {record.new_status}
                                </Badge>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Recorded By</h4>
                                <p className="mt-1">{record.recorded_by_user?.name || '-'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Recorded At</h4>
                                <p className="mt-1">{new Date(record.created_at).toLocaleString()}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Tenant Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Tenant Name</h4>
                                <p className="mt-1">{record.tenant_name || '-'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Phone</h4>
                                <p className="mt-1">{record.tenant_phone || '-'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Email</h4>
                                <p className="mt-1">{record.tenant_email || '-'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Check-in Date</h4>
                                <p className="mt-1">{record.check_in_date ? new Date(record.check_in_date).toLocaleDateString() : '-'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Check-out Date</h4>
                                <p className="mt-1">{record.check_out_date ? new Date(record.check_out_date).toLocaleDateString() : '-'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Rent Amount</h4>
                                <p className="mt-1">{record.rent_amount ? `Rp ${record.rent_amount.toLocaleString()}` : '-'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Notes</h4>
                                <p className="mt-1 text-sm">{record.notes || '-'}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
}
