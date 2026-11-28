from django.contrib import admin
from . import models
for m in [models.User,models.FarmerProfile,models.EquipmentCategory,models.Equipment,models.Booking,models.Payment,models.Review,models.Penalty,models.MaintenanceRecord,models.Rental]:
    admin.site.register(m)
