from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include

urlpatterns = [path("admin/", admin.site.urls), path("api/", include("core.urls"))]
# Serve uploaded images in development (DEBUG=1). In production serve MEDIA_ROOT with nginx/your host.
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
