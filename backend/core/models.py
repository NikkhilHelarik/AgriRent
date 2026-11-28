import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models
def code(p): return p+uuid.uuid4().hex[:8].upper()
def gU(): return code("U")
def gF(): return code("F")
def gC(): return code("C")
def gEQ(): return code("EQ")
def gB(): return code("B")
def gR(): return code("R")
def gP(): return code("P")

class User(AbstractUser):
    ROLES=[("ADMIN","Admin"),("FARMER","Farmer"),("STAFF","Staff")]
    user_code=models.CharField(max_length=20,unique=True,default=gU)
    full_name=models.CharField(max_length=120,blank=True)
    mobile=models.CharField(max_length=15,unique=True,null=True,blank=True)
    email=models.EmailField(unique=True)
    role=models.CharField(max_length=10,choices=ROLES,default="FARMER")
    status=models.PositiveSmallIntegerField(default=1)  # 1 Active 2 Inactive 3 Rejected
    createdon=models.DateTimeField(auto_now_add=True)
class FarmerProfile(models.Model):
    user=models.OneToOneField(User,on_delete=models.CASCADE,related_name="profile")
    farmer_code=models.CharField(max_length=20,unique=True,default=gF)
    farm_name=models.CharField(max_length=120,blank=True)
    land_holding_acres=models.DecimalField(max_digits=8,decimal_places=2,default=0)
    address=models.CharField(max_length=255,blank=True)
    district=models.CharField(max_length=60,blank=True)
    state=models.CharField(max_length=60,blank=True)
    pincode=models.CharField(max_length=10,blank=True)
    latitude=models.DecimalField(max_digits=9,decimal_places=6,null=True,blank=True)
    longitude=models.DecimalField(max_digits=9,decimal_places=6,null=True,blank=True)
class EquipmentCategory(models.Model):
    category_code=models.CharField(max_length=20,unique=True,default=gC)
    category_name=models.CharField(max_length=80)
    description=models.TextField(blank=True)
    status=models.PositiveSmallIntegerField(default=1)
    def __str__(self): return self.category_name
class Equipment(models.Model):
    COND=[(c,c) for c in("NEW","GOOD","AVERAGE","NEEDS_REPAIR")]
    AVAIL=[(c,c) for c in("AVAILABLE","BOOKED","RENTED","MAINTENANCE","INACTIVE")]
    equipment_code=models.CharField(max_length=20,unique=True,default=gEQ)
    owner=models.ForeignKey(FarmerProfile,null=True,blank=True,on_delete=models.SET_NULL)
    category=models.ForeignKey(EquipmentCategory,on_delete=models.PROTECT)
    equipment_name=models.CharField(max_length=120)
    image_url=models.URLField(blank=True)
    brand=models.CharField(max_length=60,blank=True)
    model=models.CharField(max_length=60,blank=True)
    manufacturing_year=models.PositiveSmallIntegerField(null=True,blank=True)
    description=models.TextField(blank=True)
    condition_type=models.CharField(max_length=15,choices=COND,default="GOOD")
    rental_price_per_hour=models.DecimalField(max_digits=10,decimal_places=2,default=0)
    rental_price_per_day=models.DecimalField(max_digits=10,decimal_places=2)
    security_deposit=models.DecimalField(max_digits=10,decimal_places=2,default=0)
    availability_status=models.CharField(max_length=12,choices=AVAIL,default="AVAILABLE")
    location_address=models.CharField(max_length=255,blank=True)
    latitude=models.DecimalField(max_digits=9,decimal_places=6,null=True,blank=True)
    longitude=models.DecimalField(max_digits=9,decimal_places=6,null=True,blank=True)
