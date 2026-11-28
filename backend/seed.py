"""Sample data for AgriRent. Safe to run many times (it skips anything that already exists).
Logins created:  admin / Admin@123   |   every sample farmer / Farmer@123
"""
import os, django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "agrirent.settings")
django.setup()

from datetime import date, timedelta, datetime
from decimal import Decimal
from django.utils import timezone
from core.models import *

D = Decimal
today = date.today()


def aware(d, hour=9):
    return timezone.make_aware(datetime(d.year, d.month, d.day, hour, 0))


# ---------- admin ----------
if not User.objects.filter(username="admin").exists():
    User.objects.create_superuser("admin", "admin@agrirent.com", "Admin@123", role="ADMIN", full_name="Admin")

# ---------- categories ----------
CATS = {
    "Tractor": "Utility and row-crop tractors for ploughing, hauling and general farm work.",
    "Harvester": "Combine and crop harvesters for wheat, rice, soybean and sugarcane.",
    "Rotavator": "Tillage implements for seed-bed preparation.",
    "Sprayer": "Boom and power sprayers for pesticides and fertiliser.",
    "Seed Drill": "Precision seed drills and planters.",
    "Water Pump": "Diesel and electric pump sets for irrigation.",
    "Trolley": "Tractor trolleys for produce transport.",
}
cat = {}
for n, desc in CATS.items():
    cat[n], _ = EquipmentCategory.objects.get_or_create(category_name=n, defaults={"description": desc})

# ---------- farmers ----------
FARMERS = [
    ("ramesh.patil@example.com", "Ramesh Patil", "9876500001", "Patil Farms", 12.5, "Sangola", "Solapur", "413307", 17.4300, 75.1900),
    ("sunita.jadhav@example.com", "Sunita Jadhav", "9876500002", "Jadhav Agro", 6.0, "Pandharpur", "Solapur", "413304", 17.6800, 75.3300),
    ("vijay.shinde@example.com", "Vijay Shinde", "9876500003", "Shinde Orchards", 20.0, "Mangalvedha", "Solapur", "413305", 17.5100, 75.4500),
    ("anita.pawar@example.com", "Anita Pawar", "9876500004", "Pawar Krishi Kendra", 8.25, "Karmala", "Solapur", "413203", 18.4000, 75.1900),
    ("santosh.more@example.com", "Santosh More", "9876500005", "More Sugarcane Farm", 15.0, "Malshiras", "Solapur", "413107", 17.8700, 74.9300),
    ("kavita.deshmukh@example.com", "Kavita Deshmukh", "9876500006", "Deshmukh Vineyard", 10.0, "Sangli", "Sangli", "416416", 16.8500, 74.5700),
]
farmer = []
for email, name, mob, farm, acres, town, dist, pin, lat, lng in FARMERS:
    u = User.objects.filter(username=email).first()
    if not u:
        u = User.objects.create_user(username=email, email=email, password="Farmer@123",
                                     full_name=name, mobile=mob, role="FARMER")
    p, _ = FarmerProfile.objects.get_or_create(user=u, defaults=dict(
        farm_name=farm, land_holding_acres=acres, address=f"{town}, {dist}", district=dist,
        state="Maharashtra", pincode=pin, latitude=lat, longitude=lng))
    farmer.append(p)

