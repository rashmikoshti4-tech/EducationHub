from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsSameInstitutionAndAdminOrReadOnly(BasePermission):
    """
    - Authenticated user hovo joiye.
    - Bija institution na object par access/edit block kare (IDOR protection).
    - SAFE_METHODS (GET, HEAD, OPTIONS) authenticated institution users mate allow kare.
    - Write/edit/delete fakti ADMIN role mate allow kare.
    """

    def _get_object_institution_id(self, obj):
        if hasattr(obj, "institution_id") and obj.institution_id:
            return obj.institution_id
        if hasattr(obj, "institution") and obj.institution:
            return obj.institution.id
        if hasattr(obj, "standard") and obj.standard:
            return obj.standard.institution_id
        if hasattr(obj, "semester") and obj.semester and obj.semester.department:
            return obj.semester.department.institution_id
        if hasattr(obj, "department") and obj.department:
            return obj.department.institution_id
        if hasattr(obj, "subject") and obj.subject:
            return obj.subject.institution_id
        if hasattr(obj, "assignment") and obj.assignment and obj.assignment.subject:
            return obj.assignment.subject.institution_id
        return None

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False

        if request.method in SAFE_METHODS:
            return True

        role = getattr(user, "role", "")
        return bool(user.is_superuser or str(role).upper() == "ADMIN")

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user or not user.is_authenticated:
            return False

        if user.is_superuser:
            return True

        obj_inst_id = self._get_object_institution_id(obj)
        user_inst_id = getattr(user, "institution_id", None)

        if obj_inst_id and user_inst_id and obj_inst_id != user_inst_id:
            return False

        if request.method in SAFE_METHODS:
            return True

        role = getattr(user, "role", "")
        return str(role).upper() == "ADMIN"