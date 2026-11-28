import math,hmac,hashlib,uuid,csv,datetime as dt
from django.http import HttpResponse
from decimal import Decimal
from django.conf import settings
from django.db.models import Sum,Count,Q
from django.utils import timezone
from django.shortcuts import get_object_or_404
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.decorators import api_view,permission_classes
from rest_framework.permissions import AllowAny,IsAuthenticated,BasePermission
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .models import *
from .serializers import *
BLOCKING=["APPROVED","CONFIRMED","ACTIVE"]
class IsAdmin(BasePermission):
    def has_permission(self,r,v): return r.user.is_authenticated and r.user.role=="ADMIN"
def tokens(u):
    return {"access":str(RefreshToken.for_user(u).access_token),"user":{"id":u.id,"name":u.full_name,"role":u.role,"email":u.email}}
def available(eq,s,e,exclude=None):
    q=Booking.objects.filter(equipment=eq,booking_status__in=BLOCKING,start_date__lte=e,end_date__gte=s)
    if exclude: q=q.exclude(pk=exclude)
    return not q.exists() and eq.availability_status in("AVAILABLE","BOOKED","RENTED")
def km(a,b,c,d):
    p=math.pi/180;x=math.sin((c-a)*p/2)**2+math.cos(a*p)*math.cos(c*p)*math.sin((d-b)*p/2)**2
    return 12742*math.asin(math.sqrt(x))
@api_view(["POST"])
@permission_classes([AllowAny])
def register(r):
    d=r.data
    if User.objects.filter(email=d.get("email")).exists(): return Response({"error":"Email already registered"},400)
    if len(d.get("password",""))<8: return Response({"error":"Password needs 8+ characters"},400)
    u=User.objects.create_user(username=d["email"],email=d["email"],password=d["password"],full_name=d.get("full_name",""),mobile=d.get("mobile") or None)
    FarmerProfile.objects.create(user=u,farm_name=d.get("farm_name",""),address=d.get("address",""),latitude=d.get("latitude") or None,longitude=d.get("longitude") or None)
    return Response(tokens(u),201)
@api_view(["POST"])
@permission_classes([AllowAny])
def login(r):
    ident=r.data.get("identifier","");u=User.objects.filter(Q(email=ident)|Q(mobile=ident)|Q(username=ident)).first()
    u=authenticate(username=u.username,password=r.data.get("password","")) if u else None
    if not u or u.status!=1: return Response({"error":"Wrong email/phone or password"},401)
    return Response(tokens(u))
@api_view(["GET"])
@permission_classes([AllowAny])
def categories(r): return Response(list(EquipmentCategory.objects.values("category_code","category_name","id")))
@api_view(["GET","POST"])
def equipment_list(r):
    if r.method=="POST":
        if not r.user.is_authenticated or r.user.role!="ADMIN": return Response({"error":"Admin only"},403)
        s=EquipmentSerializer(data=r.data);s.is_valid(raise_exception=True);s.save();return Response(s.data,201)
    qs=Equipment.objects.all() if (r.user.is_authenticated and r.user.role=="ADMIN") else Equipment.objects.exclude(availability_status="INACTIVE")
    p=r.query_params
    if p.get("category"): qs=qs.filter(category_id=p["category"])
    if p.get("q"): qs=qs.filter(Q(equipment_name__icontains=p["q"])|Q(brand__icontains=p["q"])|Q(location_address__icontains=p["q"]))
    if p.get("max_price"): qs=qs.filter(rental_price_per_day__lte=p["max_price"])
    if p.get("min_price"): qs=qs.filter(rental_price_per_day__gte=p["min_price"])
    if p.get("condition"): qs=qs.filter(condition_type=p["condition"])
    items=list(qs)
    if p.get("start") and p.get("end"): items=[e for e in items if available(e,p["start"],p["end"])]
    data=EquipmentSerializer(items,many=True).data
    if p.get("lat") and p.get("lng"):
        la,lo=float(p["lat"]),float(p["lng"])
        for d in data: d["distance_km"]=round(km(la,lo,float(d["latitude"]),float(d["longitude"])),1) if d["latitude"] else None
        data=sorted(data,key=lambda d:(d["distance_km"] is None,d["distance_km"]))
    sort=p.get("sort")
    if sort=="price_asc": data=sorted(data,key=lambda d:float(d["rental_price_per_day"]))
    elif sort=="price_desc": data=sorted(data,key=lambda d:-float(d["rental_price_per_day"]))
    elif sort=="rating": data=sorted(data,key=lambda d:(-d["rating"],-d["review_count"]))
    elif sort=="newest": data=sorted(data,key=lambda d:-(d["manufacturing_year"] or 0))
    if p.get("limit"):
        try: data=data[:int(p["limit"])]
        except ValueError: pass
    return Response(data)
