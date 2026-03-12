export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    role: 'owner' | 'staff';
    phone?: string;
}

export interface Property {
    id: number;
    name: string;
    address: string;
    city: string;
    state?: string;
    postal_code?: string;
    country: string;
    type: 'apartment' | 'house' | 'commercial' | 'kost' | 'villa' | 'other';
    description?: string;
    total_rooms: number;
    total_area?: number;
    image?: string;
    status: 'active' | 'inactive' | 'under_maintenance';
    user_id: number;
    created_at: string;
    updated_at: string;
    rooms_count?: number;
    available_rooms_count?: number;
    occupied_rooms_count?: number;
    rooms?: Room[];
    furniture?: Furniture[];
    maintenance_items?: MaintenanceItem[];
}

export interface Room {
    id: number;
    property_id: number;
    room_number: string;
    name?: string;
    type: 'single' | 'double' | 'suite' | 'studio' | 'master' | 'other';
    floor: number;
    area?: number;
    monthly_rent: number;
    description?: string;
    amenities?: string[];
    status: 'available' | 'occupied' | 'maintenance' | 'reserved';
    image?: string;
    created_at: string;
    updated_at: string;
    full_name?: string;
    property?: Property;
    furniture?: Furniture[];
    vacancy_records?: VacancyRecord[];
    maintenance_items?: MaintenanceItem[];
    furniture_count?: number;
}

export interface VacancyRecord {
    id: number;
    room_id: number;
    change_type: 'check_in' | 'check_out' | 'status_change';
    previous_status?: 'available' | 'occupied' | 'maintenance' | 'reserved';
    new_status: 'available' | 'occupied' | 'maintenance' | 'reserved';
    tenant_name?: string;
    tenant_phone?: string;
    tenant_email?: string;
    check_in_date?: string;
    check_out_date?: string;
    rent_amount?: number;
    notes?: string;
    recorded_by?: number;
    created_at: string;
    updated_at: string;
    room?: Room;
    recorded_by_user?: User;
}

export interface Furniture {
    id: number;
    name: string;
    code?: string;
    category: 'bed' | 'desk' | 'chair' | 'wardrobe' | 'table' | 'sofa' | 'appliance' | 'electronics' | 'lighting' | 'storage' | 'decoration' | 'other';
    description?: string;
    brand?: string;
    model?: string;
    purchase_date?: string;
    purchase_price?: number;
    condition: 'new' | 'good' | 'fair' | 'poor' | 'damaged';
    image?: string;
    property_id: number;
    room_id?: number;
    status: 'in_use' | 'in_storage' | 'disposed' | 'transferred';
    notes?: string;
    created_at: string;
    updated_at: string;
    location?: string;
    property?: Property;
    room?: Room;
    transfers?: FurnitureTransfer[];
}

export interface FurnitureTransfer {
    id: number;
    furniture_id: number;
    from_property_id?: number;
    from_room_id?: number;
    to_property_id?: number;
    to_room_id?: number;
    transfer_type: 'room_to_room' | 'property_to_property' | 'to_storage' | 'from_storage';
    transfer_date: string;
    reason?: string;
    condition_before?: 'new' | 'good' | 'fair' | 'poor' | 'damaged';
    condition_after?: 'new' | 'good' | 'fair' | 'poor' | 'damaged';
    notes?: string;
    transferred_by?: number;
    created_at: string;
    updated_at: string;
    source_location?: string;
    destination_location?: string;
    furniture?: Furniture;
    from_property?: Property;
    from_room?: Room;
    to_property?: Property;
    to_room?: Room;
    transferred_by_user?: User;
}

export interface MaintenanceItem {
    id: number;
    title: string;
    category: 'plumbing' | 'electrical' | 'hvac' | 'painting' | 'flooring' | 'roofing' | 'appliance' | 'structural' | 'cleaning' | 'pest_control' | 'landscaping' | 'security' | 'general' | 'other';
    description?: string;
    property_id: number;
    room_id?: number;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'on_hold';
    requested_date: string;
    scheduled_date?: string;
    completed_date?: string;
    estimated_cost?: number;
    actual_cost?: number;
    vendor_name?: string;
    vendor_phone?: string;
    invoice_number?: string;
    work_performed?: string;
    images?: string[];
    requested_by?: number;
    assigned_to?: number;
    notes?: string;
    created_at: string;
    updated_at: string;
    location?: string;
    property?: Property;
    room?: Room;
    requested_by_user?: User;
    assigned_to_user?: User;
}

export interface PeriodicMaintenance {
    id: number;
    title: string;
    category: 'plumbing' | 'electrical' | 'hvac' | 'painting' | 'flooring' | 'roofing' | 'appliance' | 'structural' | 'cleaning' | 'pest_control' | 'landscaping' | 'security' | 'general' | 'other';
    description?: string;
    property_id: number;
    room_id?: number;
    frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
    interval_value: number;
    start_date: string;
    end_date?: string;
    next_due_date: string;
    last_completed_date?: string;
    estimated_cost?: number;
    vendor_name?: string;
    vendor_phone?: string;
    checklist?: string;
    is_active: boolean;
    reminder_days_before: number;
    created_by?: number;
    notes?: string;
    created_at: string;
    updated_at: string;
    location?: string;
    property?: Property;
    room?: Room;
    created_by_user?: User;
}

export interface PaginatedData<T> {
    data: T[];
    links: {
        first: string;
        last: string;
        prev: string | null;
        next: string | null;
    };
    meta: {
        current_page: number;
        from: number;
        last_page: number;
        path: string;
        per_page: number;
        to: number;
        total: number;
    };
}

export interface DashboardStats {
    total_properties: number;
    total_rooms: number;
    available_rooms: number;
    occupied_rooms: number;
    pending_maintenance: number;
    upcoming_maintenance: number;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    flash?: {
        success?: string;
        error?: string;
    };
};