# ---------- equipment ----------
# (name, category, brand, model, year, condition, per_hour, per_day, deposit, address, lat, lng, description)
EQUIP = [
    ("Mahindra 575 DI Tractor", "Tractor", "Mahindra", "575 DI", 2021, "GOOD", 450, 1800, 5000, "Sangola, Maharashtra", 17.4300, 75.1900, "45 HP tractor, well maintained, ideal for ploughing and haulage."),
    ("Swaraj 744 FE Tractor", "Tractor", "Swaraj", "744 FE", 2020, "GOOD", 500, 2000, 6000, "Pandharpur, Maharashtra", 17.6800, 75.3300, "48 HP tractor with power steering."),
    ("John Deere 5050 D", "Tractor", "John Deere", "5050 D", 2022, "NEW", 550, 2200, 7000, "Mangalvedha, Maharashtra", 17.5100, 75.4500, "50 HP, low fuel consumption, comfortable seat."),
    ("Kubota Combine Harvester", "Harvester", "Kubota", "DC-68G", 2019, "GOOD", 1800, 9000, 20000, "Karmala, Maharashtra", 18.4000, 75.1900, "Self-propelled combine for paddy and wheat. Operator included."),
    ("Mahindra Arjun Harvester", "Harvester", "Mahindra", "Arjun 605", 2020, "AVERAGE", 1500, 7500, 18000, "Malshiras, Maharashtra", 17.8700, 74.9300, "Tractor-mounted harvester for soybean and wheat."),
    ("Shaktiman Rotavator 7ft", "Rotavator", "Shaktiman", "Regular 7ft", 2021, "GOOD", 200, 900, 2500, "Sangola, Maharashtra", 17.4000, 75.1500, "Fine seed-bed preparation, 42 blades."),
    ("Fieldking Rotavator 6ft", "Rotavator", "Fieldking", "Magnum 6ft", 2022, "NEW", 180, 800, 2000, "Pandharpur, Maharashtra", 17.6700, 75.3200, "Compact rotavator for small and medium tractors."),
    ("Aspee Battery Sprayer", "Sprayer", "Aspee", "ABS-16", 2023, "NEW", 40, 250, 500, "Sangola, Maharashtra", 17.5000, 75.3000, "16-litre knapsack sprayer, ideal for vegetables."),
    ("Tractor Boom Sprayer 600L", "Sprayer", "Mahindra", "Boom 600", 2021, "GOOD", 150, 700, 1500, "Sangli, Maharashtra", 16.8500, 74.5700, "600-litre tractor-mounted boom sprayer for orchards and cotton."),
    ("9-Tyne Seed Drill", "Seed Drill", "Landforce", "SD-9", 2020, "GOOD", 150, 650, 1500, "Karmala, Maharashtra", 18.4100, 75.2000, "Precision seed-cum-fertiliser drill for wheat and gram."),
    ("5 HP Diesel Water Pump", "Water Pump", "Kirloskar", "DP-5", 2019, "AVERAGE", 60, 350, 1000, "Malshiras, Maharashtra", 17.8800, 74.9400, "Portable diesel pump set with 50 m pipe."),
    ("Hydraulic Tipping Trolley", "Trolley", "Fieldking", "HT-2W", 2020, "GOOD", 120, 500, 1500, "Mangalvedha, Maharashtra", 17.5200, 75.4400, "Two-wheel hydraulic trolley, 3-tonne capacity."),
    ("New Holland 3630 TX Plus", "Tractor", "New Holland", "3630 TX Plus", 2023, "NEW", 520, 2100, 6500, "Sangli, Maharashtra", 16.8600, 74.5800, "55 HP tractor with excellent PTO power for rotavators and threshers."),
    ("Claas Crop Tiger Harvester", "Harvester", "Claas", "Crop Tiger 30", 2018, "GOOD", 2000, 10000, 25000, "Pandharpur, Maharashtra", 17.6900, 75.3400, "Track-type combine for wet paddy fields. Operator included."),
    ("Maschio Gaspardo Rotavator 8ft", "Rotavator", "Maschio Gaspardo", "Tigre 8ft", 2022, "NEW", 220, 1000, 3000, "Karmala, Maharashtra", 18.4200, 75.2100, "Heavy-duty rotavator for sugarcane and cotton stubble."),
    ("Solo 425 Mist Blower Sprayer", "Sprayer", "Solo", "425", 2022, "GOOD", 70, 380, 800, "Malshiras, Maharashtra", 17.8600, 74.9200, "Backpack mist blower for orchards, grapes and pomegranate."),
    ("Mahindra Planter 4-Row", "Seed Drill", "Mahindra", "Planter 4R", 2021, "GOOD", 170, 750, 1800, "Sangola, Maharashtra", 17.4200, 75.2100, "Precision 4-row planter for maize, soybean and cotton."),
    ("Crompton 3 HP Submersible Pump", "Water Pump", "Crompton", "SP-3HP", 2023, "NEW", 50, 300, 900, "Mangalvedha, Maharashtra", 17.5300, 75.4600, "Borewell submersible pump with starter panel and 30 m cable."),
]