@api_view(["GET","PUT","DELETE"])
def equipment_detail(r,pk):
    e=get_object_or_404(Equipment,pk=pk)
    if r.method=="GET":
        d=EquipmentSerializer(e).data;d["reviews"]=ReviewSerializer(e.reviews.order_by("-id"),many=True).data;return Response(d)
    if not r.user.is_authenticated or r.user.role!="ADMIN": return Response({"error":"Admin only"},403)
    if r.method=="DELETE": e.delete();return Response(status=204)
    s=EquipmentSerializer(e,data=r.data,partial=True);s.is_valid(raise_exception=True);s.save();return Response(s.data)
@api_view(["GET"])
@permission_classes([AllowAny])
def check_availability(r,pk):
    e=get_object_or_404(Equipment,pk=pk)
    s,en=r.query_params.get("start"),r.query_params.get("end")
    if not s or not en: return Response({"error":"start and end dates are required"},400)
    return Response({"available":available(e,s,en)})
@api_view(["GET","POST"])
@permission_classes([IsAuthenticated])
def bookings(r):
    if r.method=="GET":
        qs=Booking.objects.all() if r.user.role=="ADMIN" else Booking.objects.filter(farmer__user=r.user)
        if r.query_params.get("status"): qs=qs.filter(booking_status=r.query_params["status"])
        return Response(BookingSerializer(qs.order_by("-id"),many=True).data)
    d=r.data
    if not hasattr(r.user,"profile"): return Response({"error":"Only farmer accounts can book machines"},403)
    e=get_object_or_404(Equipment,pk=d.get("equipment"))
    try: s,en=dt.date.fromisoformat(d["start_date"]),dt.date.fromisoformat(d["end_date"])
    except (KeyError,ValueError,TypeError): return Response({"error":"Please choose valid start and end dates"},400)
    if en<s: return Response({"error":"End date is before start date"},400)
    if s<dt.date.today(): return Response({"error":"Start date cannot be in the past"},400)
    if not available(e,s,en): return Response({"error":"Machine is already booked for these dates"},409)
    days=(en-s).days+1;base=e.rental_price_per_day*days;tax=(base*Decimal("0.05")).quantize(Decimal("0.01"))
    b=Booking.objects.create(farmer=r.user.profile,equipment=e,start_date=s,end_date=en,total_units=days,base_amount=base,security_deposit=e.security_deposit,tax_amount=tax,total_amount=base+tax+e.security_deposit,delivery_address=d.get("delivery_address",""))
    return Response(BookingSerializer(b).data,201)
def set_status(b,new,user,remarks=""):
    BookingStatusHistory.objects.create(booking=b,previous_status=b.booking_status,new_status=new,changed_by=user,remarks=remarks)
    b.booking_status=new;b.save()
    Notification.objects.create(user=b.farmer.user,title=f"Booking {new.title()}",message=b.booking_code)
