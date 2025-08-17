import { AuthGuard } from "../app/core/guard/AuthGuard.js";
import { AdminGuard } from "../app/core/guard/RoleGuard.js";
import { AdminAgentView } from "../views/admin/agent/AdminAgentView.js";
import { AdminDashboardView } from "../views/admin/dashboard/AdminDashboardView.js";
import { BlocView } from "../views/admin/blocs/BlocView.js";
import { ChambreView } from "../views/admin/chambres/ChambreView.js";
import { ModeleView } from "../views/admin/codifications/ModeleView.js";
import { EtageView } from "../views/admin/etages/EtageView.js";

export const adminRoutes = [
  {
    path: "/admin/dashboard",
    component: AdminDashboardView,
    meta: {
      layout: "admin",
      requiresAuth: true,
      requiredRole: "admin",
      title: "Tableau de bord",
    },
    guards: [AuthGuard, AdminGuard],
  },
  {
    path: "/admin/agents",
    component: AdminAgentView,
    meta: {
      layout: "admin",
      requiresAuth: true,
      requiredRole: "admin",
      title: "Gestion des agents",
    },
    guards: [AuthGuard, AdminGuard],
  },
  {
    path: "/admin/blocs",
    component: BlocView,
    meta: {
      layout: "admin",
      requiresAuth: true,
      requiredRole: "admin",
      title: "Gestion des blocs",
    },
    guards: [AuthGuard, AdminGuard],
  },
  {
    path: "/admin/etages",
    component: EtageView,
    meta: {
      layout: "admin",
      requiresAuth: true,
      requiredRole: "admin",
      title: "Gestion des etages",
    },
    guards: [AuthGuard, AdminGuard],
  },
  {
    path: "/admin/chambres",
    component: ChambreView,
    meta: {
      layout: "admin",
      requiresAuth: true,
      requiredRole: "admin",
      title: "Gestion des chambres",
    },
    guards: [AuthGuard, AdminGuard],
  },
  {
    path: "/admin/codifications",
    component: ModeleView,
    meta: {
      layout: "admin",
      requiresAuth: true,
      requiredRole: "admin",
      title: "Gestion des codifications",
    },
    guards: [AuthGuard, AdminGuard],
  },
];
