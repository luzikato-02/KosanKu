<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Property;
use App\Models\Room;
use App\Models\Furniture;
use App\Models\MaintenanceItem;
use App\Models\PeriodicMaintenance;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create owner user
        $owner = User::create([
            'name' => 'Property Owner',
            'email' => 'owner@example.com',
            'password' => Hash::make('password'),
            'role' => 'owner',
            'phone' => '08123456789',
        ]);

        // Create staff user
        $staff = User::create([
            'name' => 'Staff Member',
            'email' => 'staff@example.com',
            'password' => Hash::make('password'),
            'role' => 'staff',
            'phone' => '08987654321',
        ]);

        // Create sample properties
        $property1 = Property::create([
            'name' => 'Kost Melati Indah',
            'address' => 'Jl. Melati No. 123',
            'city' => 'Jakarta',
            'state' => 'DKI Jakarta',
            'postal_code' => '12345',
            'country' => 'Indonesia',
            'type' => 'kost',
            'description' => 'Kost nyaman untuk mahasiswa dan pekerja',
            'total_rooms' => 10,
            'total_area' => 500,
            'status' => 'active',
            'user_id' => $owner->id,
        ]);

        $property2 = Property::create([
            'name' => 'Apartemen Sunrise Tower',
            'address' => 'Jl. Sudirman No. 456',
            'city' => 'Jakarta',
            'state' => 'DKI Jakarta',
            'postal_code' => '12346',
            'country' => 'Indonesia',
            'type' => 'apartment',
            'description' => 'Apartemen modern dengan fasilitas lengkap',
            'total_rooms' => 5,
            'total_area' => 300,
            'status' => 'active',
            'user_id' => $owner->id,
        ]);

        // Create rooms for property 1
        $roomStatuses = ['available', 'occupied', 'occupied', 'available', 'maintenance'];
        for ($i = 1; $i <= 10; $i++) {
            Room::create([
                'property_id' => $property1->id,
                'room_number' => sprintf('K%02d', $i),
                'name' => $i <= 5 ? 'Standard Room' : 'Deluxe Room',
                'type' => $i <= 5 ? 'single' : 'double',
                'floor' => ceil($i / 5),
                'area' => $i <= 5 ? 16 : 20,
                'monthly_rent' => $i <= 5 ? 1500000 : 2000000,
                'description' => 'Kamar dengan AC dan kamar mandi dalam',
                'amenities' => ['AC', 'Private Bathroom', 'WiFi', 'Bed', 'Wardrobe'],
                'status' => $roomStatuses[array_rand($roomStatuses)],
            ]);
        }

        // Create rooms for property 2
        for ($i = 1; $i <= 5; $i++) {
            Room::create([
                'property_id' => $property2->id,
                'room_number' => sprintf('A%02d', $i),
                'name' => 'Studio Apartment',
                'type' => 'studio',
                'floor' => $i,
                'area' => 35,
                'monthly_rent' => 5000000,
                'description' => 'Studio apartment dengan dapur dan balkon',
                'amenities' => ['AC', 'Kitchen', 'Bathroom', 'Balcony', 'WiFi'],
                'status' => $i % 2 == 0 ? 'occupied' : 'available',
            ]);
        }

        // Create sample furniture
        $furnitureItems = [
            ['name' => 'Single Bed', 'category' => 'bed', 'condition' => 'good'],
            ['name' => 'Study Desk', 'category' => 'desk', 'condition' => 'good'],
            ['name' => 'Chair', 'category' => 'chair', 'condition' => 'fair'],
            ['name' => 'Wardrobe', 'category' => 'wardrobe', 'condition' => 'good'],
            ['name' => 'AC Split', 'category' => 'appliance', 'condition' => 'new'],
        ];

        $rooms = Room::where('property_id', $property1->id)->get();
        foreach ($rooms as $room) {
            foreach ($furnitureItems as $item) {
                Furniture::create([
                    'name' => $item['name'],
                    'code' => 'FRN-' . $room->id . '-' . strtoupper(substr($item['category'], 0, 3)),
                    'category' => $item['category'],
                    'description' => $item['name'] . ' untuk kamar ' . $room->room_number,
                    'purchase_date' => now()->subMonths(rand(1, 24)),
                    'purchase_price' => rand(500000, 3000000),
                    'condition' => $item['condition'],
                    'property_id' => $property1->id,
                    'room_id' => $room->id,
                    'status' => 'in_use',
                ]);
            }
        }

        // Create sample maintenance items
        MaintenanceItem::create([
            'title' => 'AC Tidak Dingin',
            'category' => 'hvac',
            'description' => 'AC di kamar K01 tidak mengeluarkan udara dingin',
            'property_id' => $property1->id,
            'room_id' => Room::where('property_id', $property1->id)->first()->id,
            'priority' => 'high',
            'status' => 'pending',
            'requested_date' => now(),
            'estimated_cost' => 500000,
            'requested_by' => $owner->id,
        ]);

        MaintenanceItem::create([
            'title' => 'Keran Bocor',
            'category' => 'plumbing',
            'description' => 'Keran kamar mandi bocor di kamar K03',
            'property_id' => $property1->id,
            'room_id' => Room::where('property_id', $property1->id)->skip(2)->first()->id,
            'priority' => 'medium',
            'status' => 'in_progress',
            'requested_date' => now()->subDays(3),
            'scheduled_date' => now()->addDays(1),
            'estimated_cost' => 200000,
            'vendor_name' => 'Pak Budi Plumbing',
            'vendor_phone' => '08111222333',
            'requested_by' => $owner->id,
        ]);

        // Create periodic maintenance
        PeriodicMaintenance::create([
            'title' => 'Pembersihan Tangki Air',
            'category' => 'cleaning',
            'description' => 'Pembersihan dan pengecekan tangki air utama',
            'property_id' => $property1->id,
            'frequency' => 'quarterly',
            'interval_value' => 1,
            'start_date' => now()->subMonths(2),
            'next_due_date' => now()->addMonth(),
            'estimated_cost' => 750000,
            'vendor_name' => 'CV. Bersih Jaya',
            'vendor_phone' => '08444555666',
            'is_active' => true,
            'reminder_days_before' => 7,
            'created_by' => $owner->id,
        ]);

        PeriodicMaintenance::create([
            'title' => 'Servis AC Rutin',
            'category' => 'hvac',
            'description' => 'Pembersihan dan pengecekan semua unit AC',
            'property_id' => $property1->id,
            'frequency' => 'monthly',
            'interval_value' => 3,
            'start_date' => now()->subMonths(1),
            'next_due_date' => now()->addDays(15),
            'estimated_cost' => 1500000,
            'vendor_name' => 'Cool AC Service',
            'vendor_phone' => '08777888999',
            'is_active' => true,
            'reminder_days_before' => 7,
            'created_by' => $owner->id,
        ]);

        // Update property total rooms
        $property1->updateTotalRooms();
        $property2->updateTotalRooms();
    }
}
