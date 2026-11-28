from django.urls import path
from . import views as v

urlpatterns = [
    # auth + catalog
    path("auth/register/", v.register), path("auth/login/", v.login), path("categories/", v.categories),
    path("equipment/", v.equipment_list), path("equipment/<int:pk>/", v.equipment_detail),
    path("equipment/<int:pk>/availability/", v.check_availability),
    # public
    path("public/stats/", v.public_stats), path("public/reviews/", v.public_reviews),
    # bookings (cancel must come before the generic admin action route)
    path("bookings/", v.bookings), path("bookings/<int:pk>/cancel/", v.booking_cancel),
    path("bookings/<int:pk>/<str:action>/", v.booking_action),
    # payments + reviews
    path("payments/create/<int:pk>/", v.pay_create), path("payments/verify/", v.pay_verify),
    path("reviews/", v.review_create),
    # account
    path("notifications/", v.notifications), path("profile/", v.profile),
    # admin
    path("admin/stats/", v.stats), path("admin/overview/", v.admin_overview),
    path("admin/farmers/", v.admin_farmers), path("admin/maintenance/", v.admin_maintenance),
    path("admin/reports/<str:name>/", v.report),
    # media: image uploads + editable site images
    path("public/site-images/", v.public_site_images),
    path("admin/site-images/", v.admin_site_images),
    path("admin/upload/", v.admin_upload),
    path("admin/upload/<str:name>/", v.admin_upload_delete),
]