# Unsplash photos (hot-linked). The frontend falls back to a category icon if one ever fails to load,
# and any machine's image can be changed from Admin > Equipment.
def _u(pid):
    return f"https://images.unsplash.com/photo-{pid}?auto=format&fit=crop&w=900&q=75"

IMG = {
    "Tractor": [_u("1592982537447-7440770cbfc9"), _u("1574323347407-f5e1ad6d020b")],
    "Harvester": [_u("1530267981375-f0de937f5f13"), _u("1471193945509-9ad0617afabf")],
    "Rotavator": [_u("1500382017468-9049fed747ef"), _u("1464226184884-fa280b87c399")],
    "Sprayer": [_u("1625246333195-78d9c38ad449"), _u("1574943320219-553eb213f72d")],
    "Seed Drill": [_u("1416879595882-3373a0480b5b"), _u("1500937386664-56d1dfef3854")],
    "Water Pump": [_u("1523348837708-15d4a09cfac2"), _u("1500651230702-0e2d8a49d4ad")],
    "Trolley": [_u("1595508064774-5ff825520bef"), _u("1586771107445-d3ca888129ff")],
}
eq = []
_used = {}
for i, (n, c, brand, model, yr, cond, ph, pd_, dep, addr, lat, lng, desc) in enumerate(EQUIP):
    k = _used.get(c, 0)
    _used[c] = k + 1
    img = IMG[c][k % len(IMG[c])]
    e, _ = Equipment.objects.get_or_create(equipment_name=n, defaults=dict(
        category=cat[c], owner=farmer[i % len(farmer)], brand=brand, model=model, manufacturing_year=yr,
        condition_type=cond, rental_price_per_hour=ph, rental_price_per_day=pd_, security_deposit=dep,
        location_address=addr, latitude=lat, longitude=lng, description=desc, image_url=img))
    if not e.image_url:  # databases created before images existed
        e.image_url = img
        e.save(update_fields=["image_url"])
    eq.append(e)

# ---------- bookings (only once) ----------
def make_booking(f, e, start, days, status, note=""):
    end = start + timedelta(days=days - 1)
    base = e.rental_price_per_day * days
    tax = (base * D("0.05")).quantize(D("0.01"))
    b = Booking.objects.create(farmer=f, equipment=e, start_date=start, end_date=end, total_units=days,
                               base_amount=base, security_deposit=e.security_deposit, tax_amount=tax,
                               total_amount=base + tax + e.security_deposit,
                               booking_status="PENDING", delivery_address=f.address)
    chain = {"PENDING": [], "REJECTED": ["REJECTED"], "CANCELLED": ["CANCELLED"], "APPROVED": ["APPROVED"],
             "CONFIRMED": ["APPROVED", "CONFIRMED"], "ACTIVE": ["APPROVED", "CONFIRMED", "ACTIVE"],
             "COMPLETED": ["APPROVED", "CONFIRMED", "ACTIVE", "COMPLETED"]}[status]
    admin = User.objects.get(username="admin")
    prev = "PENDING"
    for s in chain:
        BookingStatusHistory.objects.create(booking=b, previous_status=prev, new_status=s,
                                            changed_by=f.user if s in ("CONFIRMED", "CANCELLED") else admin,
                                            remarks="Paid via Razorpay" if s == "CONFIRMED" else "")
        prev = s
    b.booking_status = status
    b.save()
    Notification.objects.create(user=f.user, title=f"Booking {status.title()}", message=b.booking_code,
                                is_read=status in ("COMPLETED", "CANCELLED"))
    if status in ("CONFIRMED", "ACTIVE", "COMPLETED"):
        Payment.objects.create(booking=b, razorpay_order_id=f"order_SEED{b.pk:06d}",
                               razorpay_payment_id=f"pay_SEED{b.pk:06d}", razorpay_signature="seed-signature",
                               amount=b.total_amount, payment_status="SUCCESS", paid_at=aware(start - timedelta(days=2)))
    if status == "APPROVED":
        Payment.objects.create(booking=b, razorpay_order_id=f"order_SEED{b.pk:06d}", amount=b.total_amount,
                               payment_status="PENDING")
    if status in ("ACTIVE", "COMPLETED"):
        Rental.objects.create(booking=b, actual_start=aware(start), condition_out=e.condition_type,
                              actual_end=aware(end + timedelta(days=1 if note == "late" else 0), 17) if status == "COMPLETED" else None,
                              condition_in="GOOD" if status == "COMPLETED" else "",
                              rental_status="CLOSED" if status == "COMPLETED" else "ACTIVE")
    return b

