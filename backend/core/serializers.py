from django.db.models import Avg
from rest_framework import serializers
from .models import *


class EquipmentSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.category_name", read_only=True)
    owner_name = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    distance_km = serializers.FloatField(read_only=True, required=False)
    # accepts full links AND uploaded files such as /media/uploads/abc.jpg
    image_url = serializers.CharField(required=False, allow_blank=True, max_length=200)

    class Meta:
        model = Equipment
        fields = "__all__"

    def get_rating(self, o):
        return round(o.reviews.aggregate(a=Avg("rating"))["a"] or 0, 1)

    def get_review_count(self, o):
        return o.reviews.count()

    def get_owner_name(self, o):
        return (o.owner.farm_name or o.owner.user.full_name) if o.owner else ""


class BookingSerializer(serializers.ModelSerializer):
    equipment_name = serializers.CharField(source="equipment.equipment_name", read_only=True)
    equipment_image = serializers.CharField(source="equipment.image_url", read_only=True)
    equipment_category = serializers.CharField(source="equipment.category.category_name", read_only=True)
    farmer_name = serializers.CharField(source="farmer.user.full_name", read_only=True)
    reviewed = serializers.SerializerMethodField()
    paid = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = "__all__"

    def get_reviewed(self, o):
        return Review.objects.filter(booking=o).exists()

    def get_paid(self, o):
        return o.payment_set.filter(payment_status="SUCCESS").exists()


class ReviewSerializer(serializers.ModelSerializer):
    farmer_name = serializers.CharField(source="farmer.user.full_name", read_only=True)
    farm_name = serializers.CharField(source="farmer.farm_name", read_only=True)
    equipment_name = serializers.CharField(source="equipment.equipment_name", read_only=True)

    class Meta:
        model = Review
        fields = "__all__"
