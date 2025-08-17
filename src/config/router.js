import { authRoutes } from "../routes/auth.routes.js";
import { adminRoutes } from "../routes/admin.routes.js";
import { errorRoutes } from "../routes/error.routes.js";

import { AuthLayout } from "../layout/AuthLayout.js";
import { AdminLayout } from "../layout/AdminLayout.js";
import { ErrorLayout } from "../layout/ErrorLayout.js";

export function configureRouter(app, router) {
  router.addLayout("auth", AuthLayout);
  router.addLayout("admin", AdminLayout);
  router.addLayout("error", ErrorLayout);

  router.addRoutes(authRoutes);
  router.addRoutes(adminRoutes);
  router.addRoutes(errorRoutes);
}