@api_view(["POST"])
@permission_classes([IsAdmin])
def booking_action(r,pk,action):
    b=get_object_or_404(Booking,pk=pk)
    m={"approve":"APPROVED","reject":"REJECTED","start":"ACTIVE","complete":"COMPLETED"}
    if action not in m: return Response(status=400)
    if action=="approve" and not available(b.equipment,b.start_date,b.end_date,exclude=b.pk): return Response({"error":"Dates conflict with another booking"},409)
    set_status(b,m[action],r.user)
    if action=="start": Rental.objects.get_or_create(booking=b,defaults={"actual_start":timezone.now()})
    if action=="complete":
        late=max(0,(timezone.now().date()-b.end_date).days)
        if late: Penalty.objects.create(booking=b,reason=f"{late} day(s) late",amount=late*b.equipment.rental_price_per_day*Decimal("0.25"))
        Rental.objects.filter(booking=b).update(actual_end=timezone.now(),rental_status="CLOSED")
    return Response(BookingSerializer(b).data)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def pay_create(r,pk):
    b=get_object_or_404(Booking,pk=pk,farmer__user=r.user)
    if b.booking_status!="APPROVED": return Response({"error":"Booking must be approved first"},400)
    if settings.DEMO_PAYMENTS:
        oid=f"order_DEMO{b.pk:06d}{uuid.uuid4().hex[:6]}"
        Payment.objects.create(booking=b,razorpay_order_id=oid,amount=b.total_amount)
        return Response({"demo":True,"order_id":oid,"amount":int(b.total_amount*100),"key":settings.RAZORPAY_KEY_ID})
    import razorpay
    c=razorpay.Client(auth=(settings.RAZORPAY_KEY_ID,settings.RAZORPAY_KEY_SECRET))
    o=c.order.create({"amount":int(b.total_amount*100),"currency":"INR","receipt":b.booking_code})
    Payment.objects.create(booking=b,razorpay_order_id=o["id"],amount=b.total_amount)
    return Response({"order_id":o["id"],"amount":o["amount"],"key":settings.RAZORPAY_KEY_ID})
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def pay_verify(r):
    d=r.data;p=get_object_or_404(Payment,razorpay_order_id=d.get("razorpay_order_id"),booking__farmer__user=r.user)
    if settings.DEMO_PAYMENTS and d.get("demo") and p.razorpay_order_id.startswith("order_DEMO"):
        p.payment_status="SUCCESS";p.razorpay_payment_id=f"pay_DEMO{p.pk:06d}";p.razorpay_signature="demo";p.paid_at=timezone.now();p.save()
        set_status(p.booking,"CONFIRMED",r.user,"Paid (demo mode)");return Response({"ok":True,"booking_code":p.booking.booking_code})
    sig=hmac.new(settings.RAZORPAY_KEY_SECRET.encode(),f"{d['razorpay_order_id']}|{d['razorpay_payment_id']}".encode(),hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig,d["razorpay_signature"]):
        p.payment_status="FAILED";p.save();return Response({"error":"Payment could not be verified"},400)
    p.payment_status="SUCCESS";p.razorpay_payment_id=d["razorpay_payment_id"];p.razorpay_signature=d["razorpay_signature"];p.paid_at=timezone.now();p.save()
    set_status(p.booking,"CONFIRMED",r.user,"Paid via Razorpay");return Response({"ok":True,"booking_code":p.booking.booking_code})
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def review_create(r):
    b=get_object_or_404(Booking,pk=r.data.get("booking"),farmer__user=r.user,booking_status="COMPLETED")
    if Review.objects.filter(booking=b).exists(): return Response({"error":"You already reviewed this rental"},409)
    try: int(r.data["rating"])
    except (KeyError,ValueError,TypeError): return Response({"error":"Please choose a rating from 1 to 5"},400)
    rv=Review.objects.create(booking=b,equipment=b.equipment,farmer=b.farmer,rating=max(1,min(5,int(r.data["rating"]))),comment=r.data.get("comment",""))
    return Response(ReviewSerializer(rv).data,201)