class Booking(models.Model):
    ST=[(c,c) for c in("PENDING","APPROVED","REJECTED","CONFIRMED","ACTIVE","COMPLETED","CANCELLED")]
    booking_code=models.CharField(max_length=20,unique=True,default=gB)
    farmer=models.ForeignKey(FarmerProfile,on_delete=models.CASCADE)
    equipment=models.ForeignKey(Equipment,on_delete=models.CASCADE)
    start_date=models.DateField(); end_date=models.DateField()
    rental_type=models.CharField(max_length=6,default="DAILY")
    total_units=models.DecimalField(max_digits=8,decimal_places=2,default=1)
    base_amount=models.DecimalField(max_digits=12,decimal_places=2)
    security_deposit=models.DecimalField(max_digits=12,decimal_places=2,default=0)
    tax_amount=models.DecimalField(max_digits=12,decimal_places=2,default=0)
    total_amount=models.DecimalField(max_digits=12,decimal_places=2)
    booking_status=models.CharField(max_length=10,choices=ST,default="PENDING")
    delivery_address=models.CharField(max_length=255,blank=True)
    createdon=models.DateTimeField(auto_now_add=True)
class BookingStatusHistory(models.Model):
    booking=models.ForeignKey(Booking,on_delete=models.CASCADE)
    previous_status=models.CharField(max_length=10); new_status=models.CharField(max_length=10)
    remarks=models.TextField(blank=True); changed_by=models.ForeignKey(User,null=True,on_delete=models.SET_NULL)
    createdon=models.DateTimeField(auto_now_add=True)
class Rental(models.Model):
    rental_code=models.CharField(max_length=20,unique=True,default=gR)
    booking=models.OneToOneField(Booking,on_delete=models.CASCADE)
    actual_start=models.DateTimeField(null=True,blank=True); actual_end=models.DateTimeField(null=True,blank=True)
    condition_out=models.CharField(max_length=15,default="GOOD"); condition_in=models.CharField(max_length=15,blank=True)
    rental_status=models.CharField(max_length=10,default="ACTIVE")
class Payment(models.Model):
    payment_code=models.CharField(max_length=20,unique=True,default=gP)
    booking=models.ForeignKey(Booking,on_delete=models.CASCADE)
    razorpay_order_id=models.CharField(max_length=60); razorpay_payment_id=models.CharField(max_length=60,blank=True)
    razorpay_signature=models.CharField(max_length=200,blank=True)
    amount=models.DecimalField(max_digits=12,decimal_places=2)
    payment_status=models.CharField(max_length=10,default="PENDING")
    paid_at=models.DateTimeField(null=True,blank=True); createdon=models.DateTimeField(auto_now_add=True)
class MaintenanceRecord(models.Model):
    equipment=models.ForeignKey(Equipment,on_delete=models.CASCADE)
    service_type=models.CharField(max_length=80); description=models.TextField(blank=True)
    cost=models.DecimalField(max_digits=10,decimal_places=2,default=0)
    service_date=models.DateField(); next_service_due=models.DateField(null=True,blank=True)
    status=models.CharField(max_length=12,default="SCHEDULED")
class Penalty(models.Model):
    booking=models.ForeignKey(Booking,on_delete=models.CASCADE)
    reason=models.CharField(max_length=120); amount=models.DecimalField(max_digits=10,decimal_places=2)
    status=models.CharField(max_length=8,default="PENDING"); createdon=models.DateTimeField(auto_now_add=True)
class Review(models.Model):
    booking=models.OneToOneField(Booking,on_delete=models.CASCADE)
    equipment=models.ForeignKey(Equipment,on_delete=models.CASCADE,related_name="reviews")
    farmer=models.ForeignKey(FarmerProfile,on_delete=models.CASCADE)
    rating=models.PositiveSmallIntegerField(); comment=models.TextField(blank=True)
    createdon=models.DateTimeField(auto_now_add=True)
class Notification(models.Model):
    user=models.ForeignKey(User,on_delete=models.CASCADE)
    title=models.CharField(max_length=120); message=models.TextField(blank=True)
    is_read=models.BooleanField(default=False); createdon=models.DateTimeField(auto_now_add=True)
