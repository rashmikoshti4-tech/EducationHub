from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/academics/", include("academics.urls")),
    path("api/feature/", include("feature.urls")),
    path("api/chat/", include("chat.urls")),
    path('api/admissions/', include('admissions.urls')),
]