@api_view(["GET"])
@permission_classes([IsAdmin])
def stats(r):
    return Response({"farmers":User.objects.filter(role="FARMER").count(),"equipment":Equipment.objects.count(),
      "pending":Booking.objects.filter(booking_status="PENDING").count(),"active":Booking.objects.filter(booking_status="ACTIVE").count(),
      "revenue":Payment.objects.filter(payment_status="SUCCESS").aggregate(s=Sum("amount"))["s"] or 0})
@api_view(["GET"])
@permission_classes([IsAdmin])
def report(r,name):
    V=lambda q,*f:list(q.values(*f))
    R={"customers":lambda:V(FarmerProfile.objects.annotate(rentals=Count("booking")),"farmer_code","user__full_name","user__mobile","district","rentals"),
     "equipment":lambda:V(Equipment.objects.all(),"equipment_code","equipment_name","rental_price_per_day","availability_status"),
     "bookings":lambda:V(Booking.objects.all(),"booking_code","farmer__user__full_name","equipment__equipment_name","start_date","end_date","booking_status","total_amount"),
     "active":lambda:V(Booking.objects.filter(booking_status="ACTIVE"),"booking_code","equipment__equipment_name","end_date"),
     "returns":lambda:V(Rental.objects.filter(rental_status="CLOSED"),"rental_code","booking__booking_code","actual_end","condition_in"),
     "payments":lambda:V(Payment.objects.all(),"payment_code","booking__booking_code","amount","payment_status","paid_at"),
     "maintenance":lambda:V(MaintenanceRecord.objects.all(),"equipment__equipment_name","service_type","cost","service_date","status"),
     "penalties":lambda:V(Penalty.objects.all(),"booking__booking_code","reason","amount","status")}
    if name not in R: return Response(status=404)
    rows=R[name]()
    if r.query_params.get("download")=="csv":
        resp=HttpResponse(content_type="text/csv");resp["Content-Disposition"]=f'attachment; filename="agrirent_{name}.csv"'
        if rows:
            w=csv.DictWriter(resp,fieldnames=list(rows[0].keys()));w.writeheader();w.writerows(rows)
        return resp
    return Response(rows)


# ---------------------------------------------------------------------------
# Extra endpoints: public stats, notifications, profile, cancel, admin tools
# ---------------------------------------------------------------------------
@api_view(["GET"])
@permission_classes([AllowAny])
def public_stats(r):
    from django.db.models import Avg
    rating=Review.objects.aggregate(a=Avg("rating"))["a"] or 0
    return Response({
        "machines":Equipment.objects.exclude(availability_status="INACTIVE").count(),
        "farmers":User.objects.filter(role="FARMER").count(),
        "rentals":Booking.objects.filter(booking_status="COMPLETED").count(),
        "districts":FarmerProfile.objects.exclude(district="").values("district").distinct().count(),
        "rating":round(rating,1),
        "reviews":Review.objects.count(),
    })
@api_view(["GET"])
@permission_classes([AllowAny])
def public_reviews(r):
    qs=Review.objects.select_related("farmer__user","equipment").order_by("-rating","-id")[:int(r.query_params.get("limit",6))]
    return Response(ReviewSerializer(qs,many=True).data)
@api_view(["GET","POST"])
@permission_classes([IsAuthenticated])
def notifications(r):
    if r.method=="POST":
        qs=Notification.objects.filter(user=r.user)
        if r.data.get("id"): qs=qs.filter(pk=r.data["id"])
        qs.update(is_read=True)
    qs=Notification.objects.filter(user=r.user).order_by("-id")
    return Response({"unread":qs.filter(is_read=False).count(),"items":list(qs[:50].values("id","title","message","is_read","createdon"))})
