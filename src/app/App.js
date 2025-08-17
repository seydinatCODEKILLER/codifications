import { AuthLayout } from "../layout/AuthLayout.js";
import { hydrateStoreFromLocalStorage } from "../utils/HydrateStore.js";
import { EventBus } from "./core/EventBus.js";
import Router from "./core/Router.js";
import { Store } from "./core/Store.js";
import { AuthService } from "../services/auth/AuthService.js";
import { AuthController } from "../controllers/AuthController.js";
import { authRoutes } from "../routes/auth.routes.js";
import { AdminService } from "../services/admin/AdminService.js";
import { AdminController } from "../controllers/AdminController.js";
import { adminRoutes } from "../routes/admin.routes.js";
import { AdminLayout } from "../layout/AdminLayout.js";
import { Cloudinary } from "./core/Cloudinary.js";
import { errorRoutes } from "../routes/error.routes.js";
import { ErrorLayout } from "../layout/ErrorLayout.js";
import { BlocService } from "../services/admin/BlocService.js";
import { BlocController } from "../controllers/BlocController.js";
import { NotificationService } from "./core/NotificationService.js";
import StorageService from "./core/StorageService.js";
import ApiService from "./core/ApiService.js";
import { EtageService } from "../views/admin/etages/EtageService.js";
import { EtageController } from "../views/admin/etages/EtageController.js";
import { ChambreService } from "../services/admin/ChambreService.js";
import { ChambreController } from "../controllers/ChambreController.js";
import { ModeleService } from "../services/admin/ModeleService.js";
import { ModeleController } from "../controllers/ModeleController.js";

export class App {
  constructor(config) {
    this.config = config;
    this.eventBus = new EventBus();
    this.store = new Store(config.initialState || {});

    this.services = {
      api: new ApiService(config.apiBaseUrl),
      storage: new StorageService(),
      cloudinary: new Cloudinary(this),
    };

    this.services.notifications = new NotificationService(this);
    this.services.auth = new AuthService(this);
    this.services.admins = new AdminService(this);
    this.services.blocs = new BlocService(this);
    this.services.etages = new EtageService(this);
    this.services.chambres = new ChambreService(this);
    this.services.modeles = new ModeleService(this);

    this.controllers = {
      Auth: new AuthController(this),
      admin: new AdminController(this),
      bloc: new BlocController(this),
      etage: new EtageController(this),
      chambre: new ChambreController(this),
      modeles: new ModeleController(this),
    };

    this.router = new Router(this, {
      mode: "history",
    });

    this.router.addLayout("auth", AuthLayout);
    this.router.addLayout("admin", AdminLayout);
    this.router.addLayout("error", ErrorLayout);

    this.router.addRoutes(authRoutes);
    this.router.addRoutes(adminRoutes);
    this.router.addRoutes(errorRoutes);

    this.initModules();
    hydrateStoreFromLocalStorage(this.store, this.services.storage);
    this.router.start();
  }

  initModules() {}

  getService(name) {
    return this.services[name];
  }

  getController(name) {
    return this.controllers[name];
  }
}
