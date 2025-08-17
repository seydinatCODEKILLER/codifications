import { AuthService } from "../services/auth/AuthService.js";
import { AdminService } from "../services/admin/AdminService.js";
import { BlocService } from "../services/admin/BlocService.js";
import ApiService from "../app/core/ApiService.js";
import StorageService from "../app/core/StorageService.js";
import { Cloudinary } from "../app/core/Cloudinary.js";
import { NotificationService } from "../app/core/NotificationService.js";

export function registerServices(container, config) {
  // services de base
  container.register("api", ApiService, []);
  container.register("storage", StorageService, []);
  container.register("cloudinary", Cloudinary, []);

  // services dépendants
  container.register("notifications", NotificationService, ["api", "storage"]);
  container.register("auth", AuthService, ["api", "storage"]);
  container.register("admins", AdminService, ["api"]);
  container.register("blocs", BlocService, ["api"]);
}