@api_view(["GET","PUT"])
@permission_classes([IsAuthenticated])
def profile(r):
    u=r.user;fp=getattr(u,"profile",None)
    if r.method=="PUT":
        d=r.data
        u.full_name=d.get("full_name",u.full_name);u.mobile=d.get("mobile") or None
        try: u.save()
        except Exception: return Response({"error":"That mobile number is already used by another account"},400)
        if fp:
            for f in("farm_name","address","district","state","pincode"):
                if f in d: setattr(fp,f,d[f] or "")
            for f in("latitude","longitude"):
                if f in d: setattr(fp,f,d[f] or None)
            if d.get("land_holding_acres") not in(None,""): fp.land_holding_acres=d["land_holding_acres"]
            fp.save()
    out={"name":u.full_name,"email":u.email,"mobile":u.mobile,"role":u.role,"code":u.user_code,"joined":u.createdon}
    if fp: out.update({k:(float(v) if isinstance(v,Decimal) else v) for k,v in {"farm_name":fp.farm_name,"address":fp.address,"district":fp.district,"state":fp.state,"pincode":fp.pincode,"land_holding_acres":fp.land_holding_acres,"latitude":fp.latitude,"longitude":fp.longitude,"farmer_code":fp.farmer_code}.items()})
    out["bookings"]=Booking.objects.filter(farmer__user=u).count() if fp else 0
    return Response(out)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def booking_cancel(r,pk):
    b=get_object_or_404(Booking,pk=pk,farmer__user=r.user)
    if b.booking_status not in("PENDING","APPROVED","CONFIRMED"): return Response({"error":"This booking can no longer be cancelled"},400)
    set_status(b,"CANCELLED",r.user,r.data.get("reason","Cancelled by farmer"))
    return Response(BookingSerializer(b).data)
@api_view(["GET"])
@permission_classes([IsAdmin])
def admin_overview(r):
    today=timezone.now().date();months=[]
    y,m=today.year,today.month
    for _ in range(6):
        months.append((y,m));m-=1
        if m==0: y,m=y-1,12
    months.reverse()
    rev={k:Decimal("0") for k in months}
    for p in Payment.objects.filter(payment_status="SUCCESS",paid_at__isnull=False):
        k=(p.paid_at.year,p.paid_at.month)
        if k in rev: rev[k]+=p.amount
    status={s:Booking.objects.filter(booking_status=s).count() for s,_ in Booking.ST}
    top=Equipment.objects.annotate(n=Count("booking")).order_by("-n")[:5]
    return Response({
        "revenue_by_month":[{"label":dt.date(y,m,1).strftime("%b %Y"),"amount":float(v)} for (y,m),v in rev.items()],
        "status_counts":status,
        "top_equipment":[{"name":e.equipment_name,"bookings":e.n,"category":e.category.category_name} for e in top],
        "pending_penalties":float(Penalty.objects.filter(status="PENDING").aggregate(s=Sum("amount"))["s"] or 0),
        "maintenance_due":MaintenanceRecord.objects.filter(status="SCHEDULED").count(),
    })
@api_view(["GET"])
@permission_classes([IsAdmin])
def admin_farmers(r):
    rows=[]
    for f in FarmerProfile.objects.select_related("user").annotate(n=Count("booking")).order_by("-id"):
        rows.append({"id":f.pk,"code":f.farmer_code,"name":f.user.full_name,"email":f.user.email,"mobile":f.user.mobile,"farm_name":f.farm_name,"district":f.district,"acres":float(f.land_holding_acres),"bookings":f.n,"status":f.user.status})
    return Response(rows)