if not Booking.objects.exists():
    f = farmer
    # completed rentals (+ reviews, one with late penalty)
    b1 = make_booking(f[0], eq[0], today - timedelta(days=40), 3, "COMPLETED")
    b2 = make_booking(f[1], eq[5], today - timedelta(days=30), 2, "COMPLETED")
    b3 = make_booking(f[2], eq[3], today - timedelta(days=22), 2, "COMPLETED", "late")
    b4 = make_booking(f[3], eq[8], today - timedelta(days=15), 1, "COMPLETED")
    Penalty.objects.create(booking=b3, reason="1 day(s) late", amount=eq[3].rental_price_per_day * D("0.25"), status="PENDING")
    for b, r, c in [(b1, 5, "Tractor was in great condition and delivered on time."),
                    (b2, 4, "Good rotavator, blades were sharp. Fair price."),
                    (b3, 4, "Harvester worked well, operator was skilled."),
                    (b4, 5, "Sprayer covered my orchard quickly. Will rent again.")]:
        Review.objects.create(booking=b, equipment=b.equipment, farmer=b.farmer, rating=r, comment=c)
    b5 = make_booking(f[5], eq[7], today - timedelta(days=12), 2, "COMPLETED")
    b6 = make_booking(f[4], eq[11], today - timedelta(days=9), 3, "COMPLETED")
    for b, r, c in [(b5, 5, "Battery sprayer is light and the tank lasts long. Perfect for my vegetable plots."),
                    (b6, 4, "Trolley tipping mechanism works smoothly. Owner was helpful with pickup.")]:
        Review.objects.create(booking=b, equipment=b.equipment, farmer=b.farmer, rating=r, comment=c)
    # running / upcoming / waiting
    make_booking(f[4], eq[1], today - timedelta(days=1), 4, "ACTIVE")
    make_booking(f[0], eq[9], today + timedelta(days=3), 2, "CONFIRMED")
    make_booking(f[5], eq[2], today + timedelta(days=6), 3, "APPROVED")
    make_booking(f[1], eq[4], today + timedelta(days=8), 2, "PENDING")
    make_booking(f[3], eq[0], today + timedelta(days=10), 1, "PENDING")
    make_booking(f[2], eq[6], today - timedelta(days=5), 2, "REJECTED")
    make_booking(f[4], eq[10], today - timedelta(days=3), 1, "CANCELLED")
    # keep availability flags in sync with live bookings
    eq[1].availability_status = "RENTED"; eq[1].save()

# ---------- maintenance ----------
if not MaintenanceRecord.objects.exists():
    MaintenanceRecord.objects.create(equipment=eq[0], service_type="Engine oil & filter change", description="Routine 250-hour service.", cost=D("3500"), service_date=today - timedelta(days=45), next_service_due=today + timedelta(days=45), status="DONE")
    MaintenanceRecord.objects.create(equipment=eq[3], service_type="Cutter bar replacement", description="Worn blades replaced before season.", cost=D("12500"), service_date=today - timedelta(days=60), next_service_due=today + timedelta(days=120), status="DONE")
    MaintenanceRecord.objects.create(equipment=eq[4], service_type="Hydraulic hose check", description="Minor leak reported by last renter.", cost=D("2200"), service_date=today + timedelta(days=5), status="SCHEDULED")
    MaintenanceRecord.objects.create(equipment=eq[10], service_type="Pump seal replacement", description="Seal worn, low pressure.", cost=D("1800"), service_date=today + timedelta(days=2), status="SCHEDULED")

print("Seeded.  Admin: admin / Admin@123   |   Farmers: <email> / Farmer@123 (e.g. ramesh.patil@example.com)")