@api_view(["GET","POST"])
@permission_classes([IsAdmin])
def admin_maintenance(r):
    if r.method=="POST":
        d=r.data;e=get_object_or_404(Equipment,pk=d.get("equipment"))
        try: m=MaintenanceRecord.objects.create(equipment=e,service_type=d["service_type"],description=d.get("description",""),cost=d.get("cost") or 0,service_date=d["service_date"],next_service_due=d.get("next_service_due") or None,status=d.get("status","SCHEDULED"))
        except Exception: return Response({"error":"Please fill service type and a valid date"},400)
        return Response({"id":m.pk},201)
    return Response(list(MaintenanceRecord.objects.order_by("-service_date").values("id","equipment__equipment_name","service_type","cost","service_date","next_service_due","status")))


# ---------------------------------------------------------------------------
# Media: image uploads and editable site-wide images (Admin -> Assets)
# Site image overrides live in MEDIA_ROOT/site_images.json, so no DB migration is needed.
# ---------------------------------------------------------------------------
import json, os
from pathlib import Path
from rest_framework.decorators import parser_classes

IMG_TYPES = {".jpg": b"\xff\xd8\xff", ".jpeg": b"\xff\xd8\xff", ".png": b"\x89PNG", ".gif": b"GIF8", ".webp": b"RIFF"}
MAX_UPLOAD = 5 * 1024 * 1024
SITE_KEYS = {"hero_bg", "hero_img", "cta_img", "auth_img", "about_img"}


def _media():
    d = Path(settings.MEDIA_ROOT)
    (d / "uploads").mkdir(parents=True, exist_ok=True)
    return d


def _site_load():
    try:
        return json.loads((_media() / "site_images.json").read_text("utf-8"))
    except Exception:
        return {}


def _file_row(f):
    return {"name": f.name, "url": f"{settings.MEDIA_URL}uploads/{f.name}", "size": f.stat().st_size}


@api_view(["GET", "POST"])
@parser_classes([MultiPartParser, FormParser])
@permission_classes([IsAdmin])
def admin_upload(r):
    up = _media() / "uploads"
    if r.method == "GET":
        files = sorted((f for f in up.iterdir() if f.is_file()), key=lambda f: f.stat().st_mtime, reverse=True)
        return Response([_file_row(f) for f in files])
    f = r.FILES.get("file")
    if not f: return Response({"error": "Choose an image file to upload"}, 400)
    ext = os.path.splitext(f.name)[1].lower()
    if ext not in IMG_TYPES: return Response({"error": "Only JPG, PNG, WEBP or GIF images are allowed"}, 400)
    if f.size > MAX_UPLOAD: return Response({"error": "Image is larger than 5 MB"}, 400)
    head = f.read(12); f.seek(0)
    if not head.startswith(IMG_TYPES[ext]) or (ext == ".webp" and head[8:12] != b"WEBP"):
        return Response({"error": "That file is not a valid image"}, 400)
    name = uuid.uuid4().hex[:16] + (".jpg" if ext == ".jpeg" else ext)
    with open(up / name, "wb") as out:
        for chunk in f.chunks(): out.write(chunk)
    return Response(_file_row(up / name), 201)


@api_view(["DELETE"])
@permission_classes([IsAdmin])
def admin_upload_delete(r, name):
    f = _media() / "uploads" / os.path.basename(name)
    if not f.is_file(): return Response({"error": "File not found"}, 404)
    f.unlink()
    return Response(status=204)


@api_view(["GET"])
@permission_classes([AllowAny])
def public_site_images(r):
    return Response(_site_load())


@api_view(["GET", "PUT"])
@permission_classes([IsAdmin])
def admin_site_images(r):
    cur = _site_load()
    if r.method == "PUT":
        for k, v in (r.data or {}).items():
            if k not in SITE_KEYS and not str(k).startswith("cat_"): continue
            v = (v or "").strip()
            if not v: cur.pop(k, None); continue
            if not (v.startswith("http://") or v.startswith("https://") or (v.startswith("/") and not v.startswith("//"))):
                return Response({"error": "Image link must start with https:// or /"}, 400)
            cur[k] = v
        (_media() / "site_images.json").write_text(json.dumps(cur), "utf-8")
    return Response(cur)